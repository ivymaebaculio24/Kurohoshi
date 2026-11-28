
<?php
require __DIR__ . '/db.php';

session_start();

if (empty($_SESSION['user_id']) || empty($_SESSION['role'])) {
    json_out(['error' => 'Please login first'], 401);
}

$userId = (int) $_SESSION['user_id'];
$role = $_SESSION['role'];
$method = $_SERVER['REQUEST_METHOD'];

// GET: View trips
if ($method === 'GET') {
    if ($role === 'boat_operator') {
        $stmt = db()->prepare(
            'SELECT trips.id, trips.boat_id, boats.boat_name,
                    trips.departure_time, trips.origin,
                    trips.destination, trips.status
             FROM trips
             JOIN boats ON trips.boat_id = boats.id
             WHERE boats.operator_id = ?
             ORDER BY trips.id DESC'
        );

        $stmt->execute([$userId]);
    } else {
        $stmt = db()->query(
            'SELECT trips.id, trips.boat_id, boats.boat_name,
                    trips.departure_time, trips.origin,
                    trips.destination, trips.status
             FROM trips
             JOIN boats ON trips.boat_id = boats.id
             ORDER BY trips.id DESC'
        );
    }

    json_out(['trips' => $stmt->fetchAll()]);
}

// Only boat operators can create, edit, or delete trips
if ($role !== 'boat_operator') {
    json_out(['error' => 'Only boat operators can manage trips'], 403);
}

// POST: Create trip
if ($method === 'POST') {
    $data = json_in();

    $boatId = filter_var($data['boat_id'] ?? null, FILTER_VALIDATE_INT);
    $departure = trim($data['departure_time'] ?? '');
    $origin = trim($data['origin'] ?? '');
    $destination = trim($data['destination'] ?? '');

    if (!$boatId || $boatId < 1 || $departure === '' ||
        $origin === '' || $destination === '') {
        json_out(['error' => 'Please complete all trip details'], 400);
    }

    $check = db()->prepare(
        'SELECT id FROM boats WHERE id = ? AND operator_id = ?'
    );

    $check->execute([$boatId, $userId]);

    if (!$check->fetch()) {
        json_out(['error' => 'Boat not found or not yours'], 403);
    }

    $stmt = db()->prepare(
        'INSERT INTO trips
         (boat_id, departure_time, origin, destination)
         VALUES (?, ?, ?, ?)'
    );

    $stmt->execute([
        $boatId,
        $departure,
        $origin,
        $destination
    ]);

    json_out([
        'message' => 'Trip created successfully',
        'id' => (int) db()->lastInsertId()
    ], 201);
}

// Validate trip ID for PUT and DELETE
$id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    json_out(['error' => 'A valid trip ID is required'], 400);
}

// PUT: Update trip
if ($method === 'PUT') {
    $data = json_in();

    $boatId = filter_var($data['boat_id'] ?? null, FILTER_VALIDATE_INT);
    $departure = trim($data['departure_time'] ?? '');
    $origin = trim($data['origin'] ?? '');
    $destination = trim($data['destination'] ?? '');

    if (!$boatId || $boatId < 1 || $departure === '' ||
        $origin === '' || $destination === '') {
        json_out(['error' => 'Please complete all trip details'], 400);
    }

    $tripCheck = db()->prepare(
        'SELECT trips.id
         FROM trips
         JOIN boats ON trips.boat_id = boats.id
         WHERE trips.id = ?
         AND boats.operator_id = ?
         AND trips.status = "scheduled"'
    );

    $tripCheck->execute([$id, $userId]);

    if (!$tripCheck->fetch()) {
        json_out(['error' => 'Trip not found or cannot be edited'], 404);
    }

    $boatCheck = db()->prepare(
        'SELECT id FROM boats WHERE id = ? AND operator_id = ?'
    );

    $boatCheck->execute([$boatId, $userId]);

    if (!$boatCheck->fetch()) {
        json_out(['error' => 'Boat not found or not yours'], 403);
    }

    $stmt = db()->prepare(
        'UPDATE trips
         SET boat_id = ?, departure_time = ?,
             origin = ?, destination = ?
         WHERE id = ? AND status = "scheduled"'
    );

    $stmt->execute([
        $boatId,
        $departure,
        $origin,
        $destination,
        $id
    ]);

    json_out(['message' => 'Trip updated successfully']);
}

// DELETE: Delete trip
if ($method === 'DELETE') {
    $stmt = db()->prepare(
        'DELETE trips FROM trips
         JOIN boats ON trips.boat_id = boats.id
         WHERE trips.id = ?
         AND boats.operator_id = ?
         AND trips.status = "scheduled"'
    );

    $stmt->execute([$id, $userId]);

    if ($stmt->rowCount() === 0) {
        json_out(['error' => 'Trip not found or cannot be deleted'], 404);
    }

    json_out(['message' => 'Trip deleted successfully']);
}

json_out(['error' => 'Method not allowed'], 405);
