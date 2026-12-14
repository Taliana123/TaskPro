<?php
declare(strict_types=1);

function pushConfigPath(): string
{
    $configuredPath = getenv('TASKPRO_PUSH_CONFIG');
    return $configuredPath !== false && $configuredPath !== ''
        ? $configuredPath
        : dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-push-config.php';
}

function pushAutoloadPath(): string
{
    $configuredPath = getenv('TASKPRO_PUSH_AUTOLOAD');
    return $configuredPath !== false && $configuredPath !== ''
        ? $configuredPath
        : dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-push-deps'
            . DIRECTORY_SEPARATOR . 'vendor' . DIRECTORY_SEPARATOR . 'autoload.php';
}

function loadPushConfig(): array
{
    $path = pushConfigPath();
    if (!is_file($path)) {
        throw new RuntimeException('TaskPro push configuration is missing.');
    }

    $config = require $path;
    if (!is_array($config)) {
        throw new RuntimeException('TaskPro push configuration is invalid.');
    }

    foreach (['dsn', 'db_user', 'db_password', 'origin', 'vapid_subject', 'vapid_public_key', 'vapid_private_key'] as $key) {
        if (!isset($config[$key]) || !is_string($config[$key])) {
            throw new RuntimeException('TaskPro push configuration is incomplete.');
        }
    }

    if (!str_starts_with($config['dsn'], 'mysql:')
        || !str_starts_with($config['origin'], 'https://')
        || !preg_match('/^[A-Za-z0-9_-]{80,100}$/', $config['vapid_public_key'])
        || !preg_match('/^[A-Za-z0-9_-]{40,60}$/', $config['vapid_private_key'])) {
        throw new RuntimeException('TaskPro push configuration is invalid.');
    }

    return $config;
}

function pushResponse(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
    exit;
}

function pushApiStart(array $allowedMethods): array
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');

    try {
        $config = loadPushConfig();
    } catch (Throwable $error) {
        error_log('TaskPro push configuration error: ' . $error->getMessage());
        pushResponse(503, ['error' => 'Los avisos push todavía no están configurados en el servidor.']);
    }

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && !hash_equals($config['origin'], $origin)) {
        pushResponse(403, ['error' => 'Origen no permitido.']);
    }

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($method, $allowedMethods, true)) {
        header('Allow: ' . implode(', ', $allowedMethods));
        pushResponse(405, ['error' => 'Método no permitido.']);
    }

    return $config;
}

function pushDatabase(array $config): PDO
{
    return new PDO($config['dsn'], $config['db_user'], $config['db_password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function pushDeviceTokenHash(): string
{
    $authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if ($authorization === '' && function_exists('getallheaders')) {
        $headers = getallheaders();
        $authorization = is_array($headers) ? (string)($headers['Authorization'] ?? $headers['authorization'] ?? '') : '';
    }

    if (!preg_match('/^Bearer ([a-f0-9]{64})$/i', $authorization, $matches)) {
        pushResponse(401, ['error' => 'Se requiere una sesión de avisos válida.']);
    }

    return hash('sha256', strtolower($matches[1]));
}

function pushReadJson(): array
{
    $contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($contentLength > 262144) {
        pushResponse(413, ['error' => 'La solicitud supera el tamaño permitido.']);
    }

    $contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
    if (!str_starts_with($contentType, 'application/json')) {
        pushResponse(415, ['error' => 'Envía los datos en formato JSON.']);
    }

    $raw = file_get_contents('php://input', false, null, 0, 262145);
    if ($raw === false || strlen($raw) > 262144) {
        pushResponse(413, ['error' => 'La solicitud supera el tamaño permitido.']);
    }

    try {
        $data = json_decode($raw, true, 16, JSON_THROW_ON_ERROR);
    } catch (Throwable) {
        pushResponse(400, ['error' => 'El JSON de la solicitud no es válido.']);
    }

    if (!is_array($data)) {
        pushResponse(400, ['error' => 'El cuerpo de la solicitud debe ser un objeto JSON.']);
    }

    return $data;
}

function isValidPushEndpoint(string $endpoint): bool
{
    if (strlen($endpoint) > 2048 || filter_var($endpoint, FILTER_VALIDATE_URL) === false) {
        return false;
    }

    $parts = parse_url($endpoint);
    if (!is_array($parts)
        || strtolower((string)($parts['scheme'] ?? '')) !== 'https'
        || isset($parts['user'])
        || isset($parts['pass'])
        || (isset($parts['port']) && $parts['port'] !== 443)) {
        return false;
    }

    $host = strtolower((string)($parts['host'] ?? ''));
    return in_array($host, [
        'fcm.googleapis.com',
        'updates.push.services.mozilla.com',
        'web.push.apple.com',
    ], true) || preg_match('/^wns[0-9]+(?:-[a-z0-9-]+)?\.notify\.windows\.com$/', $host) === 1;
}

function pushUtcDateTime(mixed $value): string
{
    if (!is_string($value)
        || !preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/', $value)) {
        throw new RuntimeException('La fecha de entrega debe incluir su zona horaria.');
    }

    try {
        return (new DateTimeImmutable($value))
            ->setTimezone(new DateTimeZone('UTC'))
            ->format('Y-m-d H:i:s.v');
    } catch (Throwable) {
        throw new RuntimeException('La fecha de entrega no es válida.');
    }
}

function isValidTaskUuid(mixed $value): bool
{
    return is_string($value)
        && preg_match('/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i', $value) === 1;
}
