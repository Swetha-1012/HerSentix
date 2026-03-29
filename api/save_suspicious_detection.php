<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$userId = getAuthUser();
$input  = getInput();
$personCount = intval($input['person_count'] ?? 0);
$lat         = floatval($input['latitude'] ?? 0);
$lng         = floatval($input['longitude'] ?? 0);
$timestamp   = $input['timestamp'] ?? date('Y-m-d H:i:s');

$db = getDB();

// Log as notification
$message = "AI detected $personCount suspicious person(s) nearby at $lat,$lng";
$stmt = $db->prepare('INSERT INTO notification_logs (user_id, message, timestamp) VALUES (?, ?, NOW())');
$stmt->execute([$userId, $message]);

// Also save location
if ($lat && $lng) {
    $stmt2 = $db->prepare('INSERT INTO location_history (user_id, latitude, longitude, timestamp) VALUES (?, ?, ?, NOW())');
    $stmt2->execute([$userId, $lat, $lng]);
}

respond(['success' => true, 'message' => 'Suspicious detection logged', 'person_count' => $personCount]);
