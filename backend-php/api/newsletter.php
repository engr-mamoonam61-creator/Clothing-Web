<?php
require_once __DIR__ . '/../config/database.php';
setCorsAndJsonHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$email = trim($input['email'] ?? '');

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Please provide a valid email address.']);
    exit();
}

$database = new Database();
$db = $database->getConnection();
$savedDb = false;

if ($db) {
    try {
        $stmt = $db->prepare("INSERT INTO newsletter_subscribers (email, promo_code_issued) VALUES (:email, 'VELVET10') ON DUPLICATE KEY UPDATE status='Active'");
        $stmt->execute([':email' => $email]);
        $savedDb = true;
    } catch (PDOException $e) {
        $savedDb = false;
    }
}

// Fallback JSON
$subFile = __DIR__ . '/../../database/newsletter.json';
$subscribers = file_exists($subFile) ? (json_decode(file_get_contents($subFile), true) ?: []) : [];
if (!in_array($email, $subscribers)) {
    $subscribers[] = $email;
    file_put_contents($subFile, json_encode($subscribers, JSON_PRETTY_PRINT));
}

echo json_encode([
    'success'   => true,
    'message'   => 'Welcome to the Mamoona VIP Atelier! Your 10% welcome coupon is ready.',
    'promoCode' => 'VELVET10'
], JSON_PRETTY_PRINT);
