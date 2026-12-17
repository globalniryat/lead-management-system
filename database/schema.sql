-- Lead Management System: schema and reference data (MySQL 8 / MariaDB).
-- Generated from the migrations. Either import this file or run `php spark migrate`, not both.

CREATE DATABASE IF NOT EXISTS `lead_management` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `lead_management`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','user') NOT NULL DEFAULT 'user',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lead_statuses` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lead_statuses_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `leads` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `country_code` varchar(5) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `status_id` int(10) unsigned NOT NULL,
  `created_by` int(10) unsigned NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_leads_phone` (`country_code`,`phone`),
  KEY `idx_leads_created_by` (`created_by`),
  KEY `idx_leads_status_id` (`status_id`),
  KEY `idx_leads_updated_at` (`updated_at`),
  CONSTRAINT `fk_leads_status` FOREIGN KEY (`status_id`) REFERENCES `lead_statuses` (`id`),
  CONSTRAINT `fk_leads_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lead_updates` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `lead_id` int(10) unsigned NOT NULL,
  `status_id` int(10) unsigned NOT NULL,
  `message` text NOT NULL,
  `next_interaction_date` date DEFAULT NULL,
  `created_by` int(10) unsigned NOT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_lead_updates_status` (`status_id`),
  KEY `fk_lead_updates_user` (`created_by`),
  KEY `idx_lead_updates_lead_id` (`lead_id`),
  KEY `idx_lead_updates_next_date` (`next_interaction_date`),
  CONSTRAINT `fk_lead_updates_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lead_updates_status` FOREIGN KEY (`status_id`) REFERENCES `lead_statuses` (`id`),
  CONSTRAINT `fk_lead_updates_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (1,'New',1,1,'2026-12-17 13:21:02','2026-12-17 13:21:02');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (2,'Contacted',2,1,'2026-12-17 13:21:02','2026-12-17 13:21:02');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (3,'Interested',3,1,'2026-12-17 13:21:02','2026-12-17 13:21:02');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (4,'Follow-up',4,1,'2026-12-17 13:21:02','2026-12-17 13:21:02');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (5,'Converted',5,1,'2026-12-17 13:21:02','2026-12-17 13:21:02');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (6,'Not Interested',6,1,'2026-12-17 13:21:02','2026-12-17 13:21:02');
