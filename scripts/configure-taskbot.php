<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

try {
    $apiKey = trim((string)getenv('GROQ_API_KEY'));
    if (preg_match('/^[A-Za-z0-9_-]{20,256}$/D', $apiKey) !== 1) {
        throw new RuntimeException('Set a valid Groq API key in GROQ_API_KEY; the key was not saved.');
    }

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
