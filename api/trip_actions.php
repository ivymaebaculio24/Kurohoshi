
<?php
require __DIR__ . '/db.php';

session_start();

if (empty($_SESSION['user_id']) || empty($_SESSION['role'])) {
    json_out(['error' => 'Please login first'], 401);
}

if ($_SESSION['role'] !== 'port_officer') {
    json_out(['error' => 'Only Port Officers can perform this action'], 403);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['error' => 'Method not allowed'], 405);
}

$userId = (int) $_SESSION['user_id'];
$data = json_in();

$tripId = filter_var($data['trip_id'] ?? null, FILTER_VALIDATE_INT);
$action = trim($data['action'] ?? '');

if (!$tripId || $tripId < 1) {
    json_out(['error' => 'Invalid trip ID'], 400);
}

$pdo = db();

if ($action === 'approve') {
    $pdo->beginTransaction();

    $check = $pdo->prepare(
        'SELECT trips.id, trips.status, boats.capacity
         FROM trips
         JOIN boats ON trips.boat_id = boats.id
         WHERE trips.id = ?
         FOR UPDATE'
    );

    $check->execute([$tripId]);
    $trip = $check->fetch();

    if (!$trip || $trip['status'] !== 'scheduled') {
        $pdo->rollBack();
        json_out(['error' => 'Trip not found or cannot be approved'], 400);
    }

    $count = $pdo->prepare(
        'SELECT COUNT(*) FROM passengers WHERE trip_id = ?'
    );
    $count->execute([$tripId]);
    $passengerCount = (int) $count->fetchColumn();

    if ($passengerCount < 1) {
        $pdo->rollBack();
        json_out(['error' => 'Cannot approve an empty passenger manifest'], 400);
    }

    if ($passengerCount > (int) $trip['capacity']) {
        $pdo->rollBack();
        json_out(['error' => 'Passenger count exceeds boat capacity'], 400);
    }

    $update = $pdo->prepare(
        'UPDATE trips
         SET status = "approved",
             approved_by = ?,
             approved_at = NOW()
         WHERE id = ?'
    );

    $update->execute([$userId, $tripId]);
    $pdo->commit();

    json_out(['message' => 'Manifest approved successfully']);
}

if ($action === 'cancel') {
    $reason = trim($data['reason'] ?? '');

    if ($reason === '') {
        json_out(['error' => 'Please provide a cancellation reason'], 400);
    }

    $stmt = $pdo->prepare(
        'UPDATE trips
         SET status = "cancelled",
             cancelled_by = ?,
             cancellation_reason = ?
         WHERE id = ?
         AND status IN ("scheduled", "approved")'
    );

    $stmt->execute([$userId, $reason, $tripId]);

    if ($stmt->rowCount() === 0) {
        json_out(['error' => 'Trip not found or cannot be cancelled'], 400);
    }

    json_out(['message' => 'Trip cancelled successfully']);
}

json_out(['error' => 'Invalid action'], 400);
