<?php
header("Content-Type: application/json; charset=UTF-8");
include('condb.php');

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents("php://input"), true);

function fetchTable($conn, $sql) {
    $stmt = sqlsrv_query($conn, $sql);
    $rows = [];
    if ($stmt) {
        while ($r = sqlsrv_fetch_array($stmt, SQLSRV_FETCH_ASSOC)) {
            $rows[] = $r;
        }
    }
    return $rows;
}

if ($action === 'load_all') {
    $routes = fetchTable($conn, "SELECT * FROM DELIVERY_ROUTE");
    foreach ($routes as &$rt) {
        $rp = fetchTable($conn, "SELECT Tracking_Number FROM ROUTE_PARCEL WHERE Route_ID = '" . $rt['Route_ID'] . "'");
        $rt['Parcels'] = array_column($rp, 'Tracking_Number');
    }
    echo json_encode([
        "status" => "success",
        "branches" => fetchTable($conn, "SELECT * FROM BRANCH"),
        "customers" => fetchTable($conn, "SELECT * FROM CUSTOMER"),
        "employees" => fetchTable($conn, "SELECT * FROM EMPLOYEE"),
        "drivers" => fetchTable($conn, "SELECT * FROM DRIVER"),
        "vehicles" => fetchTable($conn, "SELECT * FROM VEHICLE"),
        "users" => fetchTable($conn, "SELECT * FROM [USER]"),
        "parcels" => fetchTable($conn, "SELECT * FROM PARCEL ORDER BY Created_At DESC"),
        "routes" => $routes,
        "trackingEvents" => fetchTable($conn, "SELECT * FROM TRACKING_EVENT ORDER BY Event_No ASC")
    ]);
    exit;
}

if ($action === 'register' && $input) {
    $r1 = sqlsrv_query($conn, "INSERT INTO CUSTOMER (Customer_ID, Name, Phone, Email) VALUES (?, ?, ?, ?)", [$input['Customer_ID'], $input['Name'], $input['Phone'], $input['Email']]);
    $r2 = sqlsrv_query($conn, "INSERT INTO [USER] (User_ID, Username, Password_Hash, Role, Ref_ID, Full_Name) VALUES (?, ?, ?, 'CUSTOMER', ?, ?)", [$input['User_ID'], $input['Phone'], $input['Password_Hash'], $input['Customer_ID'], $input['Full_Name']]);
    echo json_encode(["status" => ($r1 && $r2) ? "success" : "error", "errors" => sqlsrv_errors()]);
    exit;
}

if ($action === 'save_customer' && $input) {
    if (!empty($input['isEdit'])) {
        $r = sqlsrv_query($conn, "UPDATE CUSTOMER SET Name=?, Phone=?, Email=? WHERE Customer_ID=?", [$input['Name'], $input['Phone'], $input['Email'], $input['Customer_ID']]);
    } else {
        $r = sqlsrv_query($conn, "INSERT INTO CUSTOMER (Customer_ID, Name, Phone, Email) VALUES (?, ?, ?, ?)", [$input['Customer_ID'], $input['Name'], $input['Phone'], $input['Email']]);
    }
    echo json_encode(["status" => $r ? "success" : "error"]);
    exit;
}

if ($action === 'delete_customer' && $input) {
    $r = sqlsrv_query($conn, "DELETE FROM CUSTOMER WHERE Customer_ID=?", [$input['Customer_ID']]);
    echo json_encode(["status" => $r ? "success" : "error"]);
    exit;
}

if ($action === 'add_parcel' && $input) {
    $r1 = sqlsrv_query($conn, "INSERT INTO PARCEL (Tracking_Number, Customer_ID, Origin_Branch_ID, Destination_Branch_ID, Receiver_Name, Receiver_Phone, Receiver_Address, Weight, Shipping_Cost, Current_Status, Created_At) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Parcel Received', ?)",
        [$input['Tracking_Number'], $input['Customer_ID'], $input['Origin_Branch_ID'], $input['Destination_Branch_ID'], $input['Receiver_Name'], $input['Receiver_Phone'], $input['Receiver_Address'], $input['Weight'], $input['Shipping_Cost'], $input['Created_At']]);
    $r2 = sqlsrv_query($conn, "INSERT INTO TRACKING_EVENT (Tracking_Number, Event_No, Status, Location, Note, Event_Time) VALUES (?, 1, 'Parcel Received', ?, N'รับพัสดุเข้าระบบเรียบร้อย', ?)",
        [$input['Tracking_Number'], $input['Origin_Branch_ID'], date('Y-m-d H:i')]);
    echo json_encode(["status" => ($r1 && $r2) ? "success" : "error", "errors" => sqlsrv_errors()]);
    exit;
}

if ($action === 'update_status' && $input) {
    $r1 = sqlsrv_query($conn, "UPDATE PARCEL SET Current_Status = ? WHERE Tracking_Number = ?", [$input['Status'], $input['Tracking_Number']]);
    $r2 = sqlsrv_query($conn, "INSERT INTO TRACKING_EVENT (Tracking_Number, Event_No, Status, Location, Note, Event_Time) VALUES (?, ?, ?, ?, ?, ?)",
        [$input['Tracking_Number'], $input['Event_No'], $input['Status'], $input['Location'], $input['Note'], date('Y-m-d H:i')]);
    echo json_encode(["status" => ($r1 && $r2) ? "success" : "error"]);
    exit;
}
?>
