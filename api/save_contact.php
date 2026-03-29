<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$userId = getAuthUser();
$input  = getInput();
$name     = trim($input['name'] ?? '');
$phone    = trim($input['phone'] ?? '');
$relation = trim($input['relation'] ?? 'Other');

if (!$name || !$phone) {
    respond(['success' => false, 'message' => 'Name and phone are required'], 400);
}

$db = getDB();
$stmt = $db->prepare('INSERT INTO emergency_contacts (user_id, name, phone, relation) VALUES (?, ?, ?, ?)');
$stmt->execute([$userId, $name, $phone, $relation]);
$id = $db->lastInsertId();

respond(['success' => true, 'message' => 'Contact saved', 'id' => $id]);
