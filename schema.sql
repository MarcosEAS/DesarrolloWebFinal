-- MySQL schema for planes y materias
-- Ajuste nombres/tipos según sus necesidades.

CREATE DATABASE IF NOT EXISTS daw_materias
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_spanish_ci;

USE daw_materias;

CREATE TABLE IF NOT EXISTS materias (
  cve_plan   INT          NOT NULL,
  grado      VARCHAR(10)  NOT NULL DEFAULT '',
  clave      INT          NOT NULL,
  materia    VARCHAR(255) NOT NULL DEFAULT '',
  horas_prac INT          NULL,
  horas_teo  INT          NULL,
  creditos   INT          NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (cve_plan, clave),
  KEY idx_grado (grado),
  KEY idx_materia (materia)
) ENGINE=InnoDB;

-- Datos de ejemplo (coincidentes con el API de demostración)
INSERT INTO materias (cve_plan, grado, clave, materia, horas_prac, horas_teo, creditos) VALUES
(666, '5', 202516, 'BOLITAS Y PALITOS', 5, 0, 5)
ON DUPLICATE KEY UPDATE materia=VALUES(materia);

INSERT INTO materias (cve_plan, grado, clave, materia, horas_prac, horas_teo, creditos) VALUES
(666, '5', 202517, 'BOLITAS Y PALITOS', 5, 0, 5)
ON DUPLICATE KEY UPDATE materia=VALUES(materia);

-- Consultas frecuentes
-- Buscar una materia específica
-- SELECT * FROM materias WHERE cve_plan = 666 AND clave = 666666;
-- Listar todas paginado
-- SELECT * FROM materias ORDER BY cve_plan, clave LIMIT 50 OFFSET 0;
