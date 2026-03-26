// =============================================
// CONTROLLER DE AUTENTICAÇÃO
// =============================================
// TODO (alunos): implementar as funções registro e login.
//
// Dicas:
//   - Use bcryptjs para criptografar a senha antes de salvar (registro)
//   - Use bcryptjs para comparar a senha no login (bcrypt.compare)
//   - Use jsonwebtoken (jwt.sign) para gerar o token após login bem-sucedido
//   - O payload do token deve ter: id, nome, email, nivel_acesso
//   - NUNCA coloque a senha no payload do token!

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');


// POST /auth/registro - cria um novo usuário
const registro = async (req, res) => {
  // TODO


  const { nome, email, senha, nivel_acesso = 'cliente' } = req.body;


  if (!nome || !email || !senha) {
    return res.status(400).json({ mensagem: 'nome, email e senha são obrigatórios.' });
  }


  if (!['cliente', 'admin', 'tecnico'].includes(nivel_acesso)) {
    return res.status(400).json({ mensagem: 'nivel_acesso inválido. Use cliente, admin ou tecnico.' });
  }


  try {
    const [existentes] = await db.execute('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existentes.length > 0) {
      return res.status(409).json({ mensagem: 'Email já cadastrado.' });
    }


    const hash = await bcrypt.hash(senha, 10);


    const [resultado] = await db.execute(
      'INSERT INTO usuarios (nome, email, senha, nivel_acesso) VALUES (?, ?, ?, ?)',
      [nome, email, hash, nivel_acesso]
    );


    const usuarioCriado = {
      id: resultado.insertId,
      nome,
      email,
      nivel_acesso,
    };


    return res.status(201).json({ mensagem: 'Usuário registrado com sucesso.', usuario: usuarioCriado });
  } catch (err) {
    console.error('Erro no registro:', err);
    return res.status(500).json({ mensagem: 'Erro interno ao registrar usuário.' });
  }
};


// POST /auth/login - autentica e retorna JWT
const login = async (req, res) => {
  const { email, senha } = req.body;


  if (!email || !senha) {
    return res.status(400).json({ mensagem: 'email e senha são obrigatórios.' });
  }


  try {
    const [rows] = await db.execute('SELECT id, nome, email, senha, nivel_acesso FROM usuarios WHERE email = ?', [email]);


    if (rows.length === 0) {
      return res.status(401).json({ mensagem: 'Credenciais inválidas.' });
    }


    const usuario = rows[0];
    const senhaValida = await bcrypt.compare(senha, usuario.senha);


    if (!senhaValida) {
      return res.status(401).json({ mensagem: 'Credenciais inválidas.' });
    }


    const payload = {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      nivel_acesso: usuario.nivel_acesso,
    };


    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '9h',
    });

    return res.json({ mensagem: 'Autenticado com sucesso.', token });
  } catch (err) {
    console.error('Erro no login', err);
    return res.status(500).json({ mensagem: 'Erro interno ao autenticar usuário.' });
  }


};

module.exports = { registro, login };
