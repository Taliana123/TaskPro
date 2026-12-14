<?php
declare(strict_types=1);

require_once __DIR__ . '/push-common.php';

$config = pushApiStart(['GET']);
pushResponse(200, ['publicKey' => $config['vapid_public_key']]);
