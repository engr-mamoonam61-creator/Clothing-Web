<?php
require_once __DIR__ . '/../config/database.php';
setCorsAndJsonHeaders();

$database = new Database();
$db = $database->getConnection();

$gender     = isset($_GET['gender']) ? trim($_GET['gender']) : '';
$category   = isset($_GET['category']) ? trim($_GET['category']) : '';
$search     = isset($_GET['search']) ? trim($_GET['search']) : '';
$minPrice   = isset($_GET['minPrice']) && is_numeric($_GET['minPrice']) ? floatval($_GET['minPrice']) : null;
$maxPrice   = isset($_GET['maxPrice']) && is_numeric($_GET['maxPrice']) ? floatval($_GET['maxPrice']) : null;
$size       = isset($_GET['size']) ? trim($_GET['size']) : '';
$sort       = isset($_GET['sort']) ? trim($_GET['sort']) : 'featured';
$isFeatured = isset($_GET['isFeatured']) && $_GET['isFeatured'] === 'true';
$isNew      = isset($_GET['isNew']) && $_GET['isNew'] === 'true';
$isBest     = isset($_GET['isBestSeller']) && $_GET['isBestSeller'] === 'true';
$limit      = isset($_GET['limit']) && is_numeric($_GET['limit']) ? intval($_GET['limit']) : null;

$products = [];

if ($db) {
    try {
        $sql = "SELECT p.* FROM products p WHERE 1=1";
        $params = [];

        if ($gender && strtolower($gender) !== 'all') {
            $sql .= " AND LOWER(p.gender) = :gender";
            $params[':gender'] = strtolower($gender);
        }

        if ($category && strtolower($category) !== 'all') {
            $sql .= " AND LOWER(p.category_name) = :category";
            $params[':category'] = strtolower($category);
        }

        if ($minPrice !== null) {
            $sql .= " AND p.price >= :minPrice";
            $params[':minPrice'] = $minPrice;
        }

        if ($maxPrice !== null) {
            $sql .= " AND p.price <= :maxPrice";
            $params[':maxPrice'] = $maxPrice;
        }

        if ($isFeatured) {
            $sql .= " AND p.is_featured = 1";
        }

        if ($isNew) {
            $sql .= " AND p.is_new = 1";
        }

        if ($isBest) {
            $sql .= " AND p.is_best_seller = 1";
        }

        if ($search) {
            $sql .= " AND (LOWER(p.name) LIKE :search OR LOWER(p.description) LIKE :search OR LOWER(p.category_name) LIKE :search OR LOWER(p.fabric) LIKE :search OR LOWER(p.embroidery) LIKE :search)";
            $params[':search'] = '%' . strtolower($search) . '%';
        }

        if ($size && strtolower($size) !== 'all') {
            $sql .= " AND p.id IN (SELECT product_id FROM product_sizes WHERE LOWER(size_name) = :size)";
            $params[':size'] = strtolower($size);
        }

        // Sorting
        switch ($sort) {
            case 'price-asc':
                $sql .= " ORDER BY p.price ASC";
                break;
            case 'price-desc':
                $sql .= " ORDER BY p.price DESC";
                break;
            case 'rating':
                $sql .= " ORDER BY p.rating DESC, p.review_count DESC";
                break;
            case 'newest':
                $sql .= " ORDER BY p.is_new DESC, p.created_at DESC";
                break;
            case 'featured':
            default:
                $sql .= " ORDER BY p.is_featured DESC, p.is_best_seller DESC, p.id ASC";
                break;
        }

        if ($limit !== null && $limit > 0) {
            $sql .= " LIMIT " . $limit;
        }

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        // Fetch colors and sizes for each product
        foreach ($rows as $row) {
            $prodId = $row['id'];

            // Colors
            $colStmt = $db->prepare("SELECT color_name as name, color_hex as hex FROM product_colors WHERE product_id = :id");
            $colStmt->execute([':id' => $prodId]);
            $colors = $colStmt->fetchAll();

            // Sizes
            $szStmt = $db->prepare("SELECT size_name FROM product_sizes WHERE product_id = :id");
            $szStmt->execute([':id' => $prodId]);
            $sizes = array_column($szStmt->fetchAll(), 'size_name');

            $products[] = [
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
                'sizes'         => $sizes
            ];
        }
    } catch (PDOException $e) {
        $products = [];
    }
}

// Fallback to JSON file if database is empty or connection failed
if (empty($products)) {
    $jsonPath = __DIR__ . '/../../database/products.json';
    if (file_exists($jsonPath)) {
        $raw = json_decode(file_get_contents($jsonPath), true);
        if (is_array($raw)) {
            $filtered = $raw;
            if ($gender && strtolower($gender) !== 'all') {
                $filtered = array_filter($filtered, fn($p) => strtolower($p['gender']) === strtolower($gender));
            }
            if ($category && strtolower($category) !== 'all') {
                $filtered = array_filter($filtered, fn($p) => strtolower($p['category']) === strtolower($category));
            }
            if ($minPrice !== null) {
                $filtered = array_filter($filtered, fn($p) => $p['price'] >= $minPrice);
            }
            if ($maxPrice !== null) {
                $filtered = array_filter($filtered, fn($p) => $p['price'] <= $maxPrice);
            }
            if ($isFeatured) {
                $filtered = array_filter($filtered, fn($p) => !empty($p['isFeatured']));
            }
            if ($isNew) {
                $filtered = array_filter($filtered, fn($p) => !empty($p['isNew']));
            }
            if ($isBest) {
                $filtered = array_filter($filtered, fn($p) => !empty($p['isBestSeller']));
            }
            if ($search) {
                $q = strtolower($search);
                $filtered = array_filter($filtered, fn($p) => 
                    str_contains(strtolower($p['name']), $q) || 
                    str_contains(strtolower($p['description']), $q) || 
                    str_contains(strtolower($p['category']), $q) ||
                    str_contains(strtolower($p['fabric'] ?? ''), $q) ||
                    str_contains(strtolower($p['embroidery'] ?? ''), $q)
                );
            }
            if ($size && strtolower($size) !== 'all') {
                $filtered = array_filter($filtered, fn($p) => in_array($size, $p['sizes'] ?? []));
            }

            $products = array_values($filtered);

            // Sorting
            usort($products, function($a, $b) use ($sort) {
                if ($sort === 'price-asc') return $a['price'] <=> $b['price'];
                if ($sort === 'price-desc') return $b['price'] <=> $a['price'];
                if ($sort === 'rating') return ($b['rating'] ?? 0) <=> ($a['rating'] ?? 0);
                if ($sort === 'newest') return (!empty($b['isNew']) ? 1 : 0) <=> (!empty($a['isNew']) ? 1 : 0);
                return (!empty($b['isFeatured']) ? 1 : 0) <=> (!empty($a['isFeatured']) ? 1 : 0);
            });

            if ($limit !== null && $limit > 0) {
                $products = array_slice($products, 0, $limit);
            }
        }
    }
}

echo json_encode([
    'success' => true,
    'count' => count($products),
    'data' => $products
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
