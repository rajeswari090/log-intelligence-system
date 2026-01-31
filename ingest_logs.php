<?php
$conn = new mysqli("localhost", "root", "", "log_intelligence");

$files = [
    "ASA_access_log.txt",
    "ASA_access_log_Jul95.txt"
];

foreach ($files as $filename) {

    $handle = fopen($filename, "r");

    while (($line = fgets($handle)) !== false) {

        preg_match('/(\S+) - - \[(.*?)\] "(GET|POST) (\S+) .*?" (\d+) .*?"(.*?)"/',
            $line, $matches);

        if ($matches) {
            $ip = $matches[1];
            $time = date("Y-m-d H:i:s", strtotime($matches[2]));
            $method = $matches[3];
            $endpoint = $matches[4];
            $status = $matches[5];
            $agent = $matches[6];

            $conn->query("INSERT INTO logs 
                (log_time, ip_address, method, endpoint, status_code, user_agent)
                VALUES 
                ('$time','$ip','$method','$endpoint','$status','$agent')");
        }
    }

    fclose($handle);
}

echo "Processed all log files successfully";
?>
