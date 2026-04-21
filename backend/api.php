<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

// ── Connexion MySQL ──────────────────────────────────────────────────
$host = getenv('DB_HOST')     ?: 'localhost';
$db   = getenv('DB_NAME')     ?: 'tictactoe';
$user = getenv('DB_USER')     ?: 'root';
$pass = getenv('DB_PASSWORD') ?: '';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$db;charset=utf8mb4",
        $user, $pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Connexion BD échouée : ' . $e->getMessage()]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// ── GET : récupérer tous les joueurs ────────────────────────────────
if ($method === 'GET' && $action === 'players') {
    $stmt = $pdo->query("SELECT id, name, wins, created_at FROM players ORDER BY wins DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));

// ── GET : leaderboard (top 10) ──────────────────────────────────────
} elseif ($method === 'GET' && $action === 'leaderboard') {
    $stmt = $pdo->query("SELECT name, wins FROM players ORDER BY wins DESC LIMIT 10");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));

// ── POST : enregistrer un pseudo ou une victoire ─────────────────────
} elseif ($method === 'POST') {
    $data   = json_decode(file_get_contents('php://input'), true);
    $action = $data['action'] ?? '';

    // Enregistrer un nouveau pseudo (au démarrage du jeu)
    if ($action === 'register') {
        $name = trim($data['name'] ?? '');
        if (!$name) { echo json_encode(['error' => 'Pseudo vide']); exit; }

        // Si le joueur existe déjà on le retourne simplement
        $stmt = $pdo->prepare("SELECT id, name, wins FROM players WHERE name = :name");
        $stmt->execute([':name' => $name]);
        $existing = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($existing) {
            echo json_encode(['status' => 'exists', 'player' => $existing]);
        } else {
            $stmt = $pdo->prepare("INSERT INTO players (name) VALUES (:name)");
            $stmt->execute([':name' => $name]);
            echo json_encode(['status' => 'created', 'player' => ['id' => $pdo->lastInsertId(), 'name' => $name, 'wins' => 0]]);
        }

    // Sauvegarder une victoire
    } elseif ($action === 'save_win') {
        $name = trim($data['name'] ?? '');
        if (!$name) { echo json_encode(['error' => 'Pseudo vide']); exit; }

        $stmt = $pdo->prepare("UPDATE players SET wins = wins + 1 WHERE name = :name");
        $stmt->execute([':name' => $name]);
        echo json_encode(['status' => 'ok']);
    }
}
