<?php
header("Content-Type: application/json; charset=UTF-8");
$host = "localhost";
$db_name = "parcel_tracking_db";
$username = "root";
$password = "";

try {
    $conn = new PDO("mysql:host=$host;dbname=$db_name;charset=utf8mb4", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Connection failed: " . $e->getMessage()]);
    exit;
}

// ตัวอย่าง API ค้นหาพัสดุแบบป้องกัน SQL Injection
if (isset($_GET['action']) && $_GET['action'] === 'track') {
    $track_no = trim($_GET['tracking_number'] ?? '');
    $stmt = $conn->prepare("SELECT * FROM PARCEL WHERE Tracking_Number = :track_no");
    $stmt->bindParam(':track_no', $track_no, PDO::PARAM_STR);
    $stmt->execute();
    $parcel = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($parcel) {
        $stmtHist = $conn->prepare("SELECT * FROM TRACKING_EVENT WHERE Tracking_Number = :track_no ORDER BY Event_No DESC");
        $stmtHist->bindParam(':track_no', $track_no, PDO::PARAM_STR);
        $stmtHist->execute();
        $events = $stmtHist->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => "success", "parcel" => $parcel, "events" => $events]);
    } else {
        echo json_encode(["status" => "not_found", "message" => "ไม่พบหมายเลขพัสดุ"]);
    }
}
?>