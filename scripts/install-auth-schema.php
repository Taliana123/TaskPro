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

    fwrite(STDOUT, "TaskPro account tables installed; the private recovery key is ready.\n");
} catch (PDOException $error) {
    fwrite(STDERR, "Could not install TaskPro account tables. Check the private database configuration.\n");
    exit(1);
} catch (RuntimeException $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
