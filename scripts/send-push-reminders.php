<?php
declare(strict_types=1);

use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/api/push-common.php';
require pushAutoloadPath();

$lockPath = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'taskpro-push-' . substr(hash('sha256', __DIR__), 0, 16) . '.lock';
$lock = fopen($lockPath, 'c');
if ($lock === false || !flock($lock, LOCK_EX | LOCK_NB)) {
    if (is_resource($lock)) {
        fclose($lock);
    }
    exit(0);
}

try {
    $config = loadPushConfig();
    $database = pushDatabase($config);
    $webPush = new WebPush([
        'VAPID' => [
            'subject' => $config['vapid_subject'],
            'publicKey' => $config['vapid_public_key'],
            'privateKey' => $config['vapid_private_key'],
        ],
    ], [
        'TTL' => 86400,
        'urgency' => 'normal',
        'batchSize' => 50,
    ]);
    $webPush->setReuseVAPIDHeaders(true);

    $pending = $database->query(
        "SELECT r.device_token_hash, r.task_id, r.due_at, d.endpoint, d.p256dh_key, d.auth_key, 24 AS hours
         FROM push_reminders r
         JOIN push_devices d ON d.device_token_hash = r.device_token_hash
         WHERE r.is_completed = 0 AND r.reminder_24_enabled = 1 AND r.sent_24_at IS NULL
           AND r.due_at > DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 23 HOUR)
           AND r.due_at <= DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 24 HOUR)
         UNION ALL
         SELECT r.device_token_hash, r.task_id, r.due_at, d.endpoint, d.p256dh_key, d.auth_key, 1 AS hours
         FROM push_reminders r
         JOIN push_devices d ON d.device_token_hash = r.device_token_hash
         WHERE r.is_completed = 0 AND r.reminder_1_enabled = 1 AND r.sent_1_at IS NULL
           AND r.due_at > UTC_TIMESTAMP(3)
           AND r.due_at <= DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 1 HOUR)"
    )->fetchAll();

    foreach ($pending as $item) {
        $hours = (int)$item['hours'];
        $sentColumn = $hours === 24 ? 'sent_24_at' : 'sent_1_at';
        $enabledColumn = $hours === 24 ? 'reminder_24_enabled' : 'reminder_1_enabled';
        $claim = $database->prepare(
            "UPDATE push_reminders SET $sentColumn = UTC_TIMESTAMP(3)
             WHERE device_token_hash = ? AND task_id = ? AND due_at = ? AND is_completed = 0
               AND $enabledColumn = 1 AND $sentColumn IS NULL"
        );
        $claim->execute([$item['device_token_hash'], $item['task_id'], $item['due_at']]);
        if ($claim->rowCount() !== 1) {
            continue;
        }

        try {
            if (!isValidPushEndpoint($item['endpoint'])) {
                throw new RuntimeException('Stored push endpoint is invalid.');
            }
            $subscription = Subscription::create([
                'endpoint' => $item['endpoint'],
                'keys' => ['p256dh' => $item['p256dh_key'], 'auth' => $item['auth_key']],
            ]);
            $payload = json_encode([
                'type' => 'task-reminder',
                'taskId' => $item['task_id'],
                'hours' => $hours,
            ], JSON_THROW_ON_ERROR);
            $topic = substr(hash('sha256', $item['device_token_hash'] . $item['task_id'] . $hours), 0, 32);
            $report = $webPush->sendOneNotification($subscription, $payload, ['topic' => $topic]);

            if ($report->isSuccess()) {
                continue;
            }
            if ($report->isSubscriptionExpired()) {
                $removeDevice = $database->prepare('DELETE FROM push_devices WHERE device_token_hash = ?');
                $removeDevice->execute([$item['device_token_hash']]);
            } else {
                $retry = $database->prepare(
                    "UPDATE push_reminders SET $sentColumn = NULL
                     WHERE device_token_hash = ? AND task_id = ? AND due_at = ?"
                );
                $retry->execute([$item['device_token_hash'], $item['task_id'], $item['due_at']]);
            }
            error_log('TaskPro push delivery failed: ' . $report->getReason());
        } catch (Throwable $error) {
            $retry = $database->prepare(
                "UPDATE push_reminders SET $sentColumn = NULL
                 WHERE device_token_hash = ? AND task_id = ? AND due_at = ?"
            );
            $retry->execute([$item['device_token_hash'], $item['task_id'], $item['due_at']]);
            error_log('TaskPro push delivery error: ' . $error->getMessage());
        }
    }
} catch (Throwable $error) {
    error_log('TaskPro push scheduler error: ' . $error->getMessage());
    exit(1);
} finally {
    flock($lock, LOCK_UN);
    fclose($lock);
}
