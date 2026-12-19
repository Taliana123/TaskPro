<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

function verifyGroqApiKey(string $apiKey): void
{
    if (!function_exists('curl_init')) {
        throw new RuntimeException('The PHP cURL extension is required to verify the Groq API key.');
    }

    $curl = curl_init('https://api.groq.com/openai/v1/models');
    if ($curl === false) {
        throw new RuntimeException('Could not initialize the Groq API key check.');
    }

    if (!curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER => [
            'Accept: application/json',
            'Authorization: Bearer ' . $apiKey,
            'User-Agent: TaskPro/1.0',
        ],
    ])) {
        $curl = null;
        throw new RuntimeException('Could not configure the Groq API key check.');
    }

    $response = curl_exec($curl);
    $curlError = curl_errno($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    $curl = null;

    if ($response === false) {
        throw new RuntimeException('Could not contact Groq to verify the API key (cURL error ' . $curlError . ').');
    }
    if ($status === 401 || $status === 403) {
        throw new RuntimeException('Groq rejected the API key. The private configuration was not changed.');
    }
    if ($status < 200 || $status >= 300) {
        throw new RuntimeException('Groq could not verify the API key (HTTP ' . $status . '). The private configuration was not changed.');
    }

    try {
        $result = json_decode($response, true, 16, JSON_THROW_ON_ERROR);
    } catch (JsonException $error) {
        throw new RuntimeException('Groq returned an invalid response while verifying the API key.', 0, $error);
    }
    if (!is_array($result) || !is_array($result['data'] ?? null)) {
        throw new RuntimeException('Groq returned an unexpected response while verifying the API key.');
    }
}

try {
    $apiKey = trim((string)getenv('GROQ_API_KEY'));
    if (preg_match('/^[A-Za-z0-9_-]{20,256}$/D', $apiKey) !== 1) {
        throw new RuntimeException('Set a valid Groq API key in GROQ_API_KEY; the key was not saved.');
    }

    verifyGroqApiKey($apiKey);

    $configPath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-groq-config.php';
    $directory = dirname($configPath);
    if (!is_dir($directory) || !is_writable($directory)) {
        throw new RuntimeException('The private TaskPro configuration directory is not writable.');
    }

    $temporaryPath = tempnam($directory, 'taskpro-groq-');
    if ($temporaryPath === false) {
        throw new RuntimeException('Could not create a private TaskPro configuration file.');
    }

    $contents = "<?php\nreturn " . var_export(['groq_api_key' => $apiKey], true) . ";\n";
    if (file_put_contents($temporaryPath, $contents, LOCK_EX) !== strlen($contents)
        || !chmod($temporaryPath, 0600)
        || !rename($temporaryPath, $configPath)) {
        if (is_file($temporaryPath)) {
            unlink($temporaryPath);
        }
        throw new RuntimeException('Could not save the private Groq configuration.');
    }

    fwrite(STDOUT, "Taskbot Groq key saved privately outside the public directory.\n");
} catch (RuntimeException $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
