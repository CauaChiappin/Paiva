-- Execute este script no MySQL para corrigir textos com acentuacao
-- e padronizar o banco em UTF-8 completo.

ALTER DATABASE techrent_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

ALTER TABLE usuarios
  CONVERT TO CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Corrige registros ja corrompidos por leitura/escrita com charset errado.
UPDATE usuarios
SET nome = CONVERT(CAST(CONVERT(nome USING latin1) AS BINARY) USING utf8mb4)
WHERE nome REGEXP 'Ã|Â|Õ|ã|ç';

UPDATE usuarios
SET email = CONVERT(CAST(CONVERT(email USING latin1) AS BINARY) USING utf8mb4)
WHERE email REGEXP 'Ã|Â|Õ|ã|ç';
