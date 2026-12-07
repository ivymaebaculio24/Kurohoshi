<?php
require __DIR__ . '/db.php';
session_start();

if (empty($_SESSION['user_id'])) json_out(['error' => 'Please log in first'], 401);
if (($_SESSION['role'] ?? '') !== 'port_officer') json_out(['error' => 'Only Port Officers can manage user accounts.'], 403);

$pdo = db();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC, id DESC');
    json_out(['users' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $data = json_in();
    $fullName = trim($data['full_name'] ?? '');
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $role = $data['role'] ?? '';
    if ($fullName === '' || mb_strlen($fullName) > 150) json_out(['error' => 'Enter a valid full name (maximum 150 characters).'], 400);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) json_out(['error' => 'Enter a valid email address.'], 400);
    if (strlen($password) < 8) json_out(['error' => 'Password must be at least 8 characters.'], 400);
    if (!in_array($role, ['boat_operator', 'port_officer'], true)) json_out(['error' => 'Choose a valid user role.'], 400);
    try {
        $stmt = $pdo->prepare('INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)');
        $stmt->execute([$fullName, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') json_out(['error' => 'That email address is already being used.'], 409);
        throw $e;
    }
    json_out(['message' => 'User account created', 'id' => (int) $pdo->lastInsertId()], 201);
}

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if (!$id || $id < 1) json_out(['error' => 'A valid user ID is required.'], 400);
if ($id === (int) $_SESSION['user_id']) json_out(['error' => 'Use My Profile to update your own account. You cannot edit or delete yourself here.'], 400);

if ($method === 'PUT') {
    $data = json_in();
    $fullName = trim($data['full_name'] ?? '');
    $email = trim($data['email'] ?? '');
    $role = $data['role'] ?? '';
    $password = $data['password'] ?? '';
    if ($fullName === '' || mb_strlen($fullName) > 150) json_out(['error' => 'Enter a valid full name (maximum 150 characters).'], 400);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) json_out(['error' => 'Enter a valid email address.'], 400);
    if (!in_array($role, ['boat_operator', 'port_officer'], true)) json_out(['error' => 'Choose a valid user role.'], 400);
    if ($password !== '' && strlen($password) < 8) json_out(['error' => 'New password must be at least 8 characters.'], 400);

    $check = $pdo->prepare('SELECT id FROM users WHERE id = ?');
    $check->execute([$id]);
    $existing = $check->fetch();
    if (!$existing) json_out(['error' => 'User account not found.'], 404);
    if ($existing['role'] === 'port_officer' && $role !== 'port_officer') {
        $officerCount = (int) $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'port_officer'")->fetchColumn();
        if ($officerCount <= 1) json_out(['error' => 'You cannot change the role of the last Port Officer.'], 400);
    }

    try {
        if ($password !== '') {
            $stmt = $pdo->prepare('UPDATE users SET full_name = ?, email = ?, role = ?, password = ? WHERE id = ?');
            $stmt->execute([$fullName, $email, $role, password_hash($password, PASSWORD_DEFAULT), $id]);
        } else {
            $stmt = $pdo->prepare('UPDATE users SET full_name = ?, email = ?, role = ? WHERE id = ?');
            $stmt->execute([$fullName, $email, $role, $id]);
        }
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') json_out(['error' => 'That email address is already being used.'], 409);
        throw $e;
    }
    json_out(['message' => 'User account updated']);
}

if ($method === 'DELETE') {
    $check = $pdo->prepare('SELECT id, role FROM users WHERE id = ?');
    $check->execute([$id]);
    $account = $check->fetch();
    if (!$account) json_out(['error' => 'User account not found.'], 404);

    if ($account['role'] === 'port_officer') {
        $count = (int) $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'port_officer'")->fetchColumn();
        if ($count <= 1) json_out(['error' => 'You cannot delete the last Port Officer account.'], 400);
    }

    $boats = $pdo->prepare('SELECT COUNT(*) FROM boats WHERE operator_id = ?');
    $boats->execute([$id]);
    if ((int) $boats->fetchColumn() > 0) {
        json_out(['error' => 'This user still owns boat records. Reassign or remove those boats before deleting the account.'], 400);
    }

    $stmt = $pdo->prepare('DELETE FROM users WHERE id = ?');
    $stmt->execute([$id]);
    json_out(['message' => 'User account deleted']);
}

json_out(['error' => 'Method not allowed'], 405);
