-- ─────────────────────────────────────────────────────────────
-- Base de données Tic Tac Toe
-- Importer via phpMyAdmin ou :
-- mysql -u root -p tictactoe < tictactoe.sql
-- ─────────────────────────────────────────────────────────────

CREATE DATABASE IF NOT EXISTS tictactoe
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tictactoe;

-- Table des joueurs
CREATE TABLE IF NOT EXISTS players (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(50)  NOT NULL UNIQUE,  -- pseudo unique
    wins       INT          NOT NULL DEFAULT 0,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Quelques joueurs d'exemple
INSERT INTO players (name, wins) VALUES
  ('Shadow',  5),
  ('Lucie',   3),
  ('Neo',     7),
  ('Sakura',  2);
