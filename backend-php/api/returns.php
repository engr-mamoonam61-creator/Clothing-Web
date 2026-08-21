<?php
require_once __DIR__ . '/../config/database.php';
setCorsAndJsonHeaders();

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid JSON input payload']);
        exit();
    }

    $customerName = trim($input['customerName'] ?? $input['name'] ?? '');
    $contactInfo = trim($input['contactInfo'] ?? $input['email'] ?? $input['phone'] ?? '');
    $orderId = trim($input['orderId'] ?? $input['order_id'] ?? '');
    $purchaseDate = trim($input['purchaseDate'] ?? date('Y-m-d'));
    $reason = trim($input['reason'] ?? '');
    $preferredAction = trim($input['preferredAction'] ?? 'Exchange with same item');
    $comments = trim($input['comments'] ?? '');
    $proofImage = $input['proofImage'] ?? null;
    $proofImageName = $input['proofImageName'] ?? null;

    if (empty($orderId) || empty($reason)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Validation error: Order ID and Reason are required.']);
        exit();
    }

    $refId = 'VT-RET-' . strtoupper(substr(uniqid(), -6));
    $returnRecord = [
        'id' => $refId,
        'referenceId' => $refId,
        'customerName' => $customerName ?: 'Valued Patron',
        'contactInfo' => $contactInfo,
        'orderId' => $orderId,
        'purchaseDate' => $purchaseDate,
        'reason' => $reason,
        'preferredAction' => $preferredAction,
        'comments' => $comments,
        'proofImage' => $proofImage ? (strlen($proofImage) > 200 ? substr($proofImage, 0, 100) . '...[Data Stored]' : $proofImage) : null,
        'proofImageName' => $proofImageName,
        'status' => 'Under Review',
        'createdAt' => date('c')
    ];

    $exchangesFile = __DIR__ . '/../../database/exchanges.json';
    $exchanges = [];
    if (file_exists($exchangesFile)) {
        $exchanges = json_decode(file_get_contents($exchangesFile), true) ?: [];
    }
    array_unshift($exchanges, $returnRecord);
    @file_put_contents($exchangesFile, json_encode($exchanges, JSON_PRETTY_PRINT));

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Your return/exchange request has been submitted successfully. Our team will review your request and contact you shortly.',
        'referenceId' => $refId,
        'data' => $returnRecord
    ]);
    exit();
}

if ($method === 'GET') {
    $query = strtolower(trim($_GET['query'] ?? $_GET['orderId'] ?? ''));
    $exchangesFile = __DIR__ . '/../../database/exchanges.json';
    $exchanges = [];
    if (file_exists($exchangesFile)) {
        $exchanges = json_decode(file_get_contents($exchangesFile), true) ?: [];
    }

    if (empty($query)) {
        echo json_encode(['success' => true, 'data' => $exchanges]);
        exit();
    }

    $matched = array_values(array_filter($exchanges, function($e) use ($query) {
        return (isset($e['orderId']) && stripos($e['orderId'], $query) !== false) ||
               (isset($e['referenceId']) && stripos($e['referenceId'], $query) !== false) ||
               (isset($e['customerName']) && stripos($e['customerName'], $query) !== false);
    }));

    echo json_encode(['success' => true, 'data' => $matched]);
    exit();
}
