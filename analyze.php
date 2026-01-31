<?php
include "db.php";

$sql = "SELECT COUNT(*) c FROM logs 
        WHERE endpoint LIKE '%OR%=%'";

$count = $conn->query($sql)->fetch_assoc()['c'];

echo json_encode([
    "pattern" => "SQL Injection Attempts",
    "count" => $count,
    "risk" => "HIGH",
    "recommendation" => "Enable WAF and input validation"
]);
?>
