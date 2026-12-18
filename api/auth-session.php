<?php
declare(strict_types=1);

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

function taskproAuthRequireDocument(PDO $db): string
{
    $tokenHash = taskproAuthSessionHash();
    $session = $db->prepare(
        'SELECT document_number FROM taskpro_auth_sessions
         WHERE token_hash = ? AND expires_at > NOW() LIMIT 1'
    );
    $session->execute([$tokenHash]);
    $document = $session->fetchColumn();
    if (is_string($document)) {
        $db->prepare(
            'UPDATE taskpro_auth_sessions
             SET last_used_at = NOW(), expires_at = DATE_ADD(NOW(), INTERVAL 90 DAY)
             WHERE token_hash = ?'
        )->execute([$tokenHash]);
        return $document;
    }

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
    return $document;
}
