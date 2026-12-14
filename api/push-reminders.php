<?php
declare(strict_types=1);

require_once __DIR__ . '/push-common.php';

$config = pushApiStart(['PUT']);
$tokenHash = pushDeviceTokenHash();

try {
    $data = pushReadJson();
    $reminders = $data['reminders'] ?? null;
    if (!is_array($reminders) || count($reminders) > 500) {
        pushResponse(422, ['error' => 'La lista de recordatorios no es válida o supera 500 tareas.']);
    }

    $normalized = [];
    foreach ($reminders as $reminder) {
        if (!is_array($reminder)
            || !isValidTaskUuid($reminder['taskId'] ?? null)
            || !is_bool($reminder['completed'] ?? null)
            || !is_bool($reminder['reminder24'] ?? null)
            || !is_bool($reminder['reminder1'] ?? null)) {
            pushResponse(422, ['error' => 'Cada recordatorio debe incluir identificador, estado y opciones válidas.']);
        }

        $taskId = strtolower($reminder['taskId']);
        if (isset($normalized[$taskId])) {
            pushResponse(422, ['error' => 'La lista contiene tareas repetidas.']);
        }
        $normalized[$taskId] = [
            'due_at' => pushUtcDateTime($reminder['dueAt'] ?? null),
            'completed' => $reminder['completed'],
            'reminder24' => $reminder['reminder24'],
            'reminder1' => $reminder['reminder1'],
        ];
    }

    $database = pushDatabase($config);
    $deviceExists = $database->prepare('SELECT 1 FROM push_devices WHERE device_token_hash = ?');
    $deviceExists->execute([$tokenHash]);
    if (!$deviceExists->fetchColumn()) {
        pushResponse(409, ['error' => 'Activa primero los avisos push en este dispositivo.']);
    }

    $database->beginTransaction();
    $find = $database->prepare(
        'SELECT due_at, is_completed, reminder_24_enabled, reminder_1_enabled
         FROM push_reminders WHERE device_token_hash = ? AND task_id = ?'
    );
    $insert = $database->prepare(
        'INSERT INTO push_reminders (device_token_hash, task_id, due_at, is_completed, reminder_24_enabled, reminder_1_enabled)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $update = $database->prepare(
        'UPDATE push_reminders
         SET due_at = ?, is_completed = ?, reminder_24_enabled = ?, reminder_1_enabled = ?,
             sent_24_at = CASE WHEN ? = 1 THEN NULL ELSE sent_24_at END,
             sent_1_at = CASE WHEN ? = 1 THEN NULL ELSE sent_1_at END
         WHERE device_token_hash = ? AND task_id = ?'
    );

    foreach ($normalized as $taskId => $reminder) {
        $find->execute([$tokenHash, $taskId]);
        $existing = $find->fetch();
        $completed = (int)$reminder['completed'];
        $enabled24 = (int)$reminder['reminder24'];
        $enabled1 = (int)$reminder['reminder1'];

        if ($existing === false) {
            $insert->execute([$tokenHash, $taskId, $reminder['due_at'], $completed, $enabled24, $enabled1]);
            continue;
        }

        $dueChanged = $existing['due_at'] !== $reminder['due_at'];
        $completedChanged = (int)$existing['is_completed'] !== $completed;
        $changed24 = $dueChanged || $completedChanged || (int)$existing['reminder_24_enabled'] !== $enabled24;
        $changed1 = $dueChanged || $completedChanged || (int)$existing['reminder_1_enabled'] !== $enabled1;
        if ($changed24 || $changed1) {
            $update->execute([
                $reminder['due_at'],
                $completed,
                $enabled24,
                $enabled1,
                (int)$changed24,
                (int)$changed1,
                $tokenHash,
                $taskId,
            ]);
        }
    }

    if ($normalized === []) {
        $deleteStale = $database->prepare('DELETE FROM push_reminders WHERE device_token_hash = ?');
        $deleteStale->execute([$tokenHash]);
    } else {
        $placeholders = implode(',', array_fill(0, count($normalized), '?'));
        $deleteStale = $database->prepare(
            "DELETE FROM push_reminders WHERE device_token_hash = ? AND task_id NOT IN ($placeholders)"
        );
        $deleteStale->execute([$tokenHash, ...array_keys($normalized)]);
    }

    $touchDevice = $database->prepare('UPDATE push_devices SET last_seen_at = UTC_TIMESTAMP(3) WHERE device_token_hash = ?');
    $touchDevice->execute([$tokenHash]);
    $database->commit();
    pushResponse(200, ['ok' => true, 'synced' => count($normalized)]);
} catch (Throwable $error) {
    if (isset($database) && $database->inTransaction()) {
        $database->rollBack();
    }
    error_log('TaskPro push reminder sync error: ' . $error->getMessage());
    pushResponse(500, ['error' => 'No se pudieron sincronizar los avisos de este dispositivo.']);
}
