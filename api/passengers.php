
<?php
require __DIR__ . '/db.php';

session_start();

if (empty($_SESSION['user_id']) || empty($_SESSION['role'])) {
    json_out(['error' => 'Please login first'], 401);
}

$userId = (int) $_SESSION['user_id'];
$role = $_SESSION['role'];
$method = $_SERVER['REQUEST_METHOD'];

// GET: View passengers
if ($method === 'GET') {
    if ($role === 'boat_operator') {
        $stmt = db()->prepare(
            'SELECT passengers.id, passengers.trip_id,
                    passengers.full_name, passengers.age,
                    passengers.gender, passengers.contact_number,
                    trips.origin, trips.destination,
                    boats.boat_name, boats.capacity
             FROM passengers
             JOIN trips ON passengers.trip_id = trips.id
             JOIN boats ON trips.boat_id = boats.id
             WHERE boats.operator_id = ?
             ORDER BY passengers.id DESC'
        );

        $stmt->execute([$userId]);
    } else {
        $stmt = db()->query(
            'SELECT passengers.id, passengers.trip_id,
                    passengers.full_name, passengers.age,
                    passengers.gender, passengers.contact_number,
                    trips.origin, trips.destination,
                    boats.boat_name, boats.capacity
             FROM passengers
             JOIN trips ON passengers.trip_id = trips.id
             JOIN boats ON trips.boat_id = boats.id
             ORDER BY passengers.id DESC'
        );
    }

    json_out(['passengers' => $stmt->fetchAll()]);
}

// Only boat operators can add, edit, or delete passengers
if ($role !== 'boat_operator') {
    json_out(['error' => 'Only boat operators can manage passengers'], 403);
}

// POST: Add passenger
if ($method === 'POST') {
    $data = json_in();

    $tripId = filter_var(
        $data['trip_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    $name = trim($data['full_name'] ?? '');
    $age = filter_var($data['age'] ?? null, FILTER_VALIDATE_INT);
    $gender = trim($data['gender'] ?? '');
    $contact = trim($data['contact_number'] ?? '');

    if (
        !$tripId || $tripId < 1 ||
        $name === '' ||
        $age === false || $age < 1 || $age > 120 ||
        $gender === '' ||
        $contact === ''
    ) {
        json_out(['error' => 'Please provide valid passenger details'], 400);
    }

    $pdo = db();
    $pdo->beginTransaction();

    // Lock the boat row while checking its capacity
    $tripCheck = $pdo->prepare(
        'SELECT trips.id, trips.status, boats.capacity
         FROM trips
         JOIN boats ON trips.boat_id = boats.id
         WHERE trips.id = ?
         AND boats.operator_id = ?
         FOR UPDATE'
    );

    $tripCheck->execute([$tripId, $userId]);
    $trip = $tripCheck->fetch();

    if (!$trip) {
        $pdo->rollBack();
        json_out(['error' => 'Trip not found or not yours'], 404);
    }

    if ($trip['status'] !== 'scheduled') {
        $pdo->rollBack();
        json_out(['error' => 'Passengers can only be added to scheduled trips'], 400);
    }

    $countStmt = $pdo->prepare(
        'SELECT COUNT(*) FROM passengers WHERE trip_id = ?'
    );

    $countStmt->execute([$tripId]);
    $passengerCount = (int) $countStmt->fetchColumn();

    if ($passengerCount >= (int) $trip['capacity']) {
        $pdo->rollBack();
        json_out([
            'error' => 'Boat capacity reached. Cannot add more passengers.'
        ], 400);
    }

    $insert = $pdo->prepare(
        'INSERT INTO passengers
         (trip_id, full_name, age, gender, contact_number)
         VALUES (?, ?, ?, ?, ?)'
    );

    $insert->execute([
        $tripId,
        $name,
        $age,
        $gender,
        $contact
    ]);

    $newId = (int) $pdo->lastInsertId();
    $pdo->commit();

    json_out([
        'message' => 'Passenger added successfully',
        'id' => $newId
    ], 201);
}

// Validate passenger ID for PUT and DELETE
$id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    json_out(['error' => 'A valid passenger ID is required'], 400);
}

// PUT: Update passenger details
if ($method === 'PUT') {
    $data = json_in();

    $name = trim($data['full_name'] ?? '');
    $age = filter_var($data['age'] ?? null, FILTER_VALIDATE_INT);
    $gender = trim($data['gender'] ?? '');
    $contact = trim($data['contact_number'] ?? '');

    if (
        $name === '' ||
        $age === false || $age < 1 || $age > 120 ||
        $gender === '' ||
        $contact === ''
    ) {
        json_out(['error' => 'Please provide valid passenger details'], 400);
    }

    $stmt = db()->prepare(
        'UPDATE passengers
         JOIN trips ON passengers.trip_id = trips.id
         JOIN boats ON trips.boat_id = boats.id
         SET passengers.full_name = ?,
             passengers.age = ?,
             passengers.gender = ?,
             passengers.contact_number = ?
         WHERE passengers.id = ?
         AND boats.operator_id = ?
         AND trips.status = "scheduled"'
    );

    $stmt->execute([
        $name,
        $age,
        $gender,
        $contact,
        $id,
        $userId
    ]);

    if ($stmt->rowCount() === 0) {
        $check = db()->prepare(
            'SELECT passengers.id
             FROM passengers
             JOIN trips ON passengers.trip_id = trips.id
             JOIN boats ON trips.boat_id = boats.id
             WHERE passengers.id = ?
             AND boats.operator_id = ?
             AND trips.status = "scheduled"'
        );

        $check->execute([$id, $userId]);

        if (!$check->fetch()) {
            json_out(['error' => 'Passenger not found or cannot be edited'], 404);
        }
    }

    json_out(['message' => 'Passenger updated successfully']);
}

// DELETE: Remove passenger
if ($method === 'DELETE') {
    $stmt = db()->prepare(
        'DELETE passengers
         FROM passengers
         JOIN trips ON passengers.trip_id = trips.id
         JOIN boats ON trips.boat_id = boats.id
         WHERE passengers.id = ?
         AND boats.operator_id = ?
         AND trips.status = "scheduled"'
    );

    $stmt->execute([$id, $userId]);

    if ($stmt->rowCount() === 0) {
        json_out(['error' => 'Passenger not found or cannot be deleted'], 404);
    }

    json_out(['message' => 'Passenger deleted successfully']);
}

json_out(['error' => 'Method not allowed'], 405);
