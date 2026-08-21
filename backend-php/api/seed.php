<?php
require_once __DIR__ . '/../config/database.php';
setCorsAndJsonHeaders();

$database = new Database();
$pdoRaw = $database->getRawConnectionWithoutDB();

if (!$pdoRaw) {
    echo json_encode([
        'success' => false,
        'message' => 'Unable to connect to MySQL server. Please verify MySQL is running on 127.0.0.1:3306 (user: root, no password).'
    ], JSON_PRETTY_PRINT);
    exit();
}

try {
    // 1. Run Schema
    $schemaFile = __DIR__ . '/../../database/schema.sql';
    if (!file_exists($schemaFile)) {
        throw new Exception("schema.sql not found at $schemaFile");
    }
    $schemaSql = file_get_contents($schemaFile);
    $pdoRaw->exec($schemaSql);

    // 2. Run Seed
    $seedFile = __DIR__ . '/../../database/seed.sql';
    if (!file_exists($seedFile)) {
        throw new Exception("seed.sql not found at $seedFile");
    }
    $seedSql = file_get_contents($seedFile);
    $pdoRaw->exec($seedSql);

    $db = $database->getConnection();
    $stmt = $db->query("SELECT COUNT(*) as total FROM products");
    $total = $stmt->fetch()['total'];

    echo json_encode([
        'success' => true,
        'message' => "Database 'velvet_thread_db' successfully created and seeded with $total products!",
        'totalProducts' => intval($total)
    ], JSON_PRETTY_PRINT);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database initialization error: ' . $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
