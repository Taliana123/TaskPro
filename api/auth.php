<?php
declare(strict_types=1);

require_once __DIR__ . '/push-common.php';
require_once __DIR__ . '/auth-mail.php';

$pushConfig = pushApiStart(['POST']);
$authConfig = null;
try {
    $authConfig = taskproLoadAuthConfig();
    $db = pushDatabase($pushConfig);
} catch (RuntimeException $error) {
    error_log('TaskPro account configuration error: ' . $error->getMessage());
    pushResponse(503, ['error' => 'El servicio de cuentas todavía no está configurado.']);
} catch (PDOException $error) {
    error_log('TaskPro account database connection failed.');
    pushResponse(503, ['error' => 'No se pudo conectar con el servicio de cuentas.']);
}

$data = pushReadJson();
$action = $data['action'] ?? '';
if (!is_string($action)) {
    pushResponse(400, ['error' => 'La acción solicitada no es válida.']);
}

function taskproAuthText(array $data, string $key, int $maxLength, bool $required = true): string
{
    $value = $data[$key] ?? '';
    if (!is_string($value)) {
        pushResponse(400, ['error' => 'Uno de los datos enviados no es válido.']);
    }
    $value = trim($value);
    if ($required && $value === '' || mb_strlen($value, 'UTF-8') > $maxLength) {
        pushResponse(400, ['error' => 'Revisa los datos obligatorios e inténtalo nuevamente.']);
    }
    return $value;
}

function taskproAuthDocument(string $document): string
{
    if (!preg_match('/^[0-9]{5,15}$/', $document)) {
        pushResponse(400, ['error' => 'El documento debe tener entre 5 y 15 números.']);
    }
    return $document;
}

function taskproAuthEmail(string $email): string
{
    $email = strtolower($email);
    if (!preg_match('/^[a-z0-9._%+-]+@gmail\.com$/', $email)
        || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        pushResponse(400, ['error' => 'Usa una dirección Gmail válida.']);
    }
    return $email;
}

function taskproAuthAccount(array $row): array
{
    return [
        'document' => $row['document_number'],
        'documentType' => $row['document_type'],
        'firstName' => $row['first_name'],
        'lastName' => $row['last_name'],
        'email' => $row['email'],
        'phone' => $row['phone'],
        'ageGroup' => $row['age_group'],
        'role' => ($row['account_role'] ?? 'student') === 'admin' ? 'admin' : 'student',
        'salt' => $row['password_salt'],
        'passwordHash' => $row['password_hash'],
        'emailVerified' => (bool)$row['email_verified'],
        'settings' => [
            'language' => $row['preferred_language'],
            'theme' => $row['theme'],
            'largeText' => (bool)$row['large_text'],
        ],
    ];
}

function taskproAuthMaskedEmail(string $email): string
{
    [$local, $domain] = explode('@', $email, 2);
    return substr($local, 0, 1) . str_repeat('*', max(3, strlen($local) - 1)) . '@' . $domain;
}

function taskproAuthFindAccount(PDO $db, string $document): array|false
{
    $statement = $db->prepare('SELECT * FROM taskpro_accounts WHERE document_number = ? LIMIT 1');
    $statement->execute([$document]);
    return $statement->fetch();
}

function taskproAuthCodeHash(string $code, array $authConfig): string
{
    return hash_hmac('sha256', $code, $authConfig['recovery_secret']);
}

function taskproAuthIssueCode(PDO $db, array $account, string $purpose, array $authConfig, array $mailConfig): void
{
    $document = $account['document_number'];
    $latest = $db->prepare(
        'SELECT id FROM taskpro_auth_codes
         WHERE document_number = ? AND purpose = ? AND used_at IS NULL
           AND created_at >= DATE_SUB(NOW(), INTERVAL 1 MINUTE)
         ORDER BY id DESC LIMIT 1'
    );
    $latest->execute([$document, $purpose]);
    if ($latest->fetchColumn()) {
        pushResponse(429, ['error' => 'Espera un minuto antes de solicitar otro código.']);
    }

    $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $db->prepare(
        'UPDATE taskpro_auth_codes SET used_at = NOW()
         WHERE document_number = ? AND purpose = ? AND used_at IS NULL'
    )->execute([$document, $purpose]);
    $db->prepare(
        'INSERT INTO taskpro_auth_codes (document_number, purpose, code_hash, expires_at)
         VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))'
    )->execute([$document, $purpose, taskproAuthCodeHash($code, $authConfig)]);

    taskproSendRecoveryCode($mailConfig, $account['email'], $code, $purpose);
}

function taskproAuthCheckCode(PDO $db, array $account, string $purpose, string $code, array $authConfig): array|false
{
    if (!preg_match('/^[0-9]{6}$/', $code)) {
        pushResponse(400, ['error' => 'El código no es válido o ya expiró.']);
    }
    $statement = $db->prepare(
        'SELECT id, code_hash, attempts FROM taskpro_auth_codes
         WHERE document_number = ? AND purpose = ? AND used_at IS NULL AND expires_at > NOW()
         ORDER BY id DESC LIMIT 1 FOR UPDATE'
    );
    $statement->execute([$account['document_number'], $purpose]);
    $record = $statement->fetch();
    if (!$record || (int)$record['attempts'] >= 5) {
        if ($record) {
            $db->prepare('UPDATE taskpro_auth_codes SET used_at = NOW() WHERE id = ?')->execute([$record['id']]);
        }
        return false;
    }
    if (!hash_equals($record['code_hash'], taskproAuthCodeHash($code, $authConfig))) {
        $attempts = (int)$record['attempts'] + 1;
        $db->prepare('UPDATE taskpro_auth_codes SET attempts = ?, used_at = IF(? >= 5, NOW(), used_at) WHERE id = ?')
            ->execute([$attempts, $attempts, $record['id']]);
        return false;
    }
    return $record;
}

function taskproAuthLoginBucket(string $document, array $authConfig): string
{
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    return hash_hmac('sha256', $document . "\0" . $ip, $authConfig['recovery_secret']);
}

function taskproAuthRequirePassword(string $password, int $maxLength = 15): void
{
    if (!preg_match('/^[A-Za-z0-9]{10,' . $maxLength . '}$/', $password)) {
        pushResponse(400, ['error' => 'La contraseña debe tener entre 10 y ' . $maxLength . ' caracteres alfanuméricos.']);
    }
}

function taskproAuthNewCredentials(string $password): array
{
    $salt = bin2hex(random_bytes(16));
    $hash = hash_pbkdf2('sha256', $password, hex2bin($salt), 120000, 64);
    return [$salt, $hash];
}

function taskproAuthIssueSession(PDO $db, string $document): string
{
    $token = bin2hex(random_bytes(32));
    $db->prepare('DELETE FROM taskpro_auth_sessions WHERE expires_at < NOW()')->execute();
    $db->prepare(
        'INSERT INTO taskpro_auth_sessions (token_hash, document_number, expires_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 90 DAY))'
    )->execute([hash('sha256', $token), $document]);
    return $token;
}

function taskproAuthAdminConfigPath(): string
{
    $configuredPath = getenv('TASKPRO_ADMIN_CONFIG');
    return $configuredPath !== false && $configuredPath !== ''
        ? $configuredPath
        : dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-admin-config.php';
}

function taskproAuthLoadAdminConfig(): ?array
{
    $path = taskproAuthAdminConfigPath();
    if (!is_file($path)) {
        return null;
    }

    $config = require $path;
    if (!is_array($config)
        || !isset($config['pin_hash'])
        || !is_string($config['pin_hash'])
        || empty(password_get_info($config['pin_hash'])['algo'])) {
        throw new RuntimeException('TaskPro administrator configuration is invalid.');
    }

    return $config;
}

function taskproAuthAdminSessionHash(): string
{
    $authorization = (string)($_SERVER['HTTP_AUTHORIZATION'] ?? '');
    if ($authorization === '' && function_exists('getallheaders')) {
        $headers = getallheaders();
        $authorization = is_array($headers)
            ? (string)($headers['Authorization'] ?? $headers['authorization'] ?? '')
            : '';
    }

    if (!preg_match('/^Bearer ([a-f0-9]{64})$/i', $authorization, $matches)) {
        pushResponse(401, ['error' => 'Inicia sesión como administrador para continuar.']);
    }

    return hash('sha256', strtolower($matches[1]));
}

function taskproAuthIssueAdminSession(PDO $db, string $document): string
{
    $token = bin2hex(random_bytes(32));
    $db->beginTransaction();
    try {
        $account = $db->prepare(
            "SELECT document_number FROM taskpro_accounts
             WHERE document_number = ? AND account_role = 'admin' FOR UPDATE"
        );
        $account->execute([$document]);
        if (!is_string($account->fetchColumn())) {
            $db->rollBack();
            pushResponse(401, ['error' => 'La cuenta administradora ya no está disponible.']);
        }

        $db->prepare('DELETE FROM taskpro_auth_admin_sessions WHERE expires_at IS NOT NULL AND expires_at < NOW()')->execute();
        $db->prepare('DELETE FROM taskpro_auth_admin_sessions WHERE document_number = ?')->execute([$document]);
        $db->prepare('DELETE FROM taskpro_auth_sessions WHERE document_number = ?')->execute([$document]);
        $db->prepare(
            'INSERT INTO taskpro_auth_admin_sessions (token_hash, document_number, expires_at)
             VALUES (?, ?, NULL)'
        )->execute([hash('sha256', $token), $document]);
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $error;
    }
    return $token;
}

function taskproAuthRequireAdminSession(PDO $db): string
{
    $tokenHash = taskproAuthAdminSessionHash();
    $session = $db->prepare(
        "SELECT sessions.token_hash
         FROM taskpro_auth_admin_sessions AS sessions
         INNER JOIN taskpro_accounts AS accounts
           ON accounts.document_number = sessions.document_number
         WHERE sessions.token_hash = ? AND (sessions.expires_at IS NULL OR sessions.expires_at > NOW())
           AND accounts.account_role = 'admin'
           AND NOT EXISTS (
             SELECT 1
             FROM taskpro_auth_admin_sessions AS newer
             WHERE newer.document_number = sessions.document_number
               AND (
                 newer.created_at > sessions.created_at
                 OR (newer.created_at = sessions.created_at AND newer.token_hash > sessions.token_hash)
               )
           )
         LIMIT 1"
    );
    $session->execute([$tokenHash]);
    $storedHash = $session->fetchColumn();
    if (!is_string($storedHash)) {
        pushResponse(401, ['error' => 'La sesión administrativa venció. Inicia sesión nuevamente.', 'code' => 'admin_session_expired']);
    }

    $db->prepare(
        'UPDATE taskpro_auth_admin_sessions
         SET last_used_at = NOW()
         WHERE token_hash = ?'
    )->execute([$tokenHash]);
    return $storedHash;
}

function taskproAuthAdminRegistrations(PDO $db, array $data): never
{
    taskproAuthRequireAdminSession($db);
    $query = taskproAuthText($data, 'query', 100, false);
    $page = $data['page'] ?? 1;
    if (!is_int($page) || $page < 1 || $page > 100000) {
        pushResponse(400, ['error' => 'La página solicitada no es válida.']);
    }

    $where = '';
    $parameters = [];
    if ($query !== '') {
        $escapedQuery = strtr($query, ['!' => '!!', '%' => '!%', '_' => '!_']);
        $pattern = '%' . $escapedQuery . '%';
        $where = " WHERE document_number LIKE ? ESCAPE '!'
            OR document_type LIKE ? ESCAPE '!'
            OR first_name LIKE ? ESCAPE '!'
            OR last_name LIKE ? ESCAPE '!'
            OR email LIKE ? ESCAPE '!'
            OR phone LIKE ? ESCAPE '!'
            OR age_group LIKE ? ESCAPE '!'";
        $parameters = array_fill(0, 7, $pattern);
    }

    $count = $db->prepare('SELECT COUNT(*) FROM taskpro_accounts' . $where);
    $count->execute($parameters);
    $total = (int)$count->fetchColumn();
    $pageSize = 25;
    $offset = ($page - 1) * $pageSize;
    $statement = $db->prepare(
        'SELECT document_number, document_type, first_name, last_name, email, phone,
                age_group, account_role, email_verified, created_at
         FROM taskpro_accounts' . $where . '
         ORDER BY created_at DESC, document_number ASC
         LIMIT ? OFFSET ?'
    );
    foreach ($parameters as $index => $parameter) {
        $statement->bindValue($index + 1, $parameter, PDO::PARAM_STR);
    }
    $statement->bindValue(count($parameters) + 1, $pageSize, PDO::PARAM_INT);
    $statement->bindValue(count($parameters) + 2, $offset, PDO::PARAM_INT);
    $statement->execute();

    $registrations = array_map(static fn(array $row): array => [
        'document' => $row['document_number'],
        'documentType' => $row['document_type'],
        'firstName' => $row['first_name'],
        'lastName' => $row['last_name'],
        'email' => $row['email'],
        'phone' => $row['phone'],
        'ageGroup' => $row['age_group'],
        'role' => ($row['account_role'] ?? 'student') === 'admin' ? 'admin' : 'student',
        'emailVerified' => (bool)$row['email_verified'],
        'createdAt' => $row['created_at'],
    ], $statement->fetchAll());
    pushResponse(200, [
        'registrations' => $registrations,
        'page' => $page,
        'pageSize' => $pageSize,
        'total' => $total,
    ]);
}

function taskproAuthSessionHash(): string
{
    $authorization = (string)($_SERVER['HTTP_AUTHORIZATION'] ?? '');
    if ($authorization === '' && function_exists('getallheaders')) {
        $headers = getallheaders();
        $authorization = is_array($headers)
            ? (string)($headers['Authorization'] ?? $headers['authorization'] ?? '')
            : '';
    }

    if (!preg_match('/^Bearer ([a-f0-9]{64})$/i', $authorization, $matches)) {
        pushResponse(401, ['error' => 'Inicia sesión nuevamente para sincronizar tus datos.']);
    }

    return hash('sha256', strtolower($matches[1]));
}

function taskproAuthSyncRecords(PDO $db, array $data): never
{
    $tokenHash = taskproAuthSessionHash();
    $session = $db->prepare(
        'SELECT document_number FROM taskpro_auth_sessions
         WHERE token_hash = ? AND expires_at > NOW() LIMIT 1'
    );
    $session->execute([$tokenHash]);
    $document = $session->fetchColumn();
    if (!is_string($document)) {
        $adminSession = $db->prepare(
            "SELECT sessions.document_number
             FROM taskpro_auth_admin_sessions AS sessions
             INNER JOIN taskpro_accounts AS accounts
               ON accounts.document_number = sessions.document_number
             WHERE sessions.token_hash = ? AND (sessions.expires_at IS NULL OR sessions.expires_at > NOW())
               AND accounts.account_role = 'admin'
             LIMIT 1"
        );
        $adminSession->execute([$tokenHash]);
        $document = $adminSession->fetchColumn();
        if (!is_string($document)) {
            pushResponse(401, ['error' => 'La sesión de sincronización venció. Inicia sesión nuevamente.']);
        }
        $db->prepare('UPDATE taskpro_auth_admin_sessions SET last_used_at = NOW() WHERE token_hash = ?')
            ->execute([$tokenHash]);
    } else {
        $db->prepare(
            'UPDATE taskpro_auth_sessions
             SET last_used_at = NOW(), expires_at = DATE_ADD(NOW(), INTERVAL 90 DAY)
             WHERE token_hash = ?'
        )->execute([$tokenHash]);
    }

    $records = $data['records'] ?? [];
    $deletedIds = $data['deletedIds'] ?? [];
    if (!is_array($records) || count($records) > 40 || !is_array($deletedIds) || count($deletedIds) > 40) {
        pushResponse(400, ['error' => 'La cantidad de registros para sincronizar no es válida.']);
    }

    $allowedTypes = ['task', 'note', 'study', 'subject', 'instructor', 'practice', 'practice-settings', 'day-block'];
    $versions = [];
    $conflicts = [];
    $db->beginTransaction();
    foreach ($records as $record) {
        if (!is_array($record)
            || !is_string($record['id'] ?? null)
            || !preg_match('/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i', $record['id'])
            || !is_string($record['type'] ?? null)
            || !in_array($record['type'], $allowedTypes, true)
            || !is_string($record['updatedAt'] ?? null)
            || strlen($record['updatedAt']) > 40
            || !is_int($record['syncVersion'] ?? null)
            || $record['syncVersion'] < 0) {
            pushResponse(400, ['error' => 'Uno de los registros enviados no es válido.']);
        }

        $id = strtolower($record['id']);
        $type = $record['type'];
        $clientVersion = $record['syncVersion'];
        unset($record['syncVersion']);
        $record['userId'] = $document;
        if ($type === 'task') {
            $record['attachments'] = [];
        }
        try {
            $json = json_encode($record, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        } catch (Throwable) {
            pushResponse(400, ['error' => 'No se pudo validar uno de los registros enviados.']);
        }
        if (strlen($json) > 60000) {
            pushResponse(413, ['error' => 'Un registro supera el tamaño permitido para sincronizar.']);
        }

        $existing = $db->prepare(
            'SELECT revision, record_json FROM taskpro_user_records
             WHERE document_number = ? AND record_id = ? FOR UPDATE'
        );
        $existing->execute([$document, $id]);
        $stored = $existing->fetch();
        if ($stored && !hash_equals((string)$stored['record_json'], $json)
            && $clientVersion !== (int)$stored['revision']) {
            $remoteRecord = json_decode($stored['record_json'], true);
            if (!is_array($remoteRecord)) {
                throw new RuntimeException('A stored TaskPro record could not be decoded.');
            }
            $conflicts[] = [
                'id' => $id,
                'record' => $remoteRecord,
                'version' => (int)$stored['revision'],
            ];
            continue;
        }

        $version = $stored ? (int)$stored['revision'] : 0;
        if (!$stored || !hash_equals((string)$stored['record_json'], $json)) {
            $version++;
            $db->prepare(
                'INSERT INTO taskpro_user_records
                    (document_number, record_id, record_type, revision, record_json)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE record_type = VALUES(record_type),
                    revision = VALUES(revision), record_json = VALUES(record_json), updated_at = NOW()'
            )->execute([$document, $id, $type, $version, $json]);
        }
        $versions[] = ['id' => $id, 'version' => $version];
    }

    foreach ($deletedIds as $deletedId) {
        if (!is_string($deletedId)
            || !preg_match('/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i', $deletedId)) {
            pushResponse(400, ['error' => 'Uno de los identificadores eliminados no es válido.']);
        }
        $id = strtolower($deletedId);
        $existing = $db->prepare(
            'SELECT revision, record_json FROM taskpro_user_records
             WHERE document_number = ? AND record_id = ? FOR UPDATE'
        );
        $existing->execute([$document, $id]);
        $stored = $existing->fetch();
        $revision = $stored ? (int)$stored['revision'] + 1 : 1;
        $tombstone = [
            'id' => $id,
            'type' => 'deleted',
            'userId' => $document,
            'deleted' => true,
            'purged' => true,
            'updatedAt' => gmdate(DATE_ATOM),
        ];
        $db->prepare(
            'INSERT INTO taskpro_user_records
                (document_number, record_id, record_type, revision, record_json)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE record_type = VALUES(record_type),
                revision = VALUES(revision), record_json = VALUES(record_json), updated_at = NOW()'
        )->execute([
            $document,
            $id,
            'deleted',
            $revision,
            json_encode($tombstone, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES),
        ]);
        $versions[] = ['id' => $id, 'version' => $revision];
    }
    $db->commit();

    $cursor = $data['cursor'] ?? '';
    if (!is_string($cursor) || $cursor !== '' && !preg_match('/^[a-f0-9-]{36}$/i', $cursor)) {
        pushResponse(400, ['error' => 'El cursor de sincronización no es válido.']);
    }
    $pull = $db->prepare(
        'SELECT record_id, record_json, revision FROM taskpro_user_records
         WHERE document_number = ? AND record_id > ?
         ORDER BY record_id ASC LIMIT 21'
    );
    $pull->execute([$document, $cursor]);
    $rows = $pull->fetchAll();
    $hasMore = count($rows) > 20;
    if ($hasMore) {
        array_pop($rows);
    }
    $remoteRecords = [];
    foreach ($rows as $row) {
        $record = json_decode($row['record_json'], true);
        if (!is_array($record)) {
            throw new RuntimeException('A stored TaskPro record could not be decoded.');
        }
        $record['syncVersion'] = (int)$row['revision'];
        $remoteRecords[] = $record;
    }
    $nextCursor = $hasMore && $rows ? end($rows)['record_id'] : null;

    pushResponse(200, [
        'versions' => $versions,
        'conflicts' => $conflicts,
        'records' => $remoteRecords,
        'nextCursor' => $nextCursor,
    ]);
}

function taskproAuthSessionRole(PDO $db): never
{
    $tokenHash = taskproAuthSessionHash();
    $session = $db->prepare(
        "SELECT accounts.account_role
         FROM taskpro_auth_sessions AS sessions
         INNER JOIN taskpro_accounts AS accounts
           ON accounts.document_number = sessions.document_number
         WHERE sessions.token_hash = ? AND sessions.expires_at > NOW()
           AND accounts.account_role = 'student'
         LIMIT 1"
    );
    $session->execute([$tokenHash]);
    $role = $session->fetchColumn();
    if (!is_string($role)) {
        taskproAuthRequireAdminSession($db);
        pushResponse(200, ['role' => 'admin']);
    }

    $db->prepare(
        'UPDATE taskpro_auth_sessions
         SET last_used_at = NOW(), expires_at = DATE_ADD(NOW(), INTERVAL 90 DAY)
         WHERE token_hash = ?'
    )->execute([$tokenHash]);
    pushResponse(200, ['role' => 'student']);
}

function taskproAuthHandle(PDO $db, array $authConfig, array $data, string $action): never
{
    if ($action === 'admin-login') {
        $adminConfig = taskproAuthLoadAdminConfig();
        if ($adminConfig === null) {
            pushResponse(503, ['error' => 'El acceso administrativo aún no está configurado en el servidor.', 'code' => 'admin_not_configured']);
        }

        $document = taskproAuthDocument(taskproAuthText($data, 'document', 15));
        $password = taskproAuthText($data, 'password', 64);
        taskproAuthRequirePassword($password, 64);
        $pin = $data['pin'] ?? '';
        if (!is_string($pin)) {
            pushResponse(400, ['error' => 'El PIN debe tener cuatro dígitos.']);
        }

        $remoteIp = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
        $globalBucket = hash_hmac('sha256', 'admin-global', $authConfig['recovery_secret']);
        $ipBucket = hash_hmac('sha256', 'admin-ip:' . $remoteIp, $authConfig['recovery_secret']);
        $db->prepare('DELETE FROM taskpro_auth_login_attempts WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 DAY)')
            ->execute();
        $attempts = $db->prepare(
            'SELECT bucket_hash, COUNT(*) AS attempts FROM taskpro_auth_login_attempts
             WHERE bucket_hash IN (?, ?) AND created_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)
             GROUP BY bucket_hash'
        );
        $attempts->execute([$globalBucket, $ipBucket]);
        $counts = [];
        foreach ($attempts->fetchAll() as $attempt) {
            $counts[$attempt['bucket_hash']] = (int)$attempt['attempts'];
        }
        if (($counts[$ipBucket] ?? 0) >= 5 || ($counts[$globalBucket] ?? 0) >= 20) {
            pushResponse(429, ['error' => 'Demasiados intentos. Espera 15 minutos e inténtalo nuevamente.', 'code' => 'rate_limited']);
        }

        $adminAccounts = $db->query(
            "SELECT * FROM taskpro_accounts WHERE account_role = 'admin'
             ORDER BY created_at ASC, document_number ASC LIMIT 2"
        )->fetchAll();
        if (count($adminAccounts) !== 1) {
            pushResponse(503, [
                'error' => 'El PIN debe estar asociado a una única cuenta existente con rol de administrador.',
                'code' => 'admin_account_not_unique',
            ]);
        }
        $account = $adminAccounts[0];
        $calculated = hash_pbkdf2('sha256', $password, hex2bin($account['password_salt']), 120000, 64);
        $documentMatches = hash_equals((string)$account['document_number'], $document);
        $passwordMatches = hash_equals((string)$account['password_hash'], $calculated);
        $pinMatches = preg_match('/^[0-9]{4}$/', $pin) === 1
            && password_verify($pin, $adminConfig['pin_hash']);
        if (!$documentMatches || !$passwordMatches || !$pinMatches) {
            $insertAttempt = $db->prepare('INSERT INTO taskpro_auth_login_attempts (bucket_hash) VALUES (?)');
            $insertAttempt->execute([$ipBucket]);
            $insertAttempt->execute([$globalBucket]);
            pushResponse(401, ['error' => 'El documento, la contraseña o el número de administrador no coinciden.', 'code' => 'invalid_admin_credentials']);
        }
        $db->prepare('DELETE FROM taskpro_auth_login_attempts WHERE bucket_hash = ?')->execute([$ipBucket]);
        $sessionToken = taskproAuthIssueAdminSession($db, $account['document_number']);
        $publicAccount = taskproAuthAccount($account);
        unset($publicAccount['salt'], $publicAccount['passwordHash']);
        pushResponse(200, ['role' => 'admin', 'account' => $publicAccount, 'sessionToken' => $sessionToken]);
    }

    if ($action === 'admin-overview') {
        taskproAuthRequireAdminSession($db);
        $overview = $db->query(
            'SELECT COUNT(*) AS total_accounts,
                    COALESCE(SUM(email_verified = 1), 0) AS verified_accounts
             FROM taskpro_accounts'
        )->fetch();
        pushResponse(200, [
            'role' => 'admin',
            'totalAccounts' => (int)$overview['total_accounts'],
            'verifiedAccounts' => (int)$overview['verified_accounts'],
        ]);
    }

    if ($action === 'admin-registrations') {
        taskproAuthAdminRegistrations($db, $data);
    }

    if ($action === 'admin-logout') {
        $tokenHash = taskproAuthRequireAdminSession($db);
        $db->prepare('DELETE FROM taskpro_auth_admin_sessions WHERE token_hash = ?')->execute([$tokenHash]);
        $db->prepare('DELETE FROM taskpro_auth_sessions WHERE token_hash = ?')->execute([$tokenHash]);
        pushResponse(200, ['loggedOut' => true]);
    }

    if ($action === 'session-role') {
        taskproAuthSessionRole($db);
    }

    if ($action === 'login') {
        $document = taskproAuthDocument(taskproAuthText($data, 'document', 15));
        $password = taskproAuthText($data, 'password', 64);
        taskproAuthRequirePassword($password, 64);
        $bucket = taskproAuthLoginBucket($document, $authConfig);
        $db->prepare('DELETE FROM taskpro_auth_login_attempts WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 DAY)')
            ->execute();
        $attempts = $db->prepare(
            'SELECT COUNT(*) FROM taskpro_auth_login_attempts
             WHERE bucket_hash = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)'
        );
        $attempts->execute([$bucket]);
        if ((int)$attempts->fetchColumn() >= 5) {
            pushResponse(429, ['error' => 'Demasiados intentos. Espera 15 minutos e inténtalo nuevamente.', 'code' => 'rate_limited']);
        }
        $account = taskproAuthFindAccount($db, $document);
        $calculated = $account
            ? hash_pbkdf2('sha256', $password, hex2bin($account['password_salt']), 120000, 64)
            : '';
        if (!$account) {
            pushResponse(404, ['error' => 'No encontramos una cuenta de servidor con ese documento.', 'code' => 'not_enrolled']);
        }
        if (!hash_equals($account['password_hash'], $calculated)) {
            $db->prepare('INSERT INTO taskpro_auth_login_attempts (bucket_hash) VALUES (?)')->execute([$bucket]);
            pushResponse(401, ['error' => 'El documento o la contraseña no coinciden.', 'code' => 'invalid_credentials']);
        }
        if (($account['account_role'] ?? 'student') === 'admin') {
            pushResponse(403, [
                'error' => 'La cuenta administradora requiere documento, contraseña y número de administrador.',
                'code' => 'admin_pin_required',
            ]);
        }
        $db->prepare('DELETE FROM taskpro_auth_login_attempts WHERE bucket_hash = ?')->execute([$bucket]);
        $sessionToken = taskproAuthIssueSession($db, $document);
        pushResponse(200, ['account' => taskproAuthAccount($account), 'sessionToken' => $sessionToken]);
    }

    if ($action === 'sync-records') {
        taskproAuthSyncRecords($db, $data);
    }

    if ($action === 'enroll') {
        $document = taskproAuthDocument(taskproAuthText($data, 'document', 15));
        $documentType = taskproAuthText($data, 'documentType', 2);
        $firstName = taskproAuthText($data, 'firstName', 60);
        $lastName = taskproAuthText($data, 'lastName', 80);
        $email = taskproAuthEmail(taskproAuthText($data, 'email', 254));
        $phone = taskproAuthText($data, 'phone', 10);
        $ageGroup = taskproAuthText($data, 'ageGroup', 8);
        $salt = taskproAuthText($data, 'salt', 32);
        $passwordHash = taskproAuthText($data, 'passwordHash', 64);
        if (!in_array($documentType, ['CC', 'TI'], true)
            || !in_array($ageGroup, ['adult', 'minor'], true)
            || !preg_match('/^[0-9]{10}$/', $phone)
            || !preg_match('/^[a-f0-9]{32}$/', $salt)
            || !preg_match('/^[a-f0-9]{64}$/', $passwordHash)) {
            pushResponse(400, ['error' => 'Los datos de la cuenta no son válidos.']);
        }
        $settings = is_array($data['settings'] ?? null) ? $data['settings'] : [];
        $language = in_array($settings['language'] ?? '', ['es', 'en'], true) ? $settings['language'] : 'es';
        $theme = in_array($settings['theme'] ?? '', ['light', 'dark'], true) ? $settings['theme'] : 'light';
        $largeText = !empty($settings['largeText']) ? 1 : 0;

        $db->beginTransaction();
        try {
            $existing = $db->prepare('SELECT * FROM taskpro_accounts WHERE document_number = ? FOR UPDATE');
            $existing->execute([$document]);
            $account = $existing->fetch();
            if ($account && strtolower($account['email']) !== $email) {
                $db->rollBack();
                pushResponse(409, ['error' => 'Esta cuenta ya está vinculada a otro correo. Contacta soporte para cambiarlo.']);
            }
            if (!$account) {
                $emailOwner = $db->prepare('SELECT document_number FROM taskpro_accounts WHERE email = ? LIMIT 1');
                $emailOwner->execute([$email]);
                if ($emailOwner->fetchColumn()) {
                    $db->rollBack();
                    pushResponse(409, ['error' => 'Ese correo ya está vinculado a otra cuenta.']);
                }
                $db->prepare(
                    'INSERT INTO taskpro_accounts
                     (document_number, document_type, first_name, last_name, email, phone, age_group,
                      password_salt, password_hash, preferred_language, theme, large_text)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                )->execute([$document, $documentType, $firstName, $lastName, $email, $phone, $ageGroup, $salt, $passwordHash, $language, $theme, $largeText]);
                $account = taskproAuthFindAccount($db, $document);
            } elseif (!(bool)$account['email_verified']) {
                $db->prepare(
                    'UPDATE taskpro_accounts
                     SET document_type = ?, first_name = ?, last_name = ?, phone = ?, age_group = ?,
                         password_salt = ?, password_hash = ?, preferred_language = ?, theme = ?, large_text = ?
                     WHERE document_number = ?'
                )->execute([$documentType, $firstName, $lastName, $phone, $ageGroup, $salt, $passwordHash, $language, $theme, $largeText, $document]);
                $account = taskproAuthFindAccount($db, $document);
            } elseif (!hash_equals($account['password_salt'], $salt)
                || !hash_equals($account['password_hash'], $passwordHash)) {
                $db->rollBack();
                pushResponse(409, ['error' => 'Esta cuenta ya está registrada. Inicia sesión con tu contraseña para sincronizarla.']);
            }
            $db->commit();
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
        $verificationRequired = !(bool)$account['email_verified'];
        $verificationSent = !$verificationRequired;
        if ($verificationRequired) {
            try {
                $mailConfig = taskproLoadAuthConfig(true);
                $db->beginTransaction();
                taskproAuthIssueCode($db, $account, 'verify', $authConfig, $mailConfig);
                $db->commit();
                $verificationSent = true;
            } catch (RuntimeException $error) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                error_log('TaskPro account saved, but verification email could not be sent.');
            }
        }
        $sessionToken = taskproAuthIssueSession($db, $document);
        pushResponse(200, [
            'emailVerified' => (bool)$account['email_verified'],
            'verificationRequired' => $verificationRequired,
            'verificationSent' => $verificationSent,
            'emailHint' => taskproAuthMaskedEmail($account['email']),
            'sessionToken' => $sessionToken,
        ]);
    }

    if ($action === 'verify-email') {
        $document = taskproAuthDocument(taskproAuthText($data, 'document', 15));
        $email = taskproAuthEmail(taskproAuthText($data, 'email', 254));
        $code = taskproAuthText($data, 'code', 6);
        $db->beginTransaction();
        $lookup = $db->prepare('SELECT * FROM taskpro_accounts WHERE document_number = ? AND email = ? FOR UPDATE');
        $lookup->execute([$document, $email]);
        $account = $lookup->fetch();
        if (!$account || (bool)$account['email_verified']) {
            $db->rollBack();
            pushResponse(400, ['error' => 'El código no es válido o ya expiró.']);
        }
        $record = taskproAuthCheckCode($db, $account, 'verify', $code, $authConfig);
        if (!$record) {
            $db->commit();
            pushResponse(400, ['error' => 'El código no es válido o ya expiró.']);
        }
        $db->prepare('UPDATE taskpro_auth_codes SET used_at = NOW() WHERE id = ?')->execute([$record['id']]);
        $db->prepare('UPDATE taskpro_accounts SET email_verified = 1 WHERE document_number = ?')->execute([$document]);
        $db->commit();
        pushResponse(200, ['emailVerified' => true]);
    }

    if ($action === 'request-reset') {
        $email = taskproAuthEmail(taskproAuthText($data, 'email', 254));
        $mailConfig = taskproLoadAuthConfig(true);
        $db->beginTransaction();
        try {
            $lookup = $db->prepare(
                'SELECT * FROM taskpro_accounts
                 WHERE email = ? AND email_verified = 1 LIMIT 1 FOR UPDATE'
            );
            $lookup->execute([$email]);
            $account = $lookup->fetch();
            if ($account) {
                taskproAuthIssueCode($db, $account, 'reset', $authConfig, $mailConfig);
            }
            $db->commit();
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
        pushResponse(200, ['message' => 'Si el correo está asociado a una cuenta verificada, recibirás un código en unos minutos.']);
    }

    if ($action === 'reset-password') {
        $email = taskproAuthEmail(taskproAuthText($data, 'email', 254));
        $code = taskproAuthText($data, 'code', 6);
        $password = taskproAuthText($data, 'password', 64);
        taskproAuthRequirePassword($password, 64);
        $db->beginTransaction();
        $lookup = $db->prepare('SELECT * FROM taskpro_accounts WHERE email = ? AND email_verified = 1 LIMIT 1 FOR UPDATE');
        $lookup->execute([$email]);
        $account = $lookup->fetch();
        if (!$account) {
            $db->rollBack();
            pushResponse(400, ['error' => 'El código no es válido o ya expiró.']);
        }
        $record = taskproAuthCheckCode($db, $account, 'reset', $code, $authConfig);
        if (!$record) {
            $db->commit();
            pushResponse(400, ['error' => 'El código no es válido o ya expiró.']);
        }
        [$salt, $passwordHash] = taskproAuthNewCredentials($password);
        $db->prepare('UPDATE taskpro_accounts SET password_salt = ?, password_hash = ? WHERE document_number = ?')
            ->execute([$salt, $passwordHash, $account['document_number']]);
        $db->prepare('UPDATE taskpro_auth_codes SET used_at = NOW() WHERE id = ?')->execute([$record['id']]);
        $bucket = taskproAuthLoginBucket($account['document_number'], $authConfig);
        $db->prepare('DELETE FROM taskpro_auth_login_attempts WHERE bucket_hash = ?')->execute([$bucket]);
        $account['password_salt'] = $salt;
        $account['password_hash'] = $passwordHash;
        $db->commit();
        $db->prepare('DELETE FROM taskpro_auth_sessions WHERE document_number = ?')->execute([$account['document_number']]);
        $sessionToken = taskproAuthIssueSession($db, $account['document_number']);
        pushResponse(200, ['account' => taskproAuthAccount($account), 'sessionToken' => $sessionToken]);
    }

    pushResponse(400, ['error' => 'La acción solicitada no está disponible.']);
}

try {
    taskproAuthHandle($db, $authConfig, $data, $action);
} catch (PDOException $error) {
    error_log('TaskPro account database operation failed.');
    pushResponse(503, ['error' => 'No se pudo completar la operación de cuenta. Inténtalo más tarde.']);
} catch (RuntimeException $error) {
    error_log('TaskPro account operation failed.');
    if ($action === 'sync-records') {
        pushResponse(503, ['error' => 'No se pudieron sincronizar tus datos. Inténtalo nuevamente.']);
    }
    pushResponse(503, ['error' => 'No fue posible contactar el correo de recuperación. Verifica su configuración.']);
}
