<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input    = getInput();
$email    = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if (!$email || !$password) {
    respond(['success' => false, 'message' => 'Email and password are required'], 400);
}

$db = getDB();
$stmt = $db->prepare('SELECT id, name, email, phone, password FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    respond(['success' => false, 'message' => 'Invalid email or password'], 401);
}

$token = generateJWT($user['id']);
respond([
    'success' => true,
    'message' => 'Login successful',
    'token'   => $token,
    'user'    => ['id' => $user['id'], 'name' => $user['name'], 'email' => $user['email'], 'phone' => $user['phone']]
]);
