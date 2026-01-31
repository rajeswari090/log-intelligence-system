<?php
include "db.php";

$result = $conn->query("
    SELECT endpoint, COUNT(*) cnt
    FROM logs
    GROUP BY endpoint
    ORDER BY cnt DESC
    LIMIT 10
");

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
?>
