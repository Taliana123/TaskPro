<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/api/push-common.php';
require_once dirname(__DIR__) . '/api/auth-mail.php';

try {
    $pushConfig = loadPushConfig();
    $db = pushDatabase($pushConfig);
    $privateSchemaPath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR
        . 'taskpro-push-deps' . DIRECTORY_SEPARATOR . 'schema-auth.sql';
    $schemaPath = is_file($privateSchemaPath)
        ? $privateSchemaPath
        : dirname(__DIR__) . DIRECTORY_SEPARATOR . 'schema-auth.sql';
    $schema = file_get_contents($schemaPath);
    if ($schema === false) {
        throw new RuntimeException('Could not read the account database schema.');
    }

    foreach (preg_split('/;\s*(?:\r?\n|$)/', $schema) ?: [] as $statement) {
        $statement = preg_replace('/^\s*--.*$/m', '', $statement) ?? '';
        if (trim($statement) !== '') {
            $db->exec($statement);
        }
    }

    $accountRoleColumn = $db->query("SHOW COLUMNS FROM taskpro_accounts LIKE 'account_role'")->fetch(PDO::FETCH_ASSOC);
    if (!is_array($accountRoleColumn)) {
        $db->exec(
            "ALTER TABLE taskpro_accounts
             ADD COLUMN account_role ENUM('student', 'admin') NOT NULL DEFAULT 'student' AFTER age_group"
        );
    }

    $expiryColumn = $db->query("SHOW COLUMNS FROM taskpro_auth_admin_sessions LIKE 'expires_at'")->fetch(PDO::FETCH_ASSOC);
    if (!is_array($expiryColumn)) {
        throw new RuntimeException('Could not inspect the administrator session expiry column.');
    }
    if (($expiryColumn['Null'] ?? '') !== 'YES') {
        $db->exec('ALTER TABLE taskpro_auth_admin_sessions MODIFY expires_at DATETIME DEFAULT NULL');
    }
    $adminDocumentColumn = $db->query("SHOW COLUMNS FROM taskpro_auth_admin_sessions LIKE 'document_number'")->fetch(PDO::FETCH_ASSOC);
    if (!is_array($adminDocumentColumn)) {
        $db->exec(
            'ALTER TABLE taskpro_auth_admin_sessions
             ADD COLUMN document_number VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL
             AFTER token_hash'
        );
        $db->exec(
            'ALTER TABLE taskpro_auth_admin_sessions
             ADD KEY idx_taskpro_auth_admin_sessions_account (document_number)'
        );
    }
    $db->exec('UPDATE taskpro_auth_admin_sessions SET expires_at = NULL WHERE expires_at > NOW()');
    $db->exec('DELETE FROM taskpro_auth_admin_sessions WHERE document_number IS NULL');

    $configPath = taskproAuthConfigPath();
    if (!is_file($configPath)) {
        $config = ['recovery_secret' => bin2hex(random_bytes(32))];
        $contents = "<?php\nreturn " . var_export($config, true) . ";\n";
        $temporaryPath = tempnam(dirname($configPath), 'taskpro-auth-');
        if ($temporaryPath === false
            || file_put_contents($temporaryPath, $contents, LOCK_EX) === false
            || !chmod($temporaryPath, 0600)
            || !rename($temporaryPath, $configPath)) {
            if (isset($temporaryPath) && is_file($temporaryPath)) {
                unlink($temporaryPath);
            }
            throw new RuntimeException('Could not create the private account configuration.');
        }
    } else {
        taskproLoadAuthConfig();
    }

    fwrite(STDOUT, "TaskPro account tables installed; administrator sessions do not expire until logout.\n");
} catch (PDOException $error) {
    fwrite(STDERR, "Could not install TaskPro account tables. Check the private database configuration.\n");
    exit(1);
} catch (RuntimeException $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
