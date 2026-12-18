CREATE TABLE IF NOT EXISTS `taskpro_accounts` (
  `document_number` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `document_type` ENUM('CC', 'TI') NOT NULL,
  `first_name` VARCHAR(60) NOT NULL,
  `last_name` VARCHAR(80) NOT NULL,
  `email` VARCHAR(254) NOT NULL,
  `phone` VARCHAR(15) NOT NULL,
  `age_group` ENUM('adult', 'minor') NOT NULL,
  `account_role` ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  `password_salt` CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `password_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `email_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `preferred_language` ENUM('es', 'en') NOT NULL DEFAULT 'es',
  `theme` ENUM('light', 'dark') NOT NULL DEFAULT 'light',
  `large_text` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`document_number`),
  UNIQUE KEY `uq_taskpro_accounts_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taskpro_auth_codes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `document_number` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `purpose` ENUM('verify', 'reset') NOT NULL,
  `code_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `expires_at` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `used_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_taskpro_auth_code_latest` (`document_number`, `purpose`, `used_at`, `created_at`),
  KEY `idx_taskpro_auth_code_expiry` (`expires_at`),
  CONSTRAINT `fk_taskpro_auth_codes_account`
    FOREIGN KEY (`document_number`) REFERENCES `taskpro_accounts` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taskpro_auth_login_attempts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `bucket_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_taskpro_auth_login_bucket` (`bucket_hash`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taskpro_auth_sessions` (
  `token_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `document_number` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_used_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` DATETIME NOT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `idx_taskpro_auth_sessions_account` (`document_number`, `expires_at`),
  CONSTRAINT `fk_taskpro_auth_sessions_account`
    FOREIGN KEY (`document_number`) REFERENCES `taskpro_accounts` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taskpro_auth_admin_sessions` (
  `token_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `document_number` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_used_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `idx_taskpro_auth_admin_sessions_account` (`document_number`),
  KEY `idx_taskpro_auth_admin_sessions_expiry` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taskpro_user_records` (
  `document_number` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `record_id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `record_type` VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `revision` INT UNSIGNED NOT NULL DEFAULT 1,
  `record_json` MEDIUMTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`document_number`, `record_id`),
  KEY `idx_taskpro_user_records_type` (`document_number`, `record_type`),
  CONSTRAINT `fk_taskpro_user_records_account`
    FOREIGN KEY (`document_number`) REFERENCES `taskpro_accounts` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taskpro_user_assets` (
  `document_number` VARCHAR(15) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `asset_id` VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `asset_type` VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `revision` INT UNSIGNED NOT NULL DEFAULT 1,
  `metadata_json` MEDIUMTEXT NOT NULL,
  `client_updated_at` VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `asset_size` INT UNSIGNED NOT NULL DEFAULT 0,
  `asset_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `asset_data` LONGBLOB DEFAULT NULL,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `is_purged` TINYINT(1) NOT NULL DEFAULT 0,
  `pending_upload_token` CHAR(32) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `pending_size` INT UNSIGNED NOT NULL DEFAULT 0,
  `pending_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `pending_metadata_json` MEDIUMTEXT DEFAULT NULL,
  `pending_client_updated_at` VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `pending_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `pending_offset` INT UNSIGNED NOT NULL DEFAULT 0,
  `pending_data` LONGBLOB DEFAULT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`document_number`, `asset_id`),
  KEY `idx_taskpro_user_assets_type` (`document_number`, `asset_type`),
  CONSTRAINT `fk_taskpro_user_assets_account`
    FOREIGN KEY (`document_number`) REFERENCES `taskpro_accounts` (`document_number`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
