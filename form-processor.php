<?php
/**
 * MAC Government Contracting - Form Processing Script
 * Simple PHP script to handle lead capture and consultation form submissions
 * Stores data in JSON files for easy retrieval
 * Optimized for Railway deployment
 */

// Enable CORS for JavaScript requests
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Load environment variables if .env file exists
if (file_exists('.env')) {
    $env = parse_ini_file('.env');
    foreach ($env as $key => $value) {
        $_ENV[$key] = $value;
    }
}

// Set error reporting based on environment
if (isset($_ENV['APP_DEBUG']) && $_ENV['APP_DEBUG'] === 'true') {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(0);
    ini_set('display_errors', 0);
}

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST requests for form submissions
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

// Get the POST data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Validate that we have data
if (!$data) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'No data received']);
    exit();
}

// Determine the form type based on the source field
$formType = $data['source'] ?? 'unknown';

try {
    switch ($formType) {
        case 'lead_capture_form':
            $result = processLeadCapture($data);
            break;
        case 'chatbot_consultation':
            $result = processConsultation($data);
            break;
        default:
            throw new Exception('Unknown form type: ' . $formType);
    }
    
    echo json_encode($result);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

/**
 * Process lead capture form submissions
 */
function processLeadCapture($data) {
    // Validate required fields
    if (empty($data['name']) || empty($data['email'])) {
        throw new Exception('Name and email are required');
    }
    
    // Validate email format
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email format');
    }
    
    // Sanitize data
    $leadData = [
        'id' => generateId(),
        'name' => sanitizeString($data['name']),
        'email' => sanitizeEmail($data['email']),
        'phone' => sanitizeString($data['phone'] ?? ''),
        'timestamp' => date('Y-m-d H:i:s'),
        'ip_address' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
        'source' => 'lead_capture_form',
        'status' => 'new'
    ];
    
    // Save to leads file
    saveToFile('leads.json', $leadData);
    
    // Send notification email (optional - implement if needed)
    // sendLeadNotification($leadData);
    
    return [
        'success' => true, 
        'message' => 'Lead captured successfully',
        'lead_id' => $leadData['id']
    ];
}

/**
 * Process consultation request from chatbot
 */
function processConsultation($data) {
    // Validate required fields
    if (empty($data['name']) || empty($data['email'])) {
        throw new Exception('Name and email are required');
    }
    
    // Validate email format
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email format');
    }
    
    // Sanitize data
    $consultationData = [
        'id' => generateId(),
        'name' => sanitizeString($data['name']),
        'email' => sanitizeEmail($data['email']),
        'phone' => sanitizeString($data['phone'] ?? ''),
        'message' => sanitizeString($data['message'] ?? ''),
        'qualification_answers' => $data['qualificationAnswers'] ?? [],
        'timestamp' => date('Y-m-d H:i:s'),
        'ip_address' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
        'source' => 'chatbot_consultation',
        'status' => 'new'
    ];
    
    // Save to consultations file
    saveToFile('consultations.json', $consultationData);
    
    // Send notification email (optional - implement if needed)
    // sendConsultationNotification($consultationData);
    
    return [
        'success' => true, 
        'message' => 'Consultation request submitted successfully',
        'consultation_id' => $consultationData['id']
    ];
}

/**
 * Save data to JSON file
 */
function saveToFile($filename, $data) {
    $filepath = __DIR__ . '/data/' . $filename;
    
    // Create data directory if it doesn't exist
    if (!is_dir(dirname($filepath))) {
        mkdir(dirname($filepath), 0755, true);
    }
    
    // Load existing data
    $existingData = [];
    if (file_exists($filepath)) {
        $existingContent = file_get_contents($filepath);
        $existingData = json_decode($existingContent, true) ?: [];
    }
    
    // Add new data
    $existingData[] = $data;
    
    // Save back to file
    $result = file_put_contents($filepath, json_encode($existingData, JSON_PRETTY_PRINT));
    
    if ($result === false) {
        throw new Exception('Failed to save data to file: ' . $filename);
    }
    
    return true;
}

/**
 * Generate a unique ID
 */
function generateId() {
    return uniqid('mac_', true);
}

/**
 * Sanitize string input
 */
function sanitizeString($input) {
    return trim(htmlspecialchars(strip_tags($input), ENT_QUOTES, 'UTF-8'));
}

/**
 * Sanitize email input
 */
function sanitizeEmail($email) {
    return filter_var(trim($email), FILTER_SANITIZE_EMAIL);
}

/**
 * Optional: Send email notification for new leads
 */
function sendLeadNotification($leadData) {
    // Implement email sending logic here
    // You could use PHPMailer, mail() function, or an email service API
    
    $to = 'mac@contractmac.com'; // Replace with actual email
    $subject = 'New Lead Captured - MAC Government Contracting';
    $message = "New lead captured:\n\n";
    $message .= "Name: " . $leadData['name'] . "\n";
    $message .= "Email: " . $leadData['email'] . "\n";
    $message .= "Phone: " . $leadData['phone'] . "\n";
    $message .= "Timestamp: " . $leadData['timestamp'] . "\n";
    
    // Uncomment to actually send email
    // mail($to, $subject, $message);
}

/**
 * Optional: Send email notification for new consultation requests
 */
function sendConsultationNotification($consultationData) {
    // Implement email sending logic here
    
    $to = 'mac@contractmac.com'; // Replace with actual email
    $subject = 'New Consultation Request - MAC Government Contracting';
    $message = "New consultation request:\n\n";
    $message .= "Name: " . $consultationData['name'] . "\n";
    $message .= "Email: " . $consultationData['email'] . "\n";
    $message .= "Phone: " . $consultationData['phone'] . "\n";
    $message .= "Message: " . $consultationData['message'] . "\n";
    $message .= "Qualification Answers: " . json_encode($consultationData['qualification_answers'], JSON_PRETTY_PRINT) . "\n";
    $message .= "Timestamp: " . $consultationData['timestamp'] . "\n";
    
    // Uncomment to actually send email
    // mail($to, $subject, $message);
}

/**
 * Optional: Get stored leads (for admin panel)
 */
function getLeads() {
    $filepath = __DIR__ . '/data/leads.json';
    if (!file_exists($filepath)) {
        return [];
    }
    
    $content = file_get_contents($filepath);
    return json_decode($content, true) ?: [];
}

/**
 * Optional: Get stored consultations (for admin panel)
 */
function getConsultations() {
    $filepath = __DIR__ . '/data/consultations.json';
    if (!file_exists($filepath)) {
        return [];
    }
    
    $content = file_get_contents($filepath);
    return json_decode($content, true) ?: [];
}
?>
