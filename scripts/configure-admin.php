<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$pin = (string)getenv('TASKPRO_ADMIN_PIN');
if (!preg_match('/^[0-9]{4}$/', $pin)) {
    fwrite(STDERR, "Set TASKPRO_ADMIN_PIN to the four-digit administrator PIN.\n");
    exit(1);
}

$configuredPath = getenv('TASKPRO_ADMIN_CONFIG');
$path = $configuredPath !== false && $configuredPath !== ''
    ? $configuredPath
    : dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-admin-config.php';
$directory = dirname($path);
if (!is_dir($directory) || !is_writable($directory)) {
    fwrite(STDERR, "The private configuration directory is missing or not writable.\n");
    exit(1);
}

$config = ['pin_hash' => password_hash($pin, PASSWORD_DEFAULT)];
$contents = "<?php\nreturn " . var_export($config, true) . ";\n";
$temporaryPath = tempnam($directory, 'taskpro-admin-');
if ($temporaryPath === false
    || file_put_contents($temporaryPath, $contents, LOCK_EX) === false
    || !chmod($temporaryPath, 0600)
    || !rename($temporaryPath, $path)) {
    if (isset($temporaryPath) && is_file($temporaryPath)) {
        unlink($temporaryPath);
    }
    fwrite(STDERR, "Could not save the private administrator configuration.\n");
    exit(1);
}

fwrite(STDOUT, "TaskPro administrator PIN hash saved outside the public directory.\n");
