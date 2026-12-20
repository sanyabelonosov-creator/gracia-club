<?php
/**
 * Серверный обработчик формы записи на пробное занятие (Модуль № 4)
 * Фитнес-клуб «Грация» — сохранение в MySQL/MariaDB через PDO.
 */

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'errors' => ['server' => 'Разрешён только метод POST.']], JSON_UNESCAPED_UNICODE);
    exit;
}

// Настройки подключения к MySQL/MariaDB (XAMPP)
$dbHost = '127.0.0.1';
$dbName = 'gracia_club';
$dbUser = 'root';
$dbPass = '123456';

$fullName  = trim($_POST['fullName'] ?? '');
$phone     = trim($_POST['phone'] ?? '');
$email     = trim($_POST['email'] ?? '');
$serviceId = (int)($_POST['serviceId'] ?? 0);
$policy    = isset($_POST['policy']) && $_POST['policy'] === '1';

$errors = [];

// 1. ФИО: только символы кириллицы и пробелы
if ($fullName === '' || !preg_match('/^[А-Яа-яЁё]+(?:\s+[А-Яа-яЁё]+)+$/u', $fullName)) {
    $errors['fullName'] = 'Введите ФИО кириллицей и пробелами (например: Иванова Анна).';
}

// 2. Телефон: формат +7(XXX)-XXX-XX-XX
if (!preg_match('/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/', $phone)) {
    $errors['phone'] = 'Укажите телефон в формате +7(XXX)-XXX-XX-XX.';
}

// 3. Email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Введите корректный адрес электронной почты.';
}

// 4. Услуга
if ($serviceId <= 0) {
    $errors['serviceId'] = 'Выберите услугу из списка.';
}

// 5. Согласие с политикой клуба
if (!$policy) {
    $errors['policy'] = 'Необходимо согласие с политикой клуба.';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errors' => $errors], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $dsn = "mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4";
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    $stmt = $pdo->prepare(
        'INSERT INTO trial_signups (full_name, phone, email, service_id, policy_accepted)
         VALUES (:full_name, :phone, :email, :service_id, :policy)'
    );
    $stmt->execute([
        ':full_name'  => $fullName,
        ':phone'      => $phone,
        ':email'      => $email,
        ':service_id' => $serviceId,
        ':policy'     => $policy ? 1 : 0,
    ]);

    echo json_encode([
        'ok' => true,
        'id' => (int)$pdo->lastInsertId(),
        'message' => 'Заявка успешно сохранена в базу данных MySQL!'
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'errors' => ['server' => 'Ошибка БД. Проверьте, что импортирован database.sql и запущен MySQL.']
    ], JSON_UNESCAPED_UNICODE);
}
