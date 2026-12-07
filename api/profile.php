<?php
require __DIR__ . '/db.php';
session_start();

if (empty($_SESSION['user_id'])) {
    json_out(['error' => 'Please log in first'], 401);
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    json_out(['user' => [
        'id' => (int) $_SESSION['user_id'],
        'full_name' => $_SESSION['full_name'],
        'email' => $_SESSION['email'],
        'role' => $_SESSION['role']
    ]]);
}
if ($method !== 'PUT') json_out(['error' => 'Method not allowed'], 405);

$data = json_in();
$fullName = trim($data['full_name'] ?? '');
$email = trim($data['email'] ?? '');
$currentPassword = $data['current_password'] ?? '';
$newPassword = $data['new_password'] ?? '';

if ($fullName === '' || mb_strlen($fullName) > 150) json_out(['error' => 'Enter a valid full name (maximum 150 characters).'], 400);
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) json_out(['error' => 'Enter a valid email address (maximum 150 characters).'], 400);
if ($newPassword !== '' && strlen($newPassword) < 8) json_out(['error' => 'New password must be at least 8 characters.'], 400);

$pdo = db();
$stmt = $pdo->prepare('SELECT password FROM users WHERE id = ? LIMIT 1');
$stmt->execute([$_SESSION['user_id']]);
$record = $stmt->fetch();
if (!$record) json_out(['error' => 'User account not found.'], 404);

try {
    if ($newPassword !== '') {
        if ($currentPassword === '' || !password_verify($currentPassword, $record['password'])) {
            json_out(['error' => 'Your current password is incorrect.'], 400);
        }
        $stmt = $pdo->prepare('UPDATE users SET full_name = ?, email = ?, password = ? WHERE id = ?');
        $stmt->execute([$fullName, $email, password_hash($newPassword, PASSWORD_DEFAULT), $_SESSION['user_id']]);
    } else {
        $stmt = $pdo->prepare('UPDATE users SET full_name = ?, email = ? WHERE id = ?');
        $stmt->execute([$fullName, $email, $_SESSION['user_id']]);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') json_out(['error' => 'That email address is already being used.'], 409);
    throw $e;
}

$_SESSION['full_name'] = $fullName;
$_SESSION['email'] = $email;
json_out(['message' => 'Profile updated successfully', 'user' => [
    'id' => (int) $_SESSION['user_id'],
    'full_name' => $fullName,
    'email' => $email,
    'role' => $_SESSION['role']
]]);
