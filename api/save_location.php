<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$userId = getAuthUser();
$input  = getInput();
$lat = floatval($input['latitude'] ?? 0);
$lng = floatval($input['longitude'] ?? 0);

if (!$lat || !$lng) {
    respond(['success' => false, 'message' => 'Coordinates required'], 400);
}

$db = getDB();
$stmt = $db->prepare('INSERT INTO location_history (user_id, latitude, longitude, timestamp) VALUES (?, ?, ?, NOW())');
$stmt->execute([$userId, $lat, $lng]);

respond(['success' => true, 'message' => 'Location saved']);
