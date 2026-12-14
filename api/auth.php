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

function taskproAuthRequirePassword(string $password): void
{
    if (!preg_match('/^[A-Za-z0-9]{10,15}$/', $password)) {
        pushResponse(400, ['error' => 'La contraseña debe tener entre 10 y 15 caracteres alfanuméricos.']);
    }
}

function taskproAuthNewCredentials(string $password): array
{
    $salt = bin2hex(random_bytes(16));
    $hash = hash_pbkdf2('sha256', $password, hex2bin($salt), 120000, 64);
    return [$salt, $hash];
}

function taskproAuthHandle(PDO $db, array $authConfig, array $data, string $action): never
{
    if ($action === 'login') {
        $document = taskproAuthDocument(taskproAuthText($data, 'document', 15));
        $password = taskproAuthText($data, 'password', 15);
        taskproAuthRequirePassword($password);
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
        $db->prepare('DELETE FROM taskpro_auth_login_attempts WHERE bucket_hash = ?')->execute([$bucket]);
        pushResponse(200, ['account' => taskproAuthAccount($account)]);
    }

    if ($action === 'enroll') {
        $document = taskproAuthDocument(taskproAuthText($data, 'document', 15));
        $documentType = taskproAuthText($data, 'documentType', 2);
        $firstName = taskproAuthText($data, 'firstName', 60);
        $lastName = taskproAuthText($data, 'lastName', 80);
        $email = taskproAuthEmail(taskproAuthText($data, 'email', 254));
        $phone = taskproAuthText($data, 'phone', 15);
        $ageGroup = taskproAuthText($data, 'ageGroup', 8);
        $salt = taskproAuthText($data, 'salt', 32);
        $passwordHash = taskproAuthText($data, 'passwordHash', 64);
        if (!in_array($documentType, ['CC', 'TI'], true)
            || !in_array($ageGroup, ['adult', 'minor'], true)
            || !preg_match('/^[0-9]{7,15}$/', $phone)
            || !preg_match('/^[a-f0-9]{32}$/', $salt)
            || !preg_match('/^[a-f0-9]{64}$/', $passwordHash)) {
            pushResponse(400, ['error' => 'Los datos de la cuenta no son válidos.']);
        }
        $settings = is_array($data['settings'] ?? null) ? $data['settings'] : [];
        $language = in_array($settings['language'] ?? '', ['es', 'en'], true) ? $settings['language'] : 'es';
        $theme = in_array($settings['theme'] ?? '', ['light', 'dark'], true) ? $settings['theme'] : 'light';
        $largeText = !empty($settings['largeText']) ? 1 : 0;
        $mailConfig = taskproLoadAuthConfig(true);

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
            }
            if (!(bool)$account['email_verified']) {
                taskproAuthIssueCode($db, $account, 'verify', $authConfig, $mailConfig);
            }
            $db->commit();
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
        pushResponse(200, [
            'emailVerified' => (bool)$account['email_verified'],
            'verificationRequired' => !(bool)$account['email_verified'],
            'emailHint' => taskproAuthMaskedEmail($account['email']),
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
        $password = taskproAuthText($data, 'password', 15);
        taskproAuthRequirePassword($password);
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
        pushResponse(200, ['account' => taskproAuthAccount($account)]);
    }

    pushResponse(400, ['error' => 'La acción solicitada no está disponible.']);
}

try {
    taskproAuthHandle($db, $authConfig, $data, $action);
} catch (PDOException $error) {
    error_log('TaskPro account database operation failed.');
    pushResponse(503, ['error' => 'No se pudo completar la operación de cuenta. Inténtalo más tarde.']);
} catch (RuntimeException $error) {
    error_log('TaskPro account operation failed: ' . $error->getMessage());
    pushResponse(503, ['error' => 'No fue posible contactar el correo de recuperación. Verifica su configuración.']);
}
