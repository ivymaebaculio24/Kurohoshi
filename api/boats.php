
<?php
require __DIR__ . '/db.php';

session_start();

if (empty($_SESSION['user_id']) || empty($_SESSION['role'])) {
    json_out(['error' => 'Please login first'], 401);
}

$role = $_SESSION['role'];
$userId = (int) $_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if ($role === 'boat_operator') {
        $stmt = db()->prepare(
            'SELECT id, boat_name, registration_number, capacity
             FROM boats WHERE operator_id = ? ORDER BY id DESC'
        );
        $stmt->execute([$userId]);
    } else {
        $stmt = db()->query(
            'SELECT id, boat_name, registration_number, capacity
             FROM boats ORDER BY id DESC'
        );
    }

    json_out(['boats' => $stmt->fetchAll()]);
}

if ($role !== 'boat_operator') {
    json_out(['error' => 'Only boat operators can manage boats'], 403);
}

if ($method === 'POST') {
    $data = json_in();

    $name = trim($data['boat_name'] ?? '');
    $registration = trim($data['registration_number'] ?? '');
    $capacity = filter_var($data['capacity'] ?? null, FILTER_VALIDATE_INT);

    if ($name === '' || $registration === '' || $capacity === false || $capacity < 1) {
        json_out(['error' => 'Please provide valid boat details'], 400);
    }

    $stmt = db()->prepare(
        'INSERT INTO boats (operator_id, boat_name, registration_number, capacity)
         VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$userId, $name, $registration, $capacity]);

    json_out([
        'message' => 'Boat added successfully',
        'id' => (int) db()->lastInsertId()
    ], 201);
}

$id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    json_out(['error' => 'A valid boat ID is required'], 400);
}

if ($method === 'PUT') {
    $data = json_in();

    $name = trim($data['boat_name'] ?? '');
    $registration = trim($data['registration_number'] ?? '');
    $capacity = filter_var($data['capacity'] ?? null, FILTER_VALIDATE_INT);

    if ($name === '' || $registration === '' || $capacity === false || $capacity < 1) {
        json_out(['error' => 'Please provide valid boat details'], 400);
    }

    $stmt = db()->prepare(
        'UPDATE boats
         SET boat_name = ?, registration_number = ?, capacity = ?
         WHERE id = ? AND operator_id = ?'
    );
    $stmt->execute([$name, $registration, $capacity, $id, $userId]);

    if ($stmt->rowCount() === 0) {
        $check = db()->prepare('SELECT id FROM boats WHERE id = ? AND operator_id = ?');
        $check->execute([$id, $userId]);

        if (!$check->fetch()) {
            json_out(['error' => 'Boat not found or not yours'], 404);
        }
    }

    json_out(['message' => 'Boat updated successfully']);
}

if ($method === 'DELETE') {
    $stmt = db()->prepare(
        'DELETE FROM boats WHERE id = ? AND operator_id = ?'
    );
    $stmt->execute([$id, $userId]);

    if ($stmt->rowCount() === 0) {
        json_out(['error' => 'Boat not found or not yours'], 404);
    }

    json_out(['message' => 'Boat deleted successfully']);
}

json_out(['error' => 'Method not allowed'], 405);
