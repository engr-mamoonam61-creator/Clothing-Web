<?php
require_once __DIR__ . '/../config/database.php';
setCorsAndJsonHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);

$name = trim($input['name'] ?? '');
$email = trim($input['email'] ?? '');
$phone = trim($input['phone'] ?? '');
$subject = trim($input['subject'] ?? 'General Atelier Inquiry');
$message = trim($input['message'] ?? '');

if (empty($name) || empty($email) || empty($message)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Name, email, and message are required.']);
    exit();
}

$database = new Database();
$db = $database->getConnection();
$savedDb = false;

if ($db) {
    try {
        $stmt = $db->prepare("INSERT INTO contact_inquiries (name, email, phone, subject, message) VALUES (:name, :email, :phone, :subject, :message)");
        $stmt->execute([
            ':name'    => $name,
            ':email'   => $email,
            ':phone'   => $phone,
            ':subject' => $subject,
            ':message' => $message
        ]);
        $savedDb = true;
    } catch (PDOException $e) {
        $savedDb = false;
    }
}

// Fallback JSON
$contactFile = __DIR__ . '/../../database/contact.json';
$inquiries = file_exists($contactFile) ? (json_decode(file_get_contents($contactFile), true) ?: []) : [];
$inquiries[] = [
    'id'        => uniqid('inq_'),
    'name'      => $name,
    'email'     => $email,
    'phone'     => $phone,
    'subject'   => $subject,
    'message'   => $message,
    'createdAt' => date('c')
];
file_put_contents($contactFile, json_encode($inquiries, JSON_PRETTY_PRINT));

echo json_encode([
    'success' => true,
    'message' => 'Thank you for contacting MAMOONA Concierge. A fashion consultant will attend to your request within 24 hours.'
], JSON_PRETTY_PRINT);
