// =============================================
// CONFIGURACAO DA CONEXAO COM O BANCO DE DADOS
// =============================================
// O mysql2 e usado por ter suporte a Promises (async/await),
// o que facilita muito o codigo assincrono no Node.js.

const mysql = require('mysql2/promise');

// Cria um "pool" de conexoes.
// Um pool reutiliza conexoes abertas ao inves de abrir uma nova a cada query,
// o que e mais eficiente e evita sobrecarregar o banco.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',

  // Numero maximo de conexoes simultaneas no pool
  connectionLimit: 10,

  // Retorna valores numericos como numeros JS (nao como strings)
  typeCast: true,
});

module.exports = pool;
