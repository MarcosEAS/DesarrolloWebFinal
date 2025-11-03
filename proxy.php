<?php
// Simple PHP proxy to avoid CORS issues when calling the remote API from the browser.
// Place this file on a server with PHP enabled (e.g., local Apache or PHP built-in server).

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$base = 'https://pycsoftwaremx.com/david/rest_api_alu_materias_daw/api';
$action = $_GET['action'] ?? 'list';

function post_json($url, $data) {
    $opts = [
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\n",
            'content' => json_encode($data),
            'ignore_errors' => true,
        ]
    ];
    $ctx = stream_context_create($opts);
    return file_get_contents($url, false, $ctx);
}

switch ($action) {
    case 'list':
        $url = $base . '/lista_planes_materias.php';
        $json = file_get_contents($url);
        header('Content-Type: application/json');
        echo $json;
        break;
    case 'search':
        $cve_plan = $_GET['cve_plan'] ?? '';
        $clave = $_GET['clave'] ?? '';
        $url = $base . '/busca_plan_materia.php?cve_plan=' . urlencode($cve_plan) . '&clave=' . urlencode($clave);
        $res = @file_get_contents($url);
        header('Content-Type: text/plain; charset=utf-8');
        echo $res === false ? 'Error al buscar.' : $res;
        break;
    case 'create':
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $url = $base . '/create_materia.php';
        $res = post_json($url, $data);
        header('Content-Type: text/plain; charset=utf-8');
        echo $res;
        break;
    case 'update':
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $url = $base . '/update_materia.php';
        $res = post_json($url, $data);
        header('Content-Type: text/plain; charset=utf-8');
        echo $res;
        break;
    case 'delete':
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $url = $base . '/delete_materia.php';
        $res = post_json($url, $data);
        header('Content-Type: text/plain; charset=utf-8');
        echo $res;
        break;
    default:
        http_response_code(400);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Acción no válida';
}
