<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$userId = getAuthUser();
$db = getDB();
$stmt = $db->prepare('SELECT id, name, phone, relation FROM emergency_contacts WHERE user_id = ? ORDER BY id DESC');
$stmt->execute([$userId]);
$contacts = $stmt->fetchAll();

respond(['success' => true, 'contacts' => $contacts]);
