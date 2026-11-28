<?php
require __DIR__ . '/db.php';

session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['error' => 'Method not allowed'], 405);
}

$data = json_in();

$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if ($email === '' || $password === '') {
    json_out(['error' => 'Email and password are required'], 400);
}

$stmt = db()->prepare(
    'SELECT id, full_name, email, password, role
     FROM users
     WHERE email = ?
     LIMIT 1'
);

$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    json_out(['error' => 'Invalid email or password'], 401);
}

session_regenerate_id(true);

$_SESSION['user_id'] = $user['id'];
$_SESSION['full_name'] = $user['full_name'];
$_SESSION['email'] = $user['email'];
$_SESSION['role'] = $user['role'];

unset($user['password']);

json_out([
    'message' => 'Login successful',
    'user' => $user
]);
