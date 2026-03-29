<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$userId = getAuthUser();
$lat = floatval($_POST['latitude'] ?? 0);
$lng = floatval($_POST['longitude'] ?? 0);

$uploadDir = '../uploads/evidence/' . $userId . '/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$audioFile = null;
$imageFile = null;

// Handle audio upload
if (!empty($_FILES['audio_file']) && $_FILES['audio_file']['error'] === UPLOAD_ERR_OK) {
    $ext = pathinfo($_FILES['audio_file']['name'], PATHINFO_EXTENSION);
    $allowed = ['webm', 'mp3', 'ogg', 'wav', 'm4a'];
    if (in_array(strtolower($ext), $allowed)) {
        $filename = 'audio_' . time() . '_' . uniqid() . '.' . $ext;
        if (move_uploaded_file($_FILES['audio_file']['tmp_name'], $uploadDir . $filename)) {
            $audioFile = 'uploads/evidence/' . $userId . '/' . $filename;
        }
    }
}

// Handle image upload
if (!empty($_FILES['image_file']) && $_FILES['image_file']['error'] === UPLOAD_ERR_OK) {
    $ext = pathinfo($_FILES['image_file']['name'], PATHINFO_EXTENSION);
    $allowed = ['jpg', 'jpeg', 'png', 'webp'];
    if (in_array(strtolower($ext), $allowed)) {
        $filename = 'img_' . time() . '_' . uniqid() . '.' . $ext;
        if (move_uploaded_file($_FILES['image_file']['tmp_name'], $uploadDir . $filename)) {
            $imageFile = 'uploads/evidence/' . $userId . '/' . $filename;
        }
    }
}

if (!$audioFile && !$imageFile) {
    respond(['success' => false, 'message' => 'No valid file uploaded'], 400);
}

$db = getDB();
$stmt = $db->prepare('INSERT INTO evidence_records (user_id, audio_file, image_file, latitude, longitude, timestamp) VALUES (?, ?, ?, ?, ?, NOW())');
$stmt->execute([$userId, $audioFile, $imageFile, $lat ?: null, $lng ?: null]);
$id = $db->lastInsertId();

respond(['success' => true, 'message' => 'Evidence saved', 'id' => $id, 'audio' => $audioFile, 'image' => $imageFile]);
