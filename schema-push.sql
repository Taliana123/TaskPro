CREATE TABLE IF NOT EXISTS `push_devices` (
  `device_token_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `endpoint_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `endpoint` VARCHAR(2048) NOT NULL,
  `p256dh_key` VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `auth_key` VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `expiration_at` DATETIME(3) DEFAULT NULL,
  `last_seen_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`device_token_hash`),
  UNIQUE KEY `uq_push_devices_endpoint_hash` (`endpoint_hash`),
  KEY `idx_push_devices_last_seen` (`last_seen_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `push_reminders` (
  `device_token_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `task_id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `due_at` DATETIME(3) NOT NULL,
  `is_completed` TINYINT(1) NOT NULL DEFAULT 0,
  `reminder_24_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `reminder_1_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `sent_24_at` DATETIME(3) DEFAULT NULL,
  `sent_1_at` DATETIME(3) DEFAULT NULL,
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`device_token_hash`, `task_id`),
  KEY `idx_push_reminders_24` (`is_completed`, `reminder_24_enabled`, `sent_24_at`, `due_at`),
  KEY `idx_push_reminders_1` (`is_completed`, `reminder_1_enabled`, `sent_1_at`, `due_at`),
  CONSTRAINT `fk_push_reminders_device`
    FOREIGN KEY (`device_token_hash`) REFERENCES `push_devices` (`device_token_hash`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
