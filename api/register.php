<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = getInput();
$name     = trim($input['name'] ?? '');
$email    = trim($input['email'] ?? '');
$phone    = trim($input['phone'] ?? '');
$password = $input['password'] ?? '';

// Validation
if (!$name || !$email || !$password) {
    respond(['success' => false, 'message' => 'Name, email and password are required'], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(['success' => false, 'message' => 'Invalid email address'], 400);
}
if (strlen($password) < 8) {
    respond(['success' => false, 'message' => 'Password must be at least 8 characters'], 400);
}

$db = getDB();

// Check duplicate email
$stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
$stmt->execute([$email]);
if ($stmt->fetch()) {
    respond(['success' => false, 'message' => 'Email already registered'], 409);
}

// Hash password and insert
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
$stmt = $db->prepare('INSERT INTO users (name, email, phone, password, created_at) VALUES (?, ?, ?, ?, NOW())');
$stmt->execute([$name, $email, $phone, $hash]);
$userId = $db->lastInsertId();

$token = generateJWT($userId);
respond([
    'success' => true,
    'message' => 'Account created successfully',
    'token'   => $token,
    'user'    => ['id' => $userId, 'name' => $name, 'email' => $email, 'phone' => $phone]
]);
