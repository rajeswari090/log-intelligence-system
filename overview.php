<?php
include "db.php";

$total = $conn->query("SELECT COUNT(*) total FROM logs")->fetch_assoc()['total'];

$err4xx = $conn->query(
    "SELECT COUNT(*) c FROM logs WHERE status_code BETWEEN 400 AND 499"
)->fetch_assoc()['c'];

$err5xx = $conn->query(
    "SELECT COUNT(*) c FROM logs WHERE status_code BETWEEN 500 AND 599"
)->fetch_assoc()['c'];

echo json_encode([
    "totalLogs" => $total,
    "error4xxRate" => round(($err4xx/$total)*100,2),
    "error5xxRate" => round(($err5xx/$total)*100,2)
]);
?>
