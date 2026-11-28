
<?php
require __DIR__ . '/db.php';

session_start();

if (empty($_SESSION['user_id']) || empty($_SESSION['role'])) {
    json_out(['error' => 'Please login first'], 401);
}

if ($_SESSION['role'] !== 'boat_operator') {
    json_out(['error' => 'Only Boat Operators can depart trips'], 403);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['error' => 'Method not allowed'], 405);
}

$userId = (int) $_SESSION['user_id'];
$data = json_in();

$tripId = filter_var($data['trip_id'] ?? null, FILTER_VALIDATE_INT);

if (!$tripId || $tripId < 1) {
    json_out(['error' => 'Invalid trip ID'], 400);
}

$pdo = db();

$stmt = $pdo->prepare(
    'UPDATE trips
     JOIN boats ON trips.boat_id = boats.id
     SET trips.status = "departed"
     WHERE trips.id = ?
       AND boats.operator_id = ?
       AND trips.status = "approved"'
);

$stmt->execute([$tripId, $userId]);

if ($stmt->rowCount() === 0) {
    json_out([
        'error' => 'Trip must be approved before departure, or it does not belong to you'
    ], 400);
}

json_out(['message' => 'Trip marked as departed successfully']);
