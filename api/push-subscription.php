<?php
declare(strict_types=1);

require_once __DIR__ . '/push-common.php';

$config = pushApiStart(['POST', 'DELETE']);
$tokenHash = pushDeviceTokenHash();

try {
    $database = pushDatabase($config);
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'DELETE') {
        $statement = $database->prepare('DELETE FROM push_devices WHERE device_token_hash = ?');
        $statement->execute([$tokenHash]);
        pushResponse(200, ['ok' => true]);
    }

    $data = pushReadJson();
    $subscription = $data['subscription'] ?? null;
    $endpoint = is_array($subscription) ? ($subscription['endpoint'] ?? null) : null;
    $keys = is_array($subscription) ? ($subscription['keys'] ?? null) : null;
    $p256dh = is_array($keys) ? ($keys['p256dh'] ?? null) : null;
    $authKey = is_array($keys) ? ($keys['auth'] ?? null) : null;

    if (!is_string($endpoint)
        || !isValidPushEndpoint($endpoint)
        || !is_string($p256dh)
        || !preg_match('/^[A-Za-z0-9_-]{80,100}$/', $p256dh)
        || !is_string($authKey)
        || !preg_match('/^[A-Za-z0-9_-]{15,40}$/', $authKey)) {
        pushResponse(422, ['error' => 'La suscripción del navegador no es válida.']);
    }

    $expirationAt = null;
    $expirationTime = $subscription['expirationTime'] ?? null;
    if ($expirationTime !== null) {
        if (!is_numeric($expirationTime) || (float)$expirationTime <= 0) {
            pushResponse(422, ['error' => 'La fecha de expiración de la suscripción no es válida.']);
        }
        $expirationAt = gmdate('Y-m-d H:i:s.v', (int)floor((float)$expirationTime / 1000));
    }

    $endpointHash = hash('sha256', $endpoint);
    $database->beginTransaction();
    $removeDuplicate = $database->prepare('DELETE FROM push_devices WHERE endpoint_hash = ? AND device_token_hash <> ?');
    $removeDuplicate->execute([$endpointHash, $tokenHash]);
    $save = $database->prepare(
        'INSERT INTO push_devices (device_token_hash, endpoint_hash, endpoint, p256dh_key, auth_key, expiration_at, last_seen_at)
         VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3))
         ON DUPLICATE KEY UPDATE endpoint_hash = VALUES(endpoint_hash), endpoint = VALUES(endpoint),
           p256dh_key = VALUES(p256dh_key), auth_key = VALUES(auth_key), expiration_at = VALUES(expiration_at),
           last_seen_at = UTC_TIMESTAMP(3)'
    );
    $save->execute([$tokenHash, $endpointHash, $endpoint, $p256dh, $authKey, $expirationAt]);
    $database->commit();
    pushResponse(200, ['ok' => true]);
} catch (Throwable $error) {
    if (isset($database) && $database->inTransaction()) {
        $database->rollBack();
    }
    error_log('TaskPro push subscription error: ' . $error->getMessage());
    pushResponse(500, ['error' => 'No se pudo guardar la suscripción de avisos.']);
}
