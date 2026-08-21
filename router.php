<?php
/**
 * MAMOONA — Development Server Router
 * Enables zero-config local server running via: php -S localhost:8000
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Serve static assets from /public/ directory if found
if ($uri !== '/' && file_exists(__DIR__ . '/public' . $uri)) {
    return false;
}

// Route PHP API endpoints in /api/ to backend-php/api/
if (str_starts_with($uri, '/api/')) {
    $apiPath = __DIR__ . '/backend-php' . $uri;
    if (file_exists($apiPath)) {
        require_once $apiPath;
        exit;
    }
    // Handle query parameter based PHP API files
    $cleanUri = explode('?', $uri)[0];
    if (file_exists(__DIR__ . '/backend-php' . $cleanUri)) {
        require_once __DIR__ . '/backend-php' . $cleanUri;
        exit;
    }
}

// Route HTML pages in /public/
$htmlPath = __DIR__ . '/public' . $uri;
if (file_exists($htmlPath) && is_file($htmlPath)) {
    readfile($htmlPath);
    exit;
}

// Default fallback to homepage
require_once __DIR__ . '/public/index.html';
