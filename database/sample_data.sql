-- Lead Management System: demo data.
-- Follow-up dates are relative to the day this file is imported (CURDATE()), so the dashboard always has upcoming items.
-- Import schema.sql first. Demo logins are listed in the project README.

CREATE DATABASE IF NOT EXISTS `lead_management` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `lead_management`;

SET FOREIGN_KEY_CHECKS = 0;

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES (1,'Admin','admin@example.com','$2y$12$4iUld4kddvm8XFOg/NqsWueqYnfG07SidQ.wpmfEFaN7laWkY/cDy','admin',1,'2026-12-17 14:16:55','2026-12-17 14:16:55');
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES (2,'Priya Sharma','user@example.com','$2y$12$ifZ6O3Kzq3HVVcCYPF/8MORp60AuhvdrDUx8Q7ov/nzUFhXFf.fZm','user',1,'2026-12-17 14:16:55','2026-12-17 14:16:55');
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES (3,'Rahul Verma','user2@example.com','$2y$12$NGeDFtNbw3JzNlhiKgADiO9E1gG0HnwC6Fxjd3CItb2jUTtspPGum','user',1,'2026-12-17 14:16:55','2026-12-17 14:16:55');

INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (1,'New',1,1,'2026-12-17 14:16:55','2026-12-17 14:16:55');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (2,'Contacted',2,1,'2026-12-17 14:16:55','2026-12-17 14:16:55');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (3,'Interested',3,1,'2026-12-17 14:16:55','2026-12-17 14:16:55');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (4,'Follow-up',4,1,'2026-12-17 14:16:55','2026-12-17 14:16:55');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (5,'Converted',5,1,'2026-12-17 14:16:55','2026-12-17 14:16:55');
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES (6,'Not Interested',6,1,'2026-12-17 14:16:55','2026-12-17 14:16:55');

INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (1,'Aarav Mehta','+91','9820011001',1,2,'2026-11-22 14:16:55','2026-11-22 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (2,'Ananya Iyer','+91','9820011002',2,2,'2026-11-23 14:16:55','2026-11-24 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (3,'Vikram Singh','+91','9820011003',3,2,'2026-11-24 14:16:55','2026-11-26 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (4,'Neha Kapoor','+91','9820011004',4,2,'2026-11-25 14:16:55','2026-11-27 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (5,'Rohan Desai','+91','9820011005',5,2,'2026-11-26 14:16:55','2026-11-28 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (6,'Sneha Patil','+91','9820011006',6,2,'2026-11-27 14:16:55','2026-11-28 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (7,'Karan Malhotra','+91','9820011007',1,2,'2026-11-28 14:16:55','2026-11-28 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (8,'Isha Reddy','+91','9820011008',2,2,'2026-11-29 14:16:55','2026-11-30 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (9,'Arjun Nair','+91','9820011009',3,2,'2026-11-30 14:16:55','2026-12-01 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (10,'Meera Joshi','+91','9820011010',4,2,'2026-12-01 14:16:55','2026-12-02 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (11,'Sanjay Gupta','+91','9820011011',1,2,'2026-12-02 14:16:55','2026-12-02 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (12,'Pooja Bhatt','+91','9820011012',2,2,'2026-12-03 14:16:55','2026-12-04 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (13,'Aditya Rao','+91','9820011013',1,3,'2026-12-04 14:16:55','2026-12-04 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (14,'Kavya Menon','+91','9820011014',2,3,'2026-12-05 14:16:55','2026-12-06 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (15,'Harsh Vora','+91','9820011015',3,3,'2026-12-06 14:16:55','2026-12-08 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (16,'Divya Chawla','+91','9820011016',4,3,'2026-12-07 14:16:55','2026-12-08 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (17,'Manish Tiwari','+91','9820011017',5,3,'2026-12-08 14:16:55','2026-12-10 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (18,'Ritu Saxena','+91','9820011018',6,3,'2026-12-09 14:16:55','2026-12-10 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (19,'Gaurav Bansal','+91','9820011019',1,3,'2026-12-10 14:16:55','2026-12-10 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (20,'Tanvi Kulkarni','+91','9820011020',2,3,'2026-12-11 14:16:55','2026-12-12 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (21,'Emily Carter','+1','4155550142',3,3,'2026-12-12 14:16:55','2026-12-13 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (22,'James Walker','+44','7700900123',4,3,'2026-12-13 14:16:55','2026-12-14 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (23,'Fatima Al Zaabi','+971','501234567',2,2,'2026-12-14 14:16:55','2026-12-15 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (24,'Liam O\'Connor','+353','851234567',1,3,'2026-12-15 14:16:55','2026-12-15 14:16:55');
INSERT INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES (25,'Chen Wei','+65','81234567',3,2,'2026-12-16 14:16:55','2026-12-17 14:16:55');

INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (1,2,2,'Introduced our services over a call.',DATE_ADD(CURDATE(), INTERVAL 3 DAY),2,'2026-11-24 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (2,3,2,'Sent the company brochure.',DATE_ADD(CURDATE(), INTERVAL 2 DAY),2,'2026-11-25 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (3,3,3,'Wants a demo next week.',DATE_ADD(CURDATE(), INTERVAL 6 DAY),2,'2026-11-26 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (4,4,2,'Left a voicemail.',DATE_ADD(CURDATE(), INTERVAL 1 DAY),2,'2026-11-26 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (5,4,4,'Asked to call back after the budget review.',DATE_ADD(CURDATE(), INTERVAL 9 DAY),2,'2026-11-27 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (6,5,3,'Shared pricing.',DATE_ADD(CURDATE(), INTERVAL 4 DAY),2,'2026-11-27 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (7,5,5,'Signed the annual plan.',NULL,2,'2026-11-28 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (8,6,6,'Already using a competitor.',NULL,2,'2026-11-28 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (9,8,2,'Email sent, awaiting reply.',DATE_ADD(CURDATE(), INTERVAL 5 DAY),2,'2026-11-30 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (10,9,3,'Requested a custom quote.',DATE_ADD(CURDATE(), INTERVAL 7 DAY),2,'2026-12-01 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (11,10,4,'Decision maker is travelling until Friday.',DATE_ADD(CURDATE(), INTERVAL 2 DAY),2,'2026-12-02 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (12,12,2,'Short intro call completed.',DATE_ADD(CURDATE(), INTERVAL 8 DAY),2,'2026-12-04 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (13,14,2,'Connected on LinkedIn and exchanged numbers.',DATE_ADD(CURDATE(), INTERVAL 3 DAY),3,'2026-12-06 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (14,15,2,'First call done.',DATE_ADD(CURDATE(), INTERVAL 1 DAY),3,'2026-12-07 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (15,15,3,'Liked the product walkthrough.',DATE_ADD(CURDATE(), INTERVAL 5 DAY),3,'2026-12-08 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (16,16,4,'Needs approval from finance.',DATE_ADD(CURDATE(), INTERVAL 10 DAY),3,'2026-12-08 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (17,17,3,'Trial started.',DATE_ADD(CURDATE(), INTERVAL 2 DAY),3,'2026-12-09 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (18,17,5,'Paid the first invoice.',NULL,3,'2026-12-10 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (19,18,6,'No budget this year.',NULL,3,'2026-12-10 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (20,20,2,'WhatsApp message delivered.',DATE_ADD(CURDATE(), INTERVAL 4 DAY),3,'2026-12-12 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (21,21,3,'Asked about onboarding timelines.',DATE_ADD(CURDATE(), INTERVAL 6 DAY),3,'2026-12-13 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (22,22,4,'Call booked for next week.',DATE_ADD(CURDATE(), INTERVAL 7 DAY),3,'2026-12-14 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (23,23,2,'Spoke to her assistant.',DATE_ADD(CURDATE(), INTERVAL 2 DAY),2,'2026-12-15 14:16:55');
INSERT INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES (24,25,3,'Comparing two vendors.',DATE_ADD(CURDATE(), INTERVAL 12 DAY),2,'2026-12-17 14:16:55');

SET FOREIGN_KEY_CHECKS = 1;
