<?php
require_once __DIR__ . '/../config/database.php';
setCorsAndJsonHeaders();

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $orderId = isset($_GET['id']) ? trim($_GET['id']) : '';
    if (empty($orderId)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Order ID is required']);
        exit();
    }

    if ($db) {
        try {
            $stmt = $db->prepare("SELECT * FROM orders WHERE order_id = :id LIMIT 1");
            $stmt->execute([':id' => $orderId]);
            $order = $stmt->fetch();

            if ($order) {
                $itemStmt = $db->prepare("SELECT * FROM order_items WHERE order_id = :id");
                $itemStmt->execute([':id' => $orderId]);
                $items = $itemStmt->fetchAll();

                $order['items'] = $items;
                echo json_encode(['success' => true, 'data' => $order]);
                exit();
            }
        } catch (PDOException $e) {
            // fallback
        }
    }

    // Fallback JSON check
    $ordersFile = __DIR__ . '/../../database/orders.json';
    if (file_exists($ordersFile)) {
        $orders = json_decode(file_get_contents($ordersFile), true) ?: [];
        foreach ($orders as $o) {
            if ($o['order_id'] === $orderId || $o['orderId'] === $orderId) {
                echo json_encode(['success' => true, 'data' => $o]);
                exit();
            }
        }
    }

    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Order not found']);
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid JSON input payload']);
        exit();
    }

    $customer = $input['customer'] ?? [];
    $items = $input['items'] ?? [];
    $totalAmount = floatval($input['totalAmount'] ?? $input['total'] ?? 0);
    $subtotal = floatval($input['subtotal'] ?? $totalAmount);
    $discount = floatval($input['discount'] ?? 0);
    $shippingFee = floatval($input['shippingFee'] ?? 0);
    $currency = $input['currency'] ?? 'PKR';
    $paymentMethod = $input['paymentMethod'] ?? 'Cash on Delivery';
    $orderNotes = $input['notes'] ?? $input['orderNotes'] ?? '';

    $name = trim($customer['fullName'] ?? $customer['name'] ?? '');
    $email = trim($customer['email'] ?? '');
    $phone = trim($customer['phone'] ?? '');
    $address = trim($customer['address'] ?? '');
    $city = trim($customer['city'] ?? '');
    $country = trim($customer['country'] ?? 'Pakistan');
    $postalCode = trim($customer['postalCode'] ?? '');

    if (empty($name) || empty($email) || empty($phone) || empty($address) || empty($items)) {
        http_response_code(422);
        echo json_encode([
            'success' => false,
            'message' => 'Validation error: Name, Email, Phone, Address, and Cart Items are required.'
        ]);
        exit();
    }

    $orderId = 'VT-' . strtoupper(substr(uniqid(), -6)) . '-' . rand(100, 999);
    $savedToDb = false;

    if ($db) {
        try {
            $db->beginTransaction();

            $sql = "INSERT INTO orders (
                order_id, customer_name, customer_email, customer_phone, shipping_address, 
                city, country, postal_code, subtotal, discount, shipping_fee, total_amount, 
                currency, payment_method, order_status, order_notes
            ) VALUES (
                :order_id, :name, :email, :phone, :address,
                :city, :country, :postal_code, :subtotal, :discount, :shipping_fee, :total_amount,
                :currency, :payment_method, 'Confirmed', :notes
            )";

            $stmt = $db->prepare($sql);
            $stmt->execute([
                ':order_id'       => $orderId,
                ':name'           => $name,
                ':email'          => $email,
                ':phone'          => $phone,
                ':address'        => $address,
                ':city'           => $city,
                ':country'        => $country,
                ':postal_code'    => $postalCode,
                ':subtotal'       => $subtotal,
                ':discount'       => $discount,
                ':shipping_fee'   => $shippingFee,
                ':total_amount'   => $totalAmount,
                ':currency'       => $currency,
                ':payment_method' => $paymentMethod,
                ':notes'          => $orderNotes
            ]);

            $itemSql = "INSERT INTO order_items (
                order_id, product_id, product_name, selected_size, selected_color, unit_price, quantity, subtotal, product_image
            ) VALUES (
                :order_id, :product_id, :product_name, :selected_size, :selected_color, :unit_price, :quantity, :subtotal, :product_image
            )";
            $itemStmt = $db->prepare($itemSql);

            foreach ($items as $it) {
                $prod = $it['product'] ?? $it;
                $pId = $prod['id'] ?? 'unknown';
                $pName = $prod['name'] ?? 'Luxury Couture Piece';
                $pSize = $it['selectedSize'] ?? $it['size'] ?? 'Standard';
                $pColor = $it['selectedColor'] ?? $it['color'] ?? 'Standard';
                $pPrice = floatval($prod['price'] ?? $it['price'] ?? 0);
                $pQty = intval($it['quantity'] ?? $it['qty'] ?? 1);
                $pSub = $pPrice * $pQty;
                $pImg = $prod['image'] ?? '';

                $itemStmt->execute([
                    ':order_id'       => $orderId,
                    ':product_id'     => $pId,
                    ':product_name'   => $pName,
                    ':selected_size'  => $pSize,
                    ':selected_color' => $pColor,
                    ':unit_price'     => $pPrice,
                    ':quantity'       => $pQty,
                    ':subtotal'       => $pSub,
                    ':product_image'  => $pImg
                ]);
            }

            $db->commit();
            $savedToDb = true;
        } catch (PDOException $e) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            $savedToDb = false;
        }
    }

    // Always ensure persistent fallback log in JSON file
    $ordersFile = __DIR__ . '/../../database/orders.json';
    $existing = file_exists($ordersFile) ? (json_decode(file_get_contents($ordersFile), true) ?: []) : [];
    $orderRecord = [
        'order_id'        => $orderId,
        'customer'        => [
            'name'        => $name,
            'email'       => $email,
            'phone'       => $phone,
            'address'     => $address,
            'city'        => $city,
            'country'     => $country,
            'postal_code' => $postalCode
        ],
        'items'           => $items,
        'subtotal'        => $subtotal,
        'discount'        => $discount,
        'shippingFee'     => $shippingFee,
        'totalAmount'     => $totalAmount,
        'currency'        => $currency,
        'paymentMethod'   => $paymentMethod,
        'orderStatus'     => 'Confirmed',
        'createdAt'       => date('c'),
        'database_saved'  => $savedToDb
    ];
    array_unshift($existing, $orderRecord);
    file_put_contents($ordersFile, json_encode($existing, JSON_PRETTY_PRINT));

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Thank you! Your haute couture order has been confirmed.',
        'orderId' => $orderId,
        'data'    => $orderRecord
    ], JSON_PRETTY_PRINT);
    exit();
}

http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed']);
