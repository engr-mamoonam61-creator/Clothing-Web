<?php
require_once __DIR__ . '/config/database.php';
setCorsAndJsonHeaders();

$database = new Database();
$db = $database->getConnection();

echo json_encode([
    'brand'       => 'MAMOONA — Haute Couture & Fine Pret',
    'service'     => 'PHP + MySQL REST API Backend Engine',
    'version'     => '2.0.0',
    'database'    => $db ? 'Connected (MySQL)' : 'JSON Fallback Mode',
    'endpoints'   => [
        'GET  /api/products.php'       => 'Filter & search 60 luxury products (gender, category, price, size, sort, search)',
        'GET  /api/product-detail.php'  => 'Get single product by id with colors, sizes, and reviews',
        'POST /api/orders.php'          => 'Create new luxury order with transaction safety',
        'GET  /api/orders.php?id=...'   => 'Retrieve order status & invoice breakdown',
        'POST /api/newsletter.php'      => 'Subscribe to VIP newsletter & receive VELVET10 coupon',
        'POST /api/contact.php'         => 'Submit concierge inquiries',
        'GET  /api/seed.php'            => 'Auto-initialize database & seed 60 products'
    ]
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
