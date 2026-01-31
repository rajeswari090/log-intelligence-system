<?php
include "db.php";

$result = $conn->query("
    SELECT ip_address, COUNT(*) cnt
    FROM logs
    GROUP BY ip_address
    ORDER BY cnt DESC
    LIMIT 10
");

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
?>
