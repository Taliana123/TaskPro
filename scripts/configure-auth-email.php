<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/api/auth-mail.php';

try {
    $current = taskproLoadAuthConfig();
    $smtpUser = strtolower(trim((string)getenv('TASKPRO_SMTP_USER')));
    $smtpPassword = preg_replace('/\s+/', '', (string)getenv('TASKPRO_SMTP_PASSWORD')) ?? '';
    $fromName = trim((string)(getenv('TASKPRO_SMTP_FROM_NAME') ?: 'TaskPro'));
    if (filter_var($smtpUser, FILTER_VALIDATE_EMAIL) === false
        || !preg_match('/^[a-z0-9._%+-]+@gmail\.com$/', $smtpUser)
        || strlen($smtpPassword) < 16
        || $fromName === '') {
        throw new RuntimeException('Set a valid Gmail sender, its 16-character App Password, and a sender name.');
    }

    $updated = array_merge($current, [
        'smtp_host' => 'smtp.gmail.com',
        'smtp_port' => '587',
        'smtp_user' => $smtpUser,
        'smtp_password' => $smtpPassword,
        'smtp_from_name' => $fromName,
    ]);
    taskproSmtpCheckCredentials($updated);

    $path = taskproAuthConfigPath();
    $temporaryPath = tempnam(dirname($path), 'taskpro-auth-');
    $contents = "<?php\nreturn " . var_export($updated, true) . ";\n";
    if ($temporaryPath === false
        || file_put_contents($temporaryPath, $contents, LOCK_EX) === false
        || !chmod($temporaryPath, 0600)
        || !rename($temporaryPath, $path)) {
        if (isset($temporaryPath) && is_file($temporaryPath)) {
            unlink($temporaryPath);
        }
        throw new RuntimeException('Could not save the private SMTP configuration.');
    }

    fwrite(STDOUT, "Gmail SMTP authentication verified; recovery email configuration saved privately.\n");
} catch (RuntimeException $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
