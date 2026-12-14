<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/api/push-common.php';

try {
    $config = loadPushConfig();
    $database = pushDatabase($config);
    $schemaPath = getenv('TASKPRO_PUSH_SCHEMA');
    if ($schemaPath === false || $schemaPath === '') {
        $schemaPath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-push-deps'
            . DIRECTORY_SEPARATOR . 'schema-push.sql';
    }
    $schema = file_get_contents($schemaPath);
    if ($schema === false) {
        throw new RuntimeException('Push schema file could not be read.');
    }

    $statements = array_filter(array_map('trim', explode(';', $schema)));
    foreach ($statements as $statement) {
        $database->exec($statement);
    }
    fwrite(STDOUT, "TaskPro push tables are ready.\n");
} catch (Throwable $error) {
    fwrite(STDERR, "Could not install TaskPro push tables: {$error->getMessage()}\n");
    exit(1);
}
