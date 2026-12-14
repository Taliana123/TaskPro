<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/api/push-common.php';

$autoload = pushAutoloadPath();
if (!is_file($autoload)) {
    fwrite(STDERR, "Install the private push dependencies before creating the push configuration.\n");
    exit(1);
}
require $autoload;

$dsn = getenv('TASKPRO_PUSH_DB_DSN');
$dbUser = getenv('TASKPRO_PUSH_DB_USER');
$dbPassword = getenv('TASKPRO_PUSH_DB_PASSWORD');
if ($dsn === false || !str_starts_with($dsn, 'mysql:')
    || $dbUser === false || $dbUser === ''
    || $dbPassword === false || $dbPassword === '') {
    fwrite(STDERR, "Set TASKPRO_PUSH_DB_DSN, TASKPRO_PUSH_DB_USER, and TASKPRO_PUSH_DB_PASSWORD in the shell first.\n");
    exit(1);
}

$configPath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-push-config.php';
if (is_file($configPath)) {
    fwrite(STDERR, "Configuration already exists; refusing to replace its VAPID keys.\n");
    exit(1);
}

try {
    new PDO($dsn, $dbUser, $dbPassword, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $keys = Minishlink\WebPush\VAPID::createVapidKeys();
} catch (Throwable $error) {
    fwrite(STDERR, "Could not verify the database or create VAPID keys: {$error->getMessage()}\n");
    exit(1);
}

$config = [
    'dsn' => $dsn,
    'db_user' => $dbUser,
    'db_password' => $dbPassword,
    'origin' => 'https://taskpro.alwaysdata.net',
    'vapid_subject' => 'https://taskpro.alwaysdata.net',
    'vapid_public_key' => $keys['publicKey'],
    'vapid_private_key' => $keys['privateKey'],
];
$contents = "<?php\nreturn " . var_export($config, true) . ";\n";
if (file_put_contents($configPath, $contents, LOCK_EX) === false || !chmod($configPath, 0600)) {
    @unlink($configPath);
    fwrite(STDERR, "Could not write the private push configuration outside the site directory.\n");
    exit(1);
}

fwrite(STDOUT, "Private TaskPro push configuration created outside the public directory.\n");
