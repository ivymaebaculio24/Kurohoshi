<?php
require __DIR__ . '/db.php';

session_start();

if (empty($_SESSION['user_id'])) {
    json_out(['user' => null], 401);
}

json_out([
    'user' => [
        'id' => $_SESSION['user_id'],
        'full_name' => $_SESSION['full_name'],
        'email' => $_SESSION['email'],
        'role' => $_SESSION['role']
    ]
]);