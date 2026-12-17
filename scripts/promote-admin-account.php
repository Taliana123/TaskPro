<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/api/push-common.php';

fwrite(STDOUT, "Document number of the existing account: ");
$document = trim((string)fgets(STDIN));
if (!preg_match('/^[0-9]{5,15}$/', $document)) {
    fwrite(STDERR, "Enter a valid document number through standard input.\n");
    exit(2);
}

try {
    $db = pushDatabase(loadPushConfig());
    $db->beginTransaction();
    $lookup = $db->prepare(
        'SELECT account_role FROM taskpro_accounts WHERE document_number = ? LIMIT 1 FOR UPDATE'
    );
    $lookup->execute([$document]);
    $role = $lookup->fetchColumn();
    if (!is_string($role)) {
        $db->rollBack();
        fwrite(STDERR, "No existing account matched; no account was created or changed.\n");
        exit(3);
    }

    if ($role !== 'admin') {
        $db->prepare(
            "UPDATE taskpro_accounts SET account_role = 'admin' WHERE document_number = ?"
        )->execute([$document]);
    }
    $db->commit();
    fwrite(STDOUT, "Existing account has administrator access. No password or registration date was changed.\n");
} catch (RuntimeException $error) {
    fwrite(STDERR, "Could not load the private database configuration.\n");
    exit(1);
} catch (PDOException $error) {
    if (isset($db) && $db instanceof PDO && $db->inTransaction()) {
        $db->rollBack();
    }
    fwrite(STDERR, "Could not update the existing account role. Check the private database configuration.\n");
    exit(1);
}
