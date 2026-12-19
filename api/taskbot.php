<?php
declare(strict_types=1);

require_once __DIR__ . '/push-common.php';
require_once __DIR__ . '/auth-session.php';

$config = pushApiStart(['POST']);
try {
    $db = pushDatabase($config);
} catch (PDOException) {
    error_log('TaskPro Taskbot database connection failed.');
    pushResponse(503, ['error' => 'No se pudo conectar con el servicio de Taskbot.']);
}

$document = taskproAuthRequireDocument($db);
$data = pushReadJson();
$mode = $data['mode'] ?? 'academic';
$messages = $data['messages'] ?? null;
if (!is_string($mode) || !in_array($mode, ['academic', 'taskpro'], true)) {
    pushResponse(400, ['error' => 'El modo de ayuda no es válido.']);
}
if (!is_array($messages) || count($messages) < 1 || count($messages) > 8) {
    pushResponse(400, ['error' => 'Envía de uno a ocho mensajes de conversación.']);
}

$accountStatement = $db->prepare(
    'SELECT first_name, last_name, email, phone
     FROM taskpro_accounts WHERE document_number = ? LIMIT 1'
);
$accountStatement->execute([$document]);
$account = $accountStatement->fetch() ?: [];

function taskproTaskbotApiKey(): string
{
    $apiKey = getenv('GROQ_API_KEY');
    if ($apiKey === false || trim($apiKey) === '') {
        $configPath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'taskpro-groq-config.php';
        if (!is_file($configPath)) {
            return '';
        }

        $config = require $configPath;
        if (!is_array($config) || !is_string($config['groq_api_key'] ?? null)) {
            error_log('TaskPro Taskbot private Groq configuration is invalid.');
            return '';
        }
        $apiKey = $config['groq_api_key'];
    }

    $apiKey = trim($apiKey);
    if (preg_match('/^[A-Za-z0-9_-]{20,256}$/D', $apiKey) !== 1) {
        error_log('TaskPro Taskbot Groq API key has an invalid format.');
        return '';
    }

    return $apiKey;
}

function taskproTaskbotAnonymize(string $text, string $document, array $account): string
{
    $text = preg_replace('/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i', '[correo omitido]', $text) ?? $text;
    $text = preg_replace(
        '/\b((?:(?:documento|c[eé]dula|identificaci[oó]n)(?:\s+(?:CC|TI))?|CC|TI|ID)\s*(?:(?:n[uú]mero|nro\.?|#|:|es)\s*)?)\d[\d .-]{3,14}\b/iu',
        '$1[número omitido]',
        $text
    ) ?? $text;
    $text = preg_replace('/(?<!\w)(?:\+?57[\s.-]?)?3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}(?!\w)/u', '[teléfono omitido]', $text) ?? $text;
    $text = preg_replace('/(?<!\w)\+?\d[\d\s().-]{4,}\d(?!\w)/u', '[número omitido]', $text) ?? $text;
    $text = preg_replace(
        '/\b((?:mi hijo|mi hija|el estudiante|la estudiante|el docente|la docente|estudiante|docente|profesor(?:a)?)\s+)([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){0,2})\b/u',
        '$1[persona omitida]',
        $text
    ) ?? $text;

    $fullName = trim((string)($account['first_name'] ?? '') . ' ' . (string)($account['last_name'] ?? ''));
    foreach ([$document, (string)($account['email'] ?? ''), (string)($account['phone'] ?? ''), $fullName] as $privateValue) {
        if (strlen($privateValue) >= 5) {
            $text = str_ireplace($privateValue, '[dato omitido]', $text);
        }
    }

    return mb_substr(trim($text), 0, 1200, 'UTF-8');
}

$history = [];
foreach ($messages as $message) {
    if (!is_array($message)
        || !isset($message['role'], $message['content'])
        || !is_string($message['role'])
        || !in_array($message['role'], ['user', 'assistant'], true)
        || !is_string($message['content'])
        || mb_strlen($message['content'], 'UTF-8') > 1200) {
        pushResponse(400, ['error' => 'Uno de los mensajes de la conversación no es válido.']);
    }

    $content = taskproTaskbotAnonymize(trim($message['content']), $document, $account);
    if ($content !== '') {
        $history[] = ['role' => $message['role'], 'content' => $content];
    }
}

if ($history === [] || $history[array_key_last($history)]['role'] !== 'user') {
    pushResponse(400, ['error' => 'La conversación debe terminar con una pregunta.']);
}

$apiKey = taskproTaskbotApiKey();
if ($apiKey === '') {
    error_log('TaskPro Taskbot Groq API key is not configured.');
    pushResponse(503, ['error' => 'La IA online de Taskbot no está configurada en el servidor.']);
}
$model = getenv('GROQ_MODEL') ?: 'openai/gpt-oss-120b';
if (strlen($model) > 120 || preg_match('/^[A-Za-z0-9._\/-]+$/', $model) !== 1) {
    error_log('TaskPro Taskbot Groq model configuration is invalid.');
    pushResponse(503, ['error' => 'La configuración del modelo de Taskbot no es válida.']);
}

$system = "Eres Taskbot, un asistente académico que también puede responder preguntas generales. "
    . "Contesta directamente la pregunta más reciente y en el idioma del usuario, con claridad, brevedad y tono amable. "
    . "No cambies una pregunta de cultura general por una explicación de TaskPro. Explica los cálculos con frases naturales; "
    . "evita Markdown, tablas y encabezados. No inventes datos, citas, fuentes ni funciones; reconoce la incertidumbre y pide "
    . "el contexto necesario. No afirmes que consultaste internet ni que viste archivos o imágenes que no se hayan enviado. "
    . "No tienes acceso a cuentas ni expedientes; no solicites nombres, documentos, teléfonos, contraseñas ni códigos. "
    . "TaskPro oculta algunos datos personales antes de enviar el contexto, pero esa protección no es infalible.\n\n"
    . "Guía fiable de TaskPro:\n"
    . "- Es una PWA local-first. Las tareas, notas, materias, instructores, calificaciones, prácticas y sesiones se guardan "
    . "primero en este navegador y se sincronizan con la misma cuenta cuando hay conexión. Los adjuntos, archivos de Biblioteca "
    . "y música permanecen locales.\n"
    . "- En Materias se crean asignaturas y se asignan instructores. Cada materia permite crear apuntes asociados, y las tareas "
    . "se agrupan y filtran por materia.\n"
    . "- Las tareas guardan prioridad, vencimiento, estimación, adjuntos y opciones de aviso. Al guardarlas aparecen en el "
    . "calendario. Completarlas no exige nota ni aprobación: desde Notas y reportes se puede registrar después una calificación. "
    . "El resultado de aprobación es opcional; los promedios usan las notas numéricas registradas.\n"
    . "- Plan del día organiza clases, estudio, tareas, exámenes y descanso en bloques por fecha; valida que no se solapen y "
    . "resume tiempo planeado y tiempo real. El plan automático añade tareas pendientes de prioridad alta que vencen en el día "
    . "seleccionado y evita duplicarlas.\n"
    . "- La Guía de uso describe las funciones de la app. Taskbot puede explicar sus pasos y consultar calificaciones y materias "
    . "guardadas localmente; no inventes datos que no estén en esos registros.\n"
    . "- Biblioteca y adjuntos admiten hasta 8 MB por archivo, la música hasta 25 MB y la foto de perfil hasta 10 MB. Los archivos "
    . "se sincronizan con la cuenta autenticada hasta un total de 500 MB.\n"
    . "- Hay calendario mensual y resumen semanal, búsqueda, papelera, perfil, preferencias de idioma, tema y tamaño de letra, "
    . "calculadora de notas, promedios por periodo y exportación CSV, Word e impresión PDF.\n"
    . "- Pomodoro permite configurar de 1 a 1440 minutos, pausas de 5 minutos y pausa larga de 15 minutos cada cuatro ciclos; "
    . "conserva el historial de bloques completados.\n"
    . "- Taskbot dispone de herramientas sin conexión para operaciones aritméticas, resúmenes extractivos, preguntas y tarjetas "
    . "basadas en texto pegado y organización de tareas. Las preguntas abiertas usan Groq cuando la persona da permiso.\n"
    . "- El reconocimiento de voz depende del navegador y puede requerir internet. Los avisos push requieren configuración del "
    . "servidor, permiso y conexión; se sincronizan identificadores, fechas y opciones de aviso, no títulos ni contenidos.\n"
    . "- La recuperación de contraseña envía un código al Gmail verificado si el servidor tiene el servicio de correo configurado. "
    . "No afirmes que los datos de estudio se sincronizan entre equipos ni que TaskPro analiza fotografías.\n\n"
    . ($mode === 'taskpro'
        ? 'En modo TaskPro, céntrate en explicar cómo se usa la aplicación basándote únicamente en esta guía. Si una función no aparece aquí, dilo con claridad.'
        : 'En modo General, responde también temas que no sean de TaskPro. Si una pregunta se refiere a TaskPro, usa la guía anterior y no supongas capacidades adicionales.');

$requestBody = [
    'model' => $model,
    'messages' => [
        ['role' => 'system', 'content' => $system],
        ...$history,
    ],
    'temperature' => 0.2,
    'max_tokens' => 500,
];

$encodedBody = json_encode($requestBody, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$curl = curl_init('https://api.groq.com/openai/v1/chat/completions');
if ($curl === false) {
    error_log('TaskPro Taskbot could not initialize cURL.');
    pushResponse(503, ['error' => 'No se pudo iniciar la conexión con la IA online.']);
}

curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 8,
    CURLOPT_TIMEOUT => 22,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_HTTPHEADER => [
        'Accept: application/json',
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey,
        'User-Agent: TaskPro/1.0',
    ],
    CURLOPT_POSTFIELDS => $encodedBody,
]);

$responseBody = curl_exec($curl);
$curlError = curl_errno($curl);
$status = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);

if ($responseBody === false) {
    error_log('TaskPro Taskbot Groq request failed with cURL error ' . $curlError . '.');
    pushResponse(503, ['error' => 'No se pudo conectar con la IA online.']);
}
if ($status === 429) {
    pushResponse(503, ['error' => 'Groq limitó temporalmente las consultas. Inténtalo más tarde; las herramientas locales siguen disponibles.']);
}
if ($status === 401 || $status === 403) {
    error_log('TaskPro Taskbot Groq rejected the configured API key.');
    pushResponse(503, ['error' => 'La configuración de la IA online no está autorizada.']);
}
if ($status < 200 || $status >= 300) {
    error_log('TaskPro Taskbot Groq returned HTTP ' . $status . '.');
    pushResponse(503, ['error' => 'La IA online no está disponible en este momento.']);
}

try {
    $result = json_decode($responseBody, true, 32, JSON_THROW_ON_ERROR);
} catch (JsonException) {
    error_log('TaskPro Taskbot received invalid JSON from Groq.');
    pushResponse(503, ['error' => 'La IA online devolvió una respuesta no válida.']);
}
$answer = $result['choices'][0]['message']['content'] ?? null;
if (!is_string($answer) || trim($answer) === '') {
    error_log('TaskPro Taskbot received an empty Groq response.');
    pushResponse(503, ['error' => 'La IA online no devolvió una respuesta utilizable.']);
}

pushResponse(200, ['answer' => mb_substr(trim($answer), 0, 4000, 'UTF-8')]);
