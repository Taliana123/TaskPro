<?php
declare(strict_types=1);

function taskproAuthConfigPath(): string
{
    $configuredPath = getenv('TASKPRO_AUTH_CONFIG');
    return $configuredPath !== false && $configuredPath !== ''
        ? $configuredPath
        : dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-auth-config.php';
}

function taskproLoadAuthConfig(bool $requireSmtp = false): array
{
    $path = taskproAuthConfigPath();
    if (!is_file($path)) {
        throw new RuntimeException('TaskPro account configuration is missing.');
    }

    $config = require $path;
    if (!is_array($config)
        || !isset($config['recovery_secret'])
        || !is_string($config['recovery_secret'])
        || strlen($config['recovery_secret']) < 64) {
        throw new RuntimeException('TaskPro account configuration is invalid.');
    }

    if ($requireSmtp) {
        foreach (['smtp_host', 'smtp_port', 'smtp_user', 'smtp_password', 'smtp_from_name'] as $key) {
            if (!isset($config[$key]) || !is_string($config[$key]) || $config[$key] === '') {
                throw new RuntimeException('TaskPro recovery email is not configured.');
            }
        }
        if ($config['smtp_host'] !== 'smtp.gmail.com'
            || (int)$config['smtp_port'] !== 587
            || filter_var($config['smtp_user'], FILTER_VALIDATE_EMAIL) === false
            || filter_var($config['smtp_user'], FILTER_VALIDATE_EMAIL) !== $config['smtp_user']
            || strlen($config['smtp_password']) < 16
            || strpbrk($config['smtp_from_name'], "\r\n") !== false) {
            throw new RuntimeException('TaskPro recovery email configuration is invalid.');
        }
    }

    return $config;
}

function taskproSmtpResponse($socket): array
{
    $response = '';
    $line = '';
    do {
        $line = fgets($socket, 1024);
        if ($line === false) {
            throw new RuntimeException('The recovery email server did not respond.');
        }
        $response .= $line;
        if (strlen($line) < 4 || $line[3] !== '-') {
            break;
        }
    } while (!feof($socket));

    if (!preg_match('/^(\d{3})[ -]/', $line, $matches)) {
        throw new RuntimeException('The recovery email server returned an invalid response.');
    }
    return [(int)$matches[1], $response];
}

function taskproSmtpExpect($socket, array $expected): string
{
    [$code, $response] = taskproSmtpResponse($socket);
    if (!in_array($code, $expected, true)) {
        throw new RuntimeException('The recovery email server rejected the request.');
    }
    return $response;
}

function taskproSmtpCommand($socket, string $command, array $expected): string
{
    if (fwrite($socket, $command . "\r\n") === false) {
        throw new RuntimeException('Could not send a command to the recovery email server.');
    }
    return taskproSmtpExpect($socket, $expected);
}

function taskproSmtpConnect(array $config)
{
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'peer_name' => $config['smtp_host'],
            'SNI_enabled' => true,
        ],
    ]);
    $socket = @stream_socket_client(
        'tcp://' . $config['smtp_host'] . ':' . (int)$config['smtp_port'],
        $errorNumber,
        $errorMessage,
        15,
        STREAM_CLIENT_CONNECT,
        $context
    );
    if ($socket === false) {
        error_log('TaskPro SMTP connection failed: ' . (int)$errorNumber);
        throw new RuntimeException('Could not connect to the recovery email server.');
    }
    stream_set_timeout($socket, 15);

    try {
        taskproSmtpExpect($socket, [220]);
        taskproSmtpCommand($socket, 'EHLO taskpro.alwaysdata.net', [250]);
        taskproSmtpCommand($socket, 'STARTTLS', [220]);
        if (stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) !== true) {
            throw new RuntimeException('Could not secure the recovery email connection.');
        }
        taskproSmtpCommand($socket, 'EHLO taskpro.alwaysdata.net', [250]);
        taskproSmtpCommand($socket, 'AUTH LOGIN', [334]);
        taskproSmtpCommand($socket, base64_encode($config['smtp_user']), [334]);
        taskproSmtpCommand($socket, base64_encode($config['smtp_password']), [235]);
    } catch (Throwable $error) {
        fclose($socket);
        throw $error;
    }

    return $socket;
}

function taskproSmtpCheckCredentials(array $config): void
{
    $socket = taskproSmtpConnect($config);
    try {
        taskproSmtpCommand($socket, 'QUIT', [221]);
    } finally {
        fclose($socket);
    }
}

function taskproSendRecoveryCode(array $config, string $recipient, string $code, string $purpose): void
{
    if (filter_var($recipient, FILTER_VALIDATE_EMAIL) === false
        || !preg_match('/^\d{6}$/', $code)
        || !in_array($purpose, ['verify', 'reset'], true)) {
        throw new InvalidArgumentException('Invalid recovery email request.');
    }

    $isVerification = $purpose === 'verify';
    $subject = $isVerification ? 'Verifica tu correo de TaskPro' : 'Código para recuperar TaskPro';
    $fromName = '=?UTF-8?B?' . base64_encode($config['smtp_from_name']) . '?=';
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $body = $isVerification
        ? "TaskPro\n\nUsa este código para verificar el correo de tu cuenta:\n\n{$code}\n\nVence en 10 minutos y solo se puede usar una vez. Si no solicitaste esta verificación, ignora el mensaje."
        : "TaskPro\n\nRecibimos una solicitud para restablecer la contraseña de tu cuenta:\n\n{$code}\n\nVence en 10 minutos y solo se puede usar una vez. Si no solicitaste el restablecimiento, ignora el mensaje.";
    $headers = [
        'From: ' . $fromName . ' <' . $config['smtp_user'] . '>',
        'To: <' . $recipient . '>',
        'Subject: ' . $encodedSubject,
        'Date: ' . gmdate('D, d M Y H:i:s') . ' +0000',
        'Message-ID: <' . bin2hex(random_bytes(16)) . '@taskpro.alwaysdata.net>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ];
    $message = implode("\r\n", $headers) . "\r\n\r\n" . str_replace(["\r\n.", "\n."], ["\r\n..", "\n.."], $body);
    $socket = taskproSmtpConnect($config);
    try {
        taskproSmtpCommand($socket, 'MAIL FROM:<' . $config['smtp_user'] . '>', [250]);
        taskproSmtpCommand($socket, 'RCPT TO:<' . $recipient . '>', [250, 251]);
        taskproSmtpCommand($socket, 'DATA', [354]);
        if (fwrite($socket, $message . "\r\n.\r\n") === false) {
            throw new RuntimeException('Could not send the recovery email.');
        }
        taskproSmtpExpect($socket, [250]);
        taskproSmtpCommand($socket, 'QUIT', [221]);
    } finally {
        fclose($socket);
    }
}
