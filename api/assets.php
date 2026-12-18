<?php
declare(strict_types=1);

require_once __DIR__ . '/push-common.php';
require_once __DIR__ . '/auth-session.php';

const TASKPRO_ASSET_REQUEST_MAX = 1500000;
const TASKPRO_ASSET_CHUNK_MAX = 1048576;
const TASKPRO_ASSET_QUOTA = 524288000;

function taskproAssetReadJson(): array
{
    $contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($contentLength < 1 || $contentLength > TASKPRO_ASSET_REQUEST_MAX) {
        pushResponse(413, ['error' => 'La solicitud de archivos supera el tamaño permitido.']);
    }
    if (!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) {
        pushResponse(415, ['error' => 'Envía los datos en formato JSON.']);
    }
    $raw = file_get_contents('php://input', false, null, 0, TASKPRO_ASSET_REQUEST_MAX + 1);
    if ($raw === false || strlen($raw) > TASKPRO_ASSET_REQUEST_MAX) {
        pushResponse(413, ['error' => 'La solicitud de archivos supera el tamaño permitido.']);
    }
    try {
        $data = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    } catch (Throwable) {
        pushResponse(400, ['error' => 'El JSON de la solicitud no es válido.']);
    }
    if (!is_array($data)) {
        pushResponse(400, ['error' => 'El cuerpo de la solicitud debe ser un objeto JSON.']);
    }
    return $data;
}

function taskproAssetFail(PDO $db, int $status, string $message): never
{
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    pushResponse($status, ['error' => $message]);
}

function taskproAssetString(array $data, string $key, int $maxLength): string
{
    $value = $data[$key] ?? null;
    if (!is_string($value) || $value === '' || strlen($value) > $maxLength) {
        pushResponse(400, ['error' => 'Los datos del archivo no son válidos.']);
    }
    return $value;
}

function taskproAssetId(array $data): string
{
    $id = strtolower(taskproAssetString($data, 'id', 64));
    if (!preg_match('/^[a-z0-9][a-z0-9_-]{0,63}$/', $id)) {
        pushResponse(400, ['error' => 'El identificador del archivo no es válido.']);
    }
    return $id;
}

function taskproAssetKind(array $data): string
{
    $kind = taskproAssetString($data, 'kind', 24);
    if (!in_array($kind, ['library', 'attachment', 'music', 'profile', 'background', 'preferences'], true)) {
        pushResponse(400, ['error' => 'El tipo de archivo no es válido.']);
    }
    return $kind;
}

function taskproAssetUpdatedAt(array $data, string $key = 'updatedAt'): string
{
    $value = taskproAssetString($data, $key, 40);
    if (strtotime($value) === false) {
        pushResponse(400, ['error' => 'La fecha de modificación del archivo no es válida.']);
    }
    return $value;
}

function taskproAssetMetadata(array $data, string $kind): array
{
    $metadata = $data['metadata'] ?? null;
    if (!is_array($metadata)) {
        pushResponse(400, ['error' => 'Los detalles del archivo no son válidos.']);
    }

    if ($kind === 'preferences') {
        $settings = $metadata['settings'] ?? null;
        if (!is_array($settings)) {
            pushResponse(400, ['error' => 'Las preferencias no son válidas.']);
        }
        $safe = [];
        foreach (['language', 'theme', 'textSize', 'fontFamily', 'backgroundColor', 'spotifyUrl', 'youtubeUrl'] as $key) {
            if (isset($settings[$key]) && is_string($settings[$key]) && strlen($settings[$key]) <= 2048) {
                $safe[$key] = $settings[$key];
            }
        }
        foreach (['largeText', 'hideHomeTaskbotCard', 'sidebarCollapsed'] as $key) {
            if (isset($settings[$key]) && is_bool($settings[$key])) {
                $safe[$key] = $settings[$key];
            }
        }
        if (isset($safe['language']) && !in_array($safe['language'], ['es', 'en'], true)
            || isset($safe['theme']) && !in_array($safe['theme'], ['light', 'dark'], true)
            || isset($safe['textSize']) && !in_array($safe['textSize'], ['small', 'medium', 'large'], true)
            || isset($safe['backgroundColor']) && !preg_match('/^#[a-f0-9]{6}$/i', $safe['backgroundColor'])) {
            pushResponse(400, ['error' => 'Una preferencia visual no está permitida.']);
        }
        foreach (['spotifyUrl', 'youtubeUrl'] as $key) {
            if (isset($safe[$key]) && $safe[$key] !== ''
                && (!str_starts_with($safe[$key], 'https://') || filter_var($safe[$key], FILTER_VALIDATE_URL) === false)) {
                pushResponse(400, ['error' => 'Un enlace de música no es válido.']);
            }
        }
        return ['settings' => $safe];
    }

    $safe = [];
    foreach (['name', 'mimeType', 'type', 'subject', 'taskId', 'createdAt'] as $key) {
        if (isset($metadata[$key]) && is_string($metadata[$key]) && strlen($metadata[$key]) <= 255) {
            $safe[$key] = $metadata[$key];
        }
    }
    if (!isset($safe['name']) || $safe['name'] === ''
        || !isset($safe['mimeType'])
        || !preg_match('#^[a-z0-9.+-]{1,100}/[a-z0-9.+-]{1,100}$#i', $safe['mimeType'])) {
        pushResponse(400, ['error' => 'El nombre o tipo del archivo no es válido.']);
    }
    if ($kind === 'attachment'
        && (!isset($safe['taskId']) || !preg_match('/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i', $safe['taskId']))) {
        pushResponse(400, ['error' => 'No se pudo asociar el adjunto con su tarea.']);
    }
    if ($kind === 'profile' && $safe['mimeType'] !== 'image/webp' && $safe['mimeType'] !== 'image/jpeg') {
        pushResponse(400, ['error' => 'El formato de la foto de perfil no está permitido.']);
    }
    if ($kind === 'background'
        && !in_array($safe['mimeType'], ['image/png', 'image/jpeg', 'image/webp', 'image/gif'], true)) {
        pushResponse(400, ['error' => 'El formato de la imagen de fondo no está permitido.']);
    }
    return $safe;
}

function taskproAssetPayload(array $row): array
{
    $metadata = json_decode((string)$row['metadata_json'], true);
    if (!is_array($metadata)) {
        throw new RuntimeException('Stored TaskPro asset metadata is invalid.');
    }
    return [
        'id' => $row['asset_id'],
        'kind' => $row['asset_type'],
        'metadata' => $metadata,
        'updatedAt' => $row['client_updated_at'],
        'size' => (int)$row['asset_size'],
        'sha256' => (string)($row['asset_hash'] ?? ''),
        'deleted' => (bool)$row['is_deleted'],
        'purged' => (bool)$row['is_purged'],
        'version' => (int)$row['revision'],
    ];
}

function taskproAssetFind(PDO $db, string $document, string $id, bool $lock = false): array|false
{
    $statement = $db->prepare(
        'SELECT asset_id, asset_type, revision, metadata_json, client_updated_at, asset_size,
                asset_hash, is_deleted, is_purged, asset_data IS NOT NULL AS has_asset_data,
                pending_upload_token, pending_size,
                pending_hash, pending_metadata_json, pending_client_updated_at, pending_deleted,
                pending_offset, pending_data IS NOT NULL AS has_pending_data
         FROM taskpro_user_assets WHERE document_number = ? AND asset_id = ?' . ($lock ? ' FOR UPDATE' : '')
    );
    $statement->execute([$document, $id]);
    return $statement->fetch();
}

function taskproAssetList(PDO $db, string $document, array $data): never
{
    $cursor = $data['cursor'] ?? '';
    if (!is_string($cursor) || ($cursor !== '' && !preg_match('/^[a-z0-9][a-z0-9_-]{0,63}$/i', $cursor))) {
        pushResponse(400, ['error' => 'El cursor de archivos no es válido.']);
    }
    $statement = $db->prepare(
        'SELECT asset_id, asset_type, revision, metadata_json, client_updated_at, asset_size,
                asset_hash, is_deleted, is_purged
         FROM taskpro_user_assets WHERE document_number = ? AND asset_id > ?
           AND (asset_type = ? OR asset_data IS NOT NULL OR is_deleted = 1)
         ORDER BY asset_id ASC LIMIT 101'
    );
    $statement->execute([$document, strtolower($cursor), 'preferences']);
    $rows = $statement->fetchAll();
    $hasMore = count($rows) > 100;
    if ($hasMore) {
        array_pop($rows);
    }
    $assets = array_map('taskproAssetPayload', $rows);
    pushResponse(200, [
        'assets' => $assets,
        'nextCursor' => $hasMore && $rows ? end($rows)['asset_id'] : null,
    ]);
}

function taskproAssetSavePreferences(PDO $db, string $document, array $data): never
{
    $kind = 'preferences';
    $id = 'visual-preferences';
    $metadata = taskproAssetMetadata($data, $kind);
    $updatedAt = taskproAssetUpdatedAt($data);
    $json = json_encode($metadata, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $db->beginTransaction();
    $existing = taskproAssetFind($db, $document, $id, true);
    if ($existing && strtotime((string)$existing['client_updated_at']) > strtotime($updatedAt)) {
        $remote = taskproAssetPayload($existing);
        $db->commit();
        pushResponse(200, ['status' => 'remote-wins', 'asset' => $remote]);
    }
    $version = $existing ? (int)$existing['revision'] + 1 : 1;
    $db->prepare(
        'INSERT INTO taskpro_user_assets
            (document_number, asset_id, asset_type, revision, metadata_json, client_updated_at,
             asset_size, asset_hash, asset_data, is_deleted, is_purged)
         VALUES (?, ?, ?, ?, ?, ?, 0, NULL, NULL, 0, 0)
         ON DUPLICATE KEY UPDATE asset_type = VALUES(asset_type), revision = VALUES(revision),
             metadata_json = VALUES(metadata_json), client_updated_at = VALUES(client_updated_at),
             asset_size = 0, asset_hash = NULL, asset_data = NULL, is_deleted = 0, is_purged = 0,
             pending_upload_token = NULL, pending_size = 0, pending_hash = NULL,
             pending_metadata_json = NULL, pending_client_updated_at = NULL,
             pending_deleted = 0, pending_offset = 0, pending_data = NULL'
    )->execute([$document, $id, $kind, $version, $json, $updatedAt]);
    $row = taskproAssetFind($db, $document, $id);
    $db->commit();
    pushResponse(200, ['status' => 'saved', 'asset' => taskproAssetPayload($row)]);
}

function taskproAssetBegin(PDO $db, string $document, array $data): never
{
    $id = taskproAssetId($data);
    $kind = taskproAssetKind($data);
    if (in_array($kind, ['preferences'], true)) {
        pushResponse(400, ['error' => 'Las preferencias no requieren carga de archivos.']);
    }
    $metadata = taskproAssetMetadata($data, $kind);
    $updatedAt = taskproAssetUpdatedAt($data);
    $size = $data['size'] ?? null;
    $hash = $data['sha256'] ?? null;
    $deleted = $data['deleted'] ?? false;
    $limits = [
        'library' => 8388608,
        'attachment' => 8388608,
        'music' => 26214400,
        'profile' => 10485760,
        'background' => 2097152,
    ];
    if (!is_int($size) || $size < 1 || $size > $limits[$kind]
        || !is_string($hash) || !preg_match('/^[a-f0-9]{64}$/i', $hash)
        || !is_bool($deleted)) {
        pushResponse(400, ['error' => 'El tamaño o la huella del archivo no son válidos.']);
    }
    if (($kind === 'profile' && $id !== 'profile-image')
        || ($kind === 'background' && $id !== 'background-image')
        || (in_array($kind, ['library', 'attachment', 'music'], true)
            && !preg_match('/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i', $id))) {
        pushResponse(400, ['error' => 'El identificador no corresponde al tipo de archivo.']);
    }
    $json = json_encode($metadata, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if (strlen($json) > 20000) {
        pushResponse(413, ['error' => 'Los detalles del archivo superan el tamaño permitido.']);
    }

    $db->beginTransaction();
    $account = $db->prepare('SELECT document_number FROM taskpro_accounts WHERE document_number = ? FOR UPDATE');
    $account->execute([$document]);
    if (!is_string($account->fetchColumn())) {
        taskproAssetFail($db, 401, 'La cuenta ya no está disponible.');
    }
    $db->prepare(
        'UPDATE taskpro_user_assets
         SET pending_upload_token = NULL, pending_size = 0, pending_hash = NULL,
             pending_metadata_json = NULL, pending_client_updated_at = NULL,
             pending_deleted = 0, pending_offset = 0, pending_data = NULL
         WHERE document_number = ? AND pending_upload_token IS NOT NULL
           AND updated_at < DATE_SUB(NOW(), INTERVAL 1 DAY)'
    )->execute([$document]);
    $existing = taskproAssetFind($db, $document, $id, true);
    if ($existing && $existing['asset_type'] !== $kind) {
        taskproAssetFail($db, 409, 'El identificador del archivo ya se usa para otro tipo.');
    }
    if ($existing && (bool)$existing['is_purged']) {
        $remote = taskproAssetPayload($existing);
        $db->commit();
        pushResponse(200, ['status' => 'purged', 'asset' => $remote]);
    }
    if ($existing && strtotime((string)$existing['client_updated_at']) > strtotime($updatedAt)) {
        $remote = taskproAssetPayload($existing);
        $db->commit();
        pushResponse(200, ['status' => 'remote-wins', 'asset' => $remote]);
    }
    if ($existing
        && (int)$existing['asset_size'] === $size
        && is_string($existing['asset_hash'])
        && hash_equals((string)$existing['asset_hash'], strtolower($hash))
        && !(bool)$existing['is_purged']
        && (bool)$existing['is_deleted'] === $deleted
        && hash_equals((string)$existing['metadata_json'], $json)
        && (bool)$existing['has_asset_data']) {
        $db->commit();
        pushResponse(200, ['status' => 'unchanged', 'asset' => taskproAssetPayload($existing)]);
    }
    if ($existing
        && (int)$existing['asset_size'] === $size
        && is_string($existing['asset_hash'])
        && hash_equals((string)$existing['asset_hash'], strtolower($hash))
        && !(bool)$existing['is_purged']
        && (bool)$existing['has_asset_data']
        && !(bool)$existing['pending_upload_token']) {
        $version = (int)$existing['revision'] + 1;
        $db->prepare(
            'UPDATE taskpro_user_assets SET revision = ?, metadata_json = ?, client_updated_at = ?,
                is_deleted = ? WHERE document_number = ? AND asset_id = ?'
        )->execute([$version, $json, $updatedAt, (int)$deleted, $document, $id]);
        $row = taskproAssetFind($db, $document, $id);
        $db->commit();
        pushResponse(200, ['status' => 'unchanged', 'asset' => taskproAssetPayload($row)]);
    }
    if ($existing
        && is_string($existing['pending_upload_token'])
        && (int)$existing['pending_size'] === $size
        && is_string($existing['pending_hash'])
        && hash_equals((string)$existing['pending_hash'], strtolower($hash))
        && (string)$existing['pending_client_updated_at'] === $updatedAt
        && (bool)$existing['pending_deleted'] === $deleted) {
        $db->commit();
        pushResponse(200, [
            'status' => 'upload',
            'uploadToken' => $existing['pending_upload_token'],
            'offset' => (int)$existing['pending_offset'],
        ]);
    }

    $usageQuery = $db->prepare(
        'SELECT COALESCE(SUM(asset_size + pending_size), 0)
         FROM taskpro_user_assets
         WHERE document_number = ? AND is_purged = 0'
    );
    $usageQuery->execute([$document]);
    $usage = (int)$usageQuery->fetchColumn();
    if ($existing && (int)$existing['pending_size'] > 0) {
        $usage -= (int)$existing['pending_size'];
    }
    if ($usage + $size > TASKPRO_ASSET_QUOTA) {
        taskproAssetFail($db, 507, 'Se alcanzó el límite de 500 MiB de archivos de esta cuenta.');
    }

    $token = bin2hex(random_bytes(16));
    if ($existing) {
        $db->prepare(
            'UPDATE taskpro_user_assets SET pending_upload_token = ?, pending_size = ?,
                pending_hash = ?, pending_metadata_json = ?, pending_client_updated_at = ?,
                pending_deleted = ?, pending_offset = 0, pending_data = NULL
             WHERE document_number = ? AND asset_id = ?'
        )->execute([$token, $size, strtolower($hash), $json, $updatedAt, (int)$deleted, $document, $id]);
    } else {
        $db->prepare(
            'INSERT INTO taskpro_user_assets
                (document_number, asset_id, asset_type, metadata_json, client_updated_at,
                 pending_upload_token, pending_size, pending_hash, pending_metadata_json,
                 pending_client_updated_at, pending_deleted)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            $document, $id, $kind, '{}', $updatedAt,
            $token, $size, strtolower($hash), $json, $updatedAt, (int)$deleted,
        ]);
    }
    $db->commit();
    pushResponse(200, ['status' => 'upload', 'uploadToken' => $token, 'offset' => 0]);
}

function taskproAssetChunk(PDO $db, string $document, array $data): never
{
    $id = taskproAssetId($data);
    $token = taskproAssetString($data, 'uploadToken', 32);
    $offset = $data['offset'] ?? null;
    $encoded = $data['data'] ?? null;
    if (!preg_match('/^[a-f0-9]{32}$/', $token) || !is_int($offset) || $offset < 0
        || !is_string($encoded) || strlen($encoded) > 1400000) {
        pushResponse(400, ['error' => 'El bloque de archivo no es válido.']);
    }
    $chunk = base64_decode($encoded, true);
    if (!is_string($chunk) || strlen($chunk) < 1 || strlen($chunk) > TASKPRO_ASSET_CHUNK_MAX) {
        pushResponse(400, ['error' => 'El bloque de archivo no es válido.']);
    }

    $db->beginTransaction();
    $row = taskproAssetFind($db, $document, $id, true);
    if (!$row || !is_string($row['pending_upload_token'])
        || !hash_equals((string)$row['pending_upload_token'], $token)) {
        taskproAssetFail($db, 409, 'La carga del archivo cambió; vuelve a sincronizar.');
    }
    if ((int)$row['pending_offset'] !== $offset
        || $offset + strlen($chunk) > (int)$row['pending_size']) {
        taskproAssetFail($db, 409, 'El bloque no coincide con la posición de carga.');
    }
    $db->prepare(
        "UPDATE taskpro_user_assets
         SET pending_data = CONCAT(COALESCE(pending_data, _binary ''), ?),
             pending_offset = pending_offset + ?, updated_at = NOW()
         WHERE document_number = ? AND asset_id = ?"
    )->execute([$chunk, strlen($chunk), $document, $id]);
    $nextOffset = $offset + strlen($chunk);
    $db->commit();
    pushResponse(200, ['offset' => $nextOffset]);
}

function taskproAssetComplete(PDO $db, string $document, array $data): never
{
    $id = taskproAssetId($data);
    $token = taskproAssetString($data, 'uploadToken', 32);
    if (!preg_match('/^[a-f0-9]{32}$/', $token)) {
        pushResponse(400, ['error' => 'La referencia de carga no es válida.']);
    }
    $db->beginTransaction();
    $row = taskproAssetFind($db, $document, $id, true);
    if (!$row || !is_string($row['pending_upload_token'])
        || !hash_equals((string)$row['pending_upload_token'], $token)) {
        taskproAssetFail($db, 409, 'La carga del archivo cambió; vuelve a sincronizar.');
    }
    $expectedSize = (int)$row['pending_size'];
    $digest = hash_init('sha256');
    $position = 0;
    $contentQuery = $db->prepare(
        'SELECT SUBSTRING(pending_data, ?, ?) FROM taskpro_user_assets
         WHERE document_number = ? AND asset_id = ?'
    );
    while ($position < $expectedSize) {
        $contentQuery->execute([$position + 1, TASKPRO_ASSET_CHUNK_MAX, $document, $id]);
        $chunk = $contentQuery->fetchColumn();
        if (is_resource($chunk)) {
            $chunk = stream_get_contents($chunk);
        }
        if (!is_string($chunk) || $chunk === '') {
            break;
        }
        hash_update($digest, $chunk);
        $position += strlen($chunk);
    }
    $actualHash = $position === $expectedSize ? hash_final($digest) : '';
    if ($position !== $expectedSize
        || (int)$row['pending_offset'] !== $expectedSize
        || !hash_equals((string)$row['pending_hash'], $actualHash)) {
        $db->prepare(
            'UPDATE taskpro_user_assets SET pending_upload_token = NULL, pending_size = 0,
                pending_hash = NULL, pending_metadata_json = NULL, pending_client_updated_at = NULL,
                pending_deleted = 0, pending_offset = 0, pending_data = NULL
             WHERE document_number = ? AND asset_id = ?'
        )->execute([$document, $id]);
        $db->commit();
        pushResponse(422, ['error' => 'El archivo llegó incompleto o no superó la validación.']);
    }
    $metadata = json_decode((string)$row['pending_metadata_json'], true);
    if (!is_array($metadata)) {
        taskproAssetFail($db, 422, 'Los detalles de la carga no son válidos.');
    }
    $version = (int)$row['revision'] + 1;
    $db->prepare(
        'UPDATE taskpro_user_assets
         SET revision = ?, metadata_json = ?, client_updated_at = ?, asset_size = ?,
             asset_hash = ?, asset_data = pending_data, is_deleted = ?, is_purged = 0,
             pending_upload_token = NULL, pending_size = 0, pending_hash = NULL,
             pending_metadata_json = NULL, pending_client_updated_at = NULL,
             pending_deleted = 0, pending_offset = 0, pending_data = NULL
         WHERE document_number = ? AND asset_id = ?'
    )->execute([
        $version,
        json_encode($metadata, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
        $row['pending_client_updated_at'],
        (int)$row['pending_size'],
        $row['pending_hash'],
        (int)$row['pending_deleted'],
        $document,
        $id,
    ]);
    $result = taskproAssetFind($db, $document, $id);
    $db->commit();
    pushResponse(200, ['status' => 'complete', 'asset' => taskproAssetPayload($result)]);
}

function taskproAssetDelete(PDO $db, string $document, array $data): never
{
    $id = taskproAssetId($data);
    $kind = taskproAssetKind($data);
    $updatedAt = taskproAssetUpdatedAt($data);
    $purged = $data['purged'] ?? false;
    if (!is_bool($purged) || $kind === 'preferences') {
        pushResponse(400, ['error' => 'La solicitud de eliminación no es válida.']);
    }
    $db->beginTransaction();
    $row = taskproAssetFind($db, $document, $id, true);
    if ($row && $row['asset_type'] !== $kind) {
        taskproAssetFail($db, 409, 'El identificador del archivo ya se usa para otro tipo.');
    }
    if ($row && (bool)$row['is_purged']) {
        $db->commit();
        pushResponse(200, ['status' => 'purged', 'asset' => taskproAssetPayload($row)]);
    }
    if (!$purged && $row && strtotime((string)$row['client_updated_at']) > strtotime($updatedAt)) {
        $remote = taskproAssetPayload($row);
        $db->commit();
        pushResponse(200, ['status' => 'remote-wins', 'asset' => $remote]);
    }
    $metadataJson = $row ? (string)$row['metadata_json'] : '{}';
    if ($row) {
        $db->prepare(
            'UPDATE taskpro_user_assets
             SET revision = revision + 1, client_updated_at = ?, is_deleted = 1,
                 is_purged = ?, asset_size = IF(? = 1, 0, asset_size),
                 asset_hash = IF(? = 1, NULL, asset_hash),
                 asset_data = IF(? = 1, NULL, asset_data),
                 pending_upload_token = IF(? = 1, NULL, pending_upload_token),
                 pending_size = IF(? = 1, 0, pending_size),
                 pending_hash = IF(? = 1, NULL, pending_hash),
                 pending_metadata_json = IF(? = 1, NULL, pending_metadata_json),
                 pending_client_updated_at = IF(? = 1, NULL, pending_client_updated_at),
                 pending_deleted = IF(? = 1, 0, pending_deleted),
                 pending_offset = IF(? = 1, 0, pending_offset),
                 pending_data = IF(? = 1, NULL, pending_data)
             WHERE document_number = ? AND asset_id = ?'
        )->execute(array_merge(
            [$updatedAt, (int)$purged],
            array_fill(0, 11, (int)$purged),
            [$document, $id]
        ));
    } else {
        $db->prepare(
            'INSERT INTO taskpro_user_assets
                (document_number, asset_id, asset_type, metadata_json, client_updated_at,
                 is_deleted, is_purged)
             VALUES (?, ?, ?, ?, ?, 1, ?)'
        )->execute([$document, $id, $kind, $metadataJson, $updatedAt, (int)$purged]);
    }
    $result = taskproAssetFind($db, $document, $id);
    $db->commit();
    pushResponse(200, ['status' => $purged ? 'purged' : 'deleted', 'asset' => taskproAssetPayload($result)]);
}

function taskproAssetDownload(PDO $db, string $document, array $data): never
{
    $id = taskproAssetId($data);
    $offset = $data['offset'] ?? null;
    if (!is_int($offset) || $offset < 0) {
        pushResponse(400, ['error' => 'La posición de descarga no es válida.']);
    }
    $statement = $db->prepare(
        'SELECT asset_size, asset_data, is_purged FROM taskpro_user_assets
         WHERE document_number = ? AND asset_id = ? LIMIT 1'
    );
    $statement->execute([$document, $id]);
    $row = $statement->fetch();
    if (!$row || (bool)$row['is_purged'] || $row['asset_data'] === null) {
        pushResponse(404, ['error' => 'El archivo no está disponible en la cuenta.']);
    }
    $size = (int)$row['asset_size'];
    if ($offset > $size) {
        pushResponse(416, ['error' => 'La posición de descarga no es válida.']);
    }
    $chunkQuery = $db->prepare(
        'SELECT SUBSTRING(asset_data, ?, ?) AS asset_chunk
         FROM taskpro_user_assets WHERE document_number = ? AND asset_id = ?'
    );
    $chunkQuery->execute([$offset + 1, TASKPRO_ASSET_CHUNK_MAX, $document, $id]);
    $chunk = $chunkQuery->fetchColumn();
    if (is_resource($chunk)) {
        $chunk = stream_get_contents($chunk);
    }
    if (!is_string($chunk)) {
        pushResponse(503, ['error' => 'No se pudo leer el archivo sincronizado.']);
    }
    pushResponse(200, [
        'data' => base64_encode($chunk),
        'nextOffset' => $offset + strlen($chunk),
        'size' => $size,
    ]);
}

$pushConfig = pushApiStart(['POST']);
try {
    $db = pushDatabase($pushConfig);
} catch (PDOException $error) {
    error_log('TaskPro asset database connection failed.');
    pushResponse(503, ['error' => 'No se pudo conectar con el almacenamiento de archivos.']);
}

$data = taskproAssetReadJson();
$document = taskproAuthRequireDocument($db);
$action = $data['action'] ?? '';
if (!is_string($action)) {
    pushResponse(400, ['error' => 'La acción solicitada no es válida.']);
}

try {
    if ($action === 'list') {
        taskproAssetList($db, $document, $data);
    }
    if ($action === 'save-preferences') {
        taskproAssetSavePreferences($db, $document, $data);
    }
    if ($action === 'begin') {
        taskproAssetBegin($db, $document, $data);
    }
    if ($action === 'chunk') {
        taskproAssetChunk($db, $document, $data);
    }
    if ($action === 'complete') {
        taskproAssetComplete($db, $document, $data);
    }
    if ($action === 'delete') {
        taskproAssetDelete($db, $document, $data);
    }
    if ($action === 'download') {
        taskproAssetDownload($db, $document, $data);
    }
    pushResponse(400, ['error' => 'La acción de archivos no está disponible.']);
} catch (PDOException $error) {
    error_log('TaskPro asset database operation failed.');
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    pushResponse(503, ['error' => 'No se pudo guardar el archivo sincronizado. Inténtalo nuevamente.']);
} catch (Throwable $error) {
    error_log('TaskPro asset operation failed: ' . $error->getMessage());
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    pushResponse(503, ['error' => 'No se pudo completar la sincronización de archivos.']);
}
