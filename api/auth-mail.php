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
    $subject = $isVerification ? 'Código de verificación · TaskPro' : 'Código de recuperación · TaskPro';
    $codeLabel = $isVerification ? 'Tu código de verificación es:' : 'Tu código de recuperación es:';
    $intro = $isVerification
        ? 'Recibimos una solicitud para verificar el correo de tu cuenta TaskPro.'
        : 'Recibimos una solicitud para recuperar el acceso a tu cuenta.';
    $fromName = '=?UTF-8?B?' . base64_encode('TaskPro') . '?=';
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $plainBody = $isVerification
        ? "TASKPRO\n\n{$intro}\n\n{$codeLabel}\n\n{$code}\n\nEste código vence en 10 minutos y solo puede utilizarse una vez.\n\nSi tú no solicitaste verificar el correo de tu cuenta, puedes ignorar este mensaje."
        : "TASKPRO\n\nRecibimos una solicitud para recuperar el acceso a tu cuenta.\n\nTu código de recuperación es: {$code}\n\nEste código vence en 10 minutos y solo puede utilizarse una vez.\nSi tú no solicitaste recuperar el acceso, puedes ignorar este mensaje.";
    $escapedCode = htmlspecialchars($code, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $logo = file_get_contents(__DIR__ . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'taskpro-email-logo.png');
    if ($logo === false) {
        throw new RuntimeException('TaskPro email logo could not be loaded.');
    }
    $htmlBody = '<!doctype html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="color-scheme" content="light"></head>'
        . '<body style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">'
        . '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px">'
        . '<tr><td style="vertical-align:middle;padding-right:12px">'
        . '<img src="cid:taskpro-logo" width="96" height="64" alt="TaskPro" style="display:block;width:96px;height:64px;object-fit:contain">'
        . '</td><td style="vertical-align:middle"><h2 style="margin:0;color:#172942">TASKPRO</h2></td></tr></table>'
        . '<p>' . htmlspecialchars($intro, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
        . '<p>' . htmlspecialchars($codeLabel, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
        . '<p style="font-size:30px;font-weight:700;letter-spacing:6px">' . $escapedCode . '</p>'
        . '<p>Este código vence en <strong>10 minutos</strong> y solo puede utilizarse una vez.</p>'
        . '<p>' . ($isVerification
            ? 'Si tú no solicitaste verificar el correo de tu cuenta, puedes ignorar este mensaje.'
            : 'Si tú no solicitaste recuperar el acceso, puedes ignorar este mensaje.') . '</p>'
        . '</body></html>';
    $alternativeBoundary = 'taskpro-alt-' . bin2hex(random_bytes(16));
    $relatedBoundary = 'taskpro-related-' . bin2hex(random_bytes(16));
    $headers = [
        'From: ' . $fromName . ' <' . $config['smtp_user'] . '>',
        'To: <' . $recipient . '>',
        'Subject: ' . $encodedSubject,
        'Date: ' . gmdate('D, d M Y H:i:s') . ' +0000',
        'Message-ID: <' . bin2hex(random_bytes(16)) . '@taskpro.alwaysdata.net>',
        'MIME-Version: 1.0',
        'Content-Type: multipart/related; boundary="' . $relatedBoundary . '"',
    ];
    $message = implode("\r\n", $headers) . "\r\n\r\n"
        . '--' . $relatedBoundary . "\r\n"
        . 'Content-Type: multipart/alternative; boundary="' . $alternativeBoundary . '"' . "\r\n\r\n"
        . '--' . $alternativeBoundary . "\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($plainBody), 76, "\r\n")
        . '--' . $alternativeBoundary . "\r\n"
        . "Content-Type: text/html; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($htmlBody), 76, "\r\n")
        . '--' . $alternativeBoundary . "--\r\n"
        . '--' . $relatedBoundary . "\r\n"
        . "Content-Type: image/png; name=\"taskpro-email-logo.png\"\r\n"
        . "Content-Transfer-Encoding: base64\r\n"
        . "Content-ID: <taskpro-logo>\r\n"
        . "Content-Disposition: inline; filename=\"taskpro-email-logo.png\"\r\n\r\n"
        . chunk_split(base64_encode($logo), 76, "\r\n")
        . '--' . $relatedBoundary . "--\r\n";
    $message = str_replace(["\r\n.", "\n."], ["\r\n..", "\n.."], $message);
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
