<?php
/**
 * MAMOONA — Database Connection Class (PDO MySQL)
 * Supports custom environment variables or standard defaults (localhost / root / blank)
 */

class Database {
    private $host = "127.0.0.1";
    private $port = "3306";
    private $db_name = "velvet_thread_db";
    private $username = "root";
    private $password = "";
    private $conn = null;

    public function __construct() {
        // Allow overriding via environment variables or query param config
        if (getenv('DB_HOST')) $this->host = getenv('DB_HOST');
        if (getenv('DB_PORT')) $this->port = getenv('DB_PORT');
        if (getenv('DB_NAME')) $this->db_name = getenv('DB_NAME');
        if (getenv('DB_USER')) $this->username = getenv('DB_USER');
        if (getenv('DB_PASS')) $this->password = getenv('DB_PASS');
    }

    public function getConnection() {
        $this->conn = null;

        try {
            $dsn = "mysql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name . ";charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];
            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
        } catch(PDOException $e) {
            // Return null if connection cannot be established, allowing fallback handlers
            $this->conn = null;
        }

        return $this->conn;
    }

    public function getRawConnectionWithoutDB() {
        try {
            $dsn = "mysql:host=" . $this->host . ";port=" . $this->port . ";charset=utf8mb4";
            return new PDO($dsn, $this->username, $this->password, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
            ]);
        } catch(PDOException $e) {
            return null;
        }
    }
}

// Global helper for JSON response headers and CORS
function setCorsAndJsonHeaders() {
    header("Access-Control-Allow-Origin: *");
    header("Content-Type: application/json; charset=UTF-8");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
    
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}
