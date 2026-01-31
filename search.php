<?php
include "db.php";
$q = strtolower($_GET['query']);

if (strpos($q, "500") !== false) {
    $sql = "SELECT * FROM logs 
            WHERE status_code BETWEEN 500 AND 599 
            ORDER BY log_time DESC LIMIT 50";
}
elseif (strpos($q, "suspicious") !== false) {
    $sql = "SELECT * FROM logs 
            WHERE endpoint LIKE '%login%' 
            AND status_code=401";
}
else {
    $sql = "SELECT * FROM logs LIMIT 20";
}

$result = $conn->query($sql);
$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
?>
