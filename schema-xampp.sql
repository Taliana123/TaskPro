-- TaskPro schema for MySQL/MariaDB in XAMPP.
-- Import this file in phpMyAdmin or run it with the mysql client.
-- Dates are stored as UTC DATETIME values by the future backend.
-- Passwords must be stored as PBKDF2 hashes and salts, never as plain text.

CREATE DATABASE IF NOT EXISTS `taskpro`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `taskpro`;

CREATE TABLE IF NOT EXISTS `users` (
  `document_number` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `document_type` ENUM('CC', 'TI') NOT NULL,
  `first_name` VARCHAR(60) NOT NULL,
  `last_name` VARCHAR(80) NOT NULL,
  `email` VARCHAR(254) NOT NULL,
  `phone` VARCHAR(15) NOT NULL,
  `age_group` ENUM('adult', 'minor') NOT NULL,
  `password_salt` CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `password_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `email_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `preferred_language` ENUM('es', 'en') NOT NULL DEFAULT 'es',
  `theme` ENUM('light', 'dark') NOT NULL DEFAULT 'light',
  `large_text` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`document_number`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tasks` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_document` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `title` VARCHAR(120) NOT NULL,
  `subject` VARCHAR(60) NOT NULL DEFAULT '',
  `priority` ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  `due_at` DATETIME(3) NOT NULL,
  `estimate_minutes` SMALLINT UNSIGNED NOT NULL DEFAULT 60,
  `progress` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `description` VARCHAR(1200) NOT NULL DEFAULT '',
  `result` ENUM('approved', 'not-approved') DEFAULT NULL,
  `grade` DECIMAL(5,2) DEFAULT NULL,
  `study_period` CHAR(7) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `task_status` ENUM('pending', 'completed') NOT NULL DEFAULT 'pending',
  `reminder_24_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `reminder_1_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `reminded_24` TINYINT(1) NOT NULL DEFAULT 0,
  `reminded_1` TINYINT(1) NOT NULL DEFAULT 0,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  `completed_at` DATETIME(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tasks_id_user` (`id`, `user_document`),
  KEY `idx_tasks_user_due` (`user_document`, `task_status`, `due_at`),
  KEY `idx_tasks_user_period` (`user_document`, `study_period`, `task_status`),
  CONSTRAINT `chk_tasks_progress`
    CHECK (`progress` IN (0, 25, 50, 75, 100)),
  CONSTRAINT `chk_tasks_estimate`
    CHECK (`estimate_minutes` BETWEEN 5 AND 1440),
  CONSTRAINT `chk_tasks_grade`
    CHECK (`grade` IS NULL OR `grade` BETWEEN 0 AND 100),
  CONSTRAINT `fk_tasks_user`
    FOREIGN KEY (`user_document`) REFERENCES `users` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notes` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_document` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `title` VARCHAR(120) NOT NULL,
  `subject` VARCHAR(60) NOT NULL DEFAULT '',
  `body` MEDIUMTEXT NOT NULL,
  `is_important` TINYINT(1) NOT NULL DEFAULT 0,
  `remind_at` DATETIME(3) DEFAULT NULL,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_notes_user_updated` (`user_document`, `updated_at`),
  KEY `idx_notes_user_reminder` (`user_document`, `remind_at`),
  CONSTRAINT `fk_notes_user`
    FOREIGN KEY (`user_document`) REFERENCES `users` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `study_sessions` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_document` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `subject` VARCHAR(60) NOT NULL DEFAULT '',
  `minutes` SMALLINT UNSIGNED NOT NULL,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_study_sessions_user_date` (`user_document`, `created_at`),
  CONSTRAINT `fk_study_sessions_user`
    FOREIGN KEY (`user_document`) REFERENCES `users` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `task_attachments` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `task_id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_document` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(127) NOT NULL,
  `size_bytes` INT UNSIGNED NOT NULL,
  `content` MEDIUMBLOB NOT NULL,
  `uploaded_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_task_attachments_owner` (`user_document`, `task_id`),
  CONSTRAINT `chk_task_attachments_size`
    CHECK (`size_bytes` <= 8388608),
  CONSTRAINT `fk_task_attachments_task_owner`
    FOREIGN KEY (`task_id`, `user_document`)
    REFERENCES `tasks` (`id`, `user_document`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `library_files` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_document` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `subject` VARCHAR(60) NOT NULL DEFAULT '',
  `mime_type` VARCHAR(127) NOT NULL,
  `size_bytes` INT UNSIGNED NOT NULL,
  `content` MEDIUMBLOB NOT NULL,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `uploaded_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_library_files_user_date` (`user_document`, `uploaded_at`),
  CONSTRAINT `chk_library_files_size`
    CHECK (`size_bytes` <= 8388608),
  CONSTRAINT `fk_library_files_user`
    FOREIGN KEY (`user_document`) REFERENCES `users` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional background-push metadata. These tables intentionally use a
-- random per-installation token hash instead of a document number or email.
-- Do not put task titles, subjects, descriptions, notes, or file contents here.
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
