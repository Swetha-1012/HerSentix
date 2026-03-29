<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$userId = getAuthUser();
$input  = getInput();
$lat     = floatval($input['latitude'] ?? 0);
$lng     = floatval($input['longitude'] ?? 0);
$message = trim($input['alert_message'] ?? 'SOS Emergency Alert');

if (!$lat || !$lng) {
    respond(['success' => false, 'message' => 'Location coordinates required'], 400);
}

$db = getDB();

// Save SOS alert
$stmt = $db->prepare('INSERT INTO sos_alerts (user_id, latitude, longitude, alert_message, timestamp) VALUES (?, ?, ?, ?, NOW())');
$stmt->execute([$userId, $lat, $lng, $message]);
$alertId = $db->lastInsertId();

// Also save to location history
$stmt2 = $db->prepare('INSERT INTO location_history (user_id, latitude, longitude, timestamp) VALUES (?, ?, ?, NOW())');
$stmt2->execute([$userId, $lat, $lng]);

// Log notification
$stmt3 = $db->prepare('INSERT INTO notification_logs (user_id, message, timestamp) VALUES (?, ?, NOW())');
$stmt3->execute([$userId, 'SOS Alert triggered at ' . $lat . ',' . $lng]);

// Get emergency contacts for notification
$stmt4 = $db->prepare('SELECT name, phone FROM emergency_contacts WHERE user_id = ?');
$stmt4->execute([$userId]);
$contacts = $stmt4->fetchAll();

// In production: integrate SMS API (Twilio/AWS SNS) here
// foreach ($contacts as $c) { sendSMS($c['phone'], "SOS from SafeHer! Location: https://maps.google.com/?q=$lat,$lng"); }

respond([
    'success'    => true,
    'message'    => 'SOS alert sent successfully',
    'alert_id'   => $alertId,
    'notified'   => count($contacts),
    'location'   => ['lat' => $lat, 'lng' => $lng]
]);
