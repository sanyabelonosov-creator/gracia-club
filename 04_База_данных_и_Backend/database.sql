-- ==========================================================================
-- База данных для фитнес-клуба «Грация»
-- СУБД: MySQL 8.0+ / MariaDB 10.4+ (совместимо с XAMPP / phpMyAdmin)
-- Модуль № 4 · В1_КОД 09.02.09-1-2026-ПУ
-- ==========================================================================

CREATE DATABASE IF NOT EXISTS `gracia_club`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `gracia_club`;

-- 1. Услуги фитнес-клуба
CREATE TABLE IF NOT EXISTS `services` (
  `service_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(80) NOT NULL UNIQUE,
  `price_budget` DECIMAL(10,2) NOT NULL COMMENT 'Тариф Выгодный (групповые)',
  `price_comfort` DECIMAL(10,2) NOT NULL COMMENT 'Тариф Комфортный (мини-группы 2-3 чел.)',
  `price_intensive` DECIMAL(10,2) NOT NULL COMMENT 'Тариф Усиленный (индивидуально)',
  `description` TEXT NOT NULL,
  `image_path` VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- 2. Тарифы абонементов
CREATE TABLE IF NOT EXISTS `tariffs` (
  `tariff_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(30) NOT NULL UNIQUE,
  `name` VARCHAR(60) NOT NULL,
  `description` VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- 3. Тренеры клуба (один тренер может вести несколько услуг)
CREATE TABLE IF NOT EXISTS `trainers` (
  `trainer_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(150) NOT NULL,
  `lesson_format` ENUM('group', 'individual') NOT NULL,
  `phone` VARCHAR(20) NOT NULL
) ENGINE=InnoDB;

-- 4. Связь Тренер <-> Услуга (многие ко многим)
CREATE TABLE IF NOT EXISTS `trainer_services` (
  `trainer_id` INT UNSIGNED NOT NULL,
  `service_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`trainer_id`, `service_id`),
  CONSTRAINT `fk_ts_trainer` FOREIGN KEY (`trainer_id`) REFERENCES `trainers`(`trainer_id`),
  CONSTRAINT `fk_ts_service` FOREIGN KEY (`service_id`) REFERENCES `services`(`service_id`)
) ENGINE=InnoDB;

-- 5. Клиенты клуба
CREATE TABLE IF NOT EXISTS `clients` (
  `client_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(150) NOT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `policy_accepted` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 6. Администраторы клуба
CREATE TABLE IF NOT EXISTS `administrators` (
  `admin_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(20) NOT NULL
) ENGINE=InnoDB;

-- 7. Абонементы
CREATE TABLE IF NOT EXISTS `memberships` (
  `membership_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `card_number` VARCHAR(40) NOT NULL UNIQUE,
  `client_id` INT UNSIGNED NOT NULL,
  `service_id` INT UNSIGNED NOT NULL,
  `tariff_id` INT UNSIGNED NOT NULL,
  `trainer_id` INT UNSIGNED NOT NULL,
  `admin_id` INT UNSIGNED DEFAULT NULL,
  `duration_type` ENUM('single', 'month') NOT NULL DEFAULT 'month',
  `lessons_count` TINYINT UNSIGNED NOT NULL DEFAULT 8,
  `total_price` DECIMAL(10,2) NOT NULL,
  `status` ENUM('active', 'expired', 'cancelled') NOT NULL DEFAULT 'active',
  `issued_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_mem_client` FOREIGN KEY (`client_id`) REFERENCES `clients`(`client_id`),
  CONSTRAINT `fk_mem_service` FOREIGN KEY (`service_id`) REFERENCES `services`(`service_id`),
  CONSTRAINT `fk_mem_tariff` FOREIGN KEY (`tariff_id`) REFERENCES `tariffs`(`tariff_id`),
  CONSTRAINT `fk_mem_trainer` FOREIGN KEY (`trainer_id`) REFERENCES `trainers`(`trainer_id`),
  CONSTRAINT `fk_mem_admin` FOREIGN KEY (`admin_id`) REFERENCES `administrators`(`admin_id`)
) ENGINE=InnoDB;

-- 8. Заявки на пробное занятие (главная таблица для формы Модуля № 4)
CREATE TABLE IF NOT EXISTS `trial_signups` (
  `signup_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(150) NOT NULL COMMENT 'Только кириллица и пробелы',
  `phone` VARCHAR(20) NOT NULL COMMENT 'Формат +7(XXX)-XXX-XX-XX',
  `email` VARCHAR(120) NOT NULL,
  `service_id` INT UNSIGNED NOT NULL,
  `policy_accepted` TINYINT(1) NOT NULL DEFAULT 1,
  `status` ENUM('new', 'contacted', 'visited', 'cancelled') NOT NULL DEFAULT 'new',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_trial_service` FOREIGN KEY (`service_id`) REFERENCES `services`(`service_id`)
) ENGINE=InnoDB;

-- ==========================================================================
-- Данные из приложенных файлов (услуги.txt и расчет примерной стоимости абонемента.txt)
-- ==========================================================================

INSERT INTO `services` (`name`, `price_budget`, `price_comfort`, `price_intensive`, `description`, `image_path`) VALUES
('Йога', 600.00, 650.00, 700.00, 'Занятие включает силовые и растягивающие асаны, дыхательные упражнения, элементы медитации. Способствует укреплению всех групп мышц, повышает гибкость тела, гармонизирует эмоциональное состояние, делает человека более внимательным и собранным. Помогает быстрее восстанавливаться после силовых тренировок и приводит к улучшению силовых показателей.', 'img/yoga.jpg'),
('Стретчинг', 500.00, 550.00, 600.00, 'Стретчинг (Stretching) – это комплекс упражнений, направленных на интенсивную растяжку связок, а также всех групп мышц, повышение их эластичности, чувствительности и тонуса.', 'img/stretching.jpg'),
('Джампинг', 650.00, 700.00, 750.00, 'Джампинг (Jumping) — это система кардиотренировок на минибатутах, где под зажигательную музыку спокойные шаги с элементами танцевальных движений чередуются с интенсивными спринтами и высокими прыжками. За счёт таких интервалов пульс остаётся высоким на протяжении всего занятия, а человек не нуждается в отдыхе и тратит много калорий.', 'img/jumping.jpg'),
('Пилатес', 560.00, 600.00, 660.00, 'Пилатес — система упражнений, направленных на детальную проработку мышц тела, включая мелкие, не участвующие в обычных упражнениях, увеличение подвижности суставов, позвоночника и эластичности связок.', 'img/pilates.jpg');

INSERT INTO `tariffs` (`code`, `name`, `description`) VALUES
('budget', 'Выгодный', 'Групповые занятия.'),
('comfort', 'Комфортный', 'Занятия в мини группах (2-3 человека).'),
('intensive', 'Усиленный', 'Индивидуальные занятия с персональным тренером.');

INSERT INTO `trainers` (`full_name`, `lesson_format`, `phone`) VALUES
('Волкова Елена Андреевна', 'group', '+7(916)-101-22-33'),
('Морозова Дарья Игоревна', 'group', '+7(925)-202-33-44'),
('Орлов Максим Викторович', 'individual', '+7(903)-303-44-55'),
('Лебедева София Павловна', 'individual', '+7(999)-404-55-66');

INSERT INTO `trainer_services` (`trainer_id`, `service_id`) VALUES
(1, 1), (1, 2), (2, 3), (2, 4), (3, 1), (3, 4), (4, 2), (4, 3);

INSERT INTO `administrators` (`full_name`, `phone`) VALUES
('Соколова Марина Олеговна', '+7(495)-555-12-34');

INSERT INTO `clients` (`full_name`, `address`, `phone`, `email`, `policy_accepted`) VALUES
('Кузнецова Ольга Петровна', 'г. Москва, ул. Ленина, д. 12', '+7(916)-777-88-99', 'olga.kuz@example.ru', 1);

INSERT INTO `memberships` (`card_number`, `client_id`, `service_id`, `tariff_id`, `trainer_id`, `admin_id`, `duration_type`, `lessons_count`, `total_price`) VALUES
('GR-2026-0001', 1, 2, 2, 4, 1, 'month', 8, 4400.00);

INSERT INTO `trial_signups` (`full_name`, `phone`, `email`, `service_id`, `policy_accepted`, `status`) VALUES
('Иванова Мария Сергеевна', '+7(903)-111-22-33', 'maria@example.ru', 1, 1, 'new');
