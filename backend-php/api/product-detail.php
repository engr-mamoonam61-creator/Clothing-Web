<?php
require_once __DIR__ . '/../config/database.php';
setCorsAndJsonHeaders();

$id = isset($_GET['id']) ? trim($_GET['id']) : '';

if (empty($id)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Product ID is required']);
    exit();
}

$database = new Database();
$db = $database->getConnection();
$product = null;

if ($db) {
    try {
        $stmt = $db->prepare("SELECT * FROM products WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();

        if ($row) {
            // Colors
            $colStmt = $db->prepare("SELECT color_name as name, color_hex as hex FROM product_colors WHERE product_id = :id");
            $colStmt->execute([':id' => $id]);
            $colors = $colStmt->fetchAll();

            // Sizes
            $szStmt = $db->prepare("SELECT size_name FROM product_sizes WHERE product_id = :id");
            $szStmt->execute([':id' => $id]);
            $sizes = array_column($szStmt->fetchAll(), 'size_name');

            // Reviews
            $revStmt = $db->prepare("SELECT id, author, rating, comment, verified, review_date as date FROM product_reviews WHERE product_id = :id ORDER BY created_at DESC");
            $revStmt->execute([':id' => $id]);
            $reviews = $revStmt->fetchAll();

            $product = [
                'id'            => $row['id'],
                'gender'        => $row['gender'],
                'name'          => $row['name'],
                'category'      => $row['category_name'],
                'price'         => floatval($row['price']),
                'originalPrice' => $row['original_price'] !== null ? floatval($row['original_price']) : null,
                'description'   => $row['description'],
                'fabric'        => $row['fabric'],
                'embroidery'    => $row['embroidery'],
                'image'         => $row['image'],
                'secondaryImage'=> $row['secondary_image'],
                'isNew'         => boolval($row['is_new']),
                'isFeatured'    => boolval($row['is_featured']),
                'isBestSeller'  => boolval($row['is_best_seller']),
                'rating'        => floatval($row['rating']),
                'reviewCount'   => intval($row['review_count']),
                'sku'           => $row['sku'],
                'stock'         => intval($row['stock']),
                'colors'        => $colors,
                'sizes'         => $sizes,
                'reviews'       => $reviews
            ];
        }
    } catch (PDOException $e) {
        $product = null;
    }
}

// Fallback to JSON
if (!$product) {
    $jsonPath = __DIR__ . '/../../database/products.json';
    if (file_exists($jsonPath)) {
        $raw = json_decode(file_get_contents($jsonPath), true);
        if (is_array($raw)) {
            foreach ($raw as $p) {
                if ($p['id'] === $id) {
                    $product = $p;
                    break;
                }
            }
        }
    }
}

if ($product) {
    echo json_encode(['success' => true, 'data' => $product], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Product not found']);
}
