// =============================================
// CONTROLLER DE AUTENTICACAO
// =============================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

function validarCodigoConvite(nivelAcesso, codigoConvite) {
  if (nivelAcesso === 'cliente') {
    return null;
  }

  const codigoEsperado = nivelAcesso === 'admin'
    ? process.env.ADMIN_SIGNUP_CODE
    : process.env.TECNICO_SIGNUP_CODE;

  if (!codigoEsperado) {
    return 'Cadastro privilegiado indisponivel. Configure os codigos de convite no servidor.';
  }

  if (!codigoConvite || codigoConvite !== codigoEsperado) {
    return `Codigo de convite invalido para o perfil ${nivelAcesso}.`;
  }

  return null;
}

// POST /auth/registro - cria um novo usuario
const registro = async (req, res) => {
  const {
    nome,
    email,
    senha,
    nivel_acesso = 'cliente',
    codigo_convite,
  } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ mensagem: 'nome, email e senha sao obrigatorios.' });
  }

  if (!['cliente', 'admin', 'tecnico'].includes(nivel_acesso)) {
    return res.status(400).json({ mensagem: 'nivel_acesso invalido. Use cliente, admin ou tecnico.' });
  }

  const erroCodigoConvite = validarCodigoConvite(nivel_acesso, codigo_convite);
  if (erroCodigoConvite) {
    return res.status(403).json({ mensagem: erroCodigoConvite });
  }

  try {
    const [existentes] = await db.execute('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existentes.length > 0) {
      return res.status(409).json({ mensagem: 'Email ja cadastrado.' });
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

    return res.status(201).json({
      mensagem: 'Usuario registrado com sucesso.',
      usuario: usuarioCriado,
    });
  } catch (err) {
    console.error('Erro no registro:', err);
    return res.status(500).json({ mensagem: 'Erro interno ao registrar usuario.' });
  }
};

// POST /auth/login - autentica e retorna JWT
const login = async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ mensagem: 'email e senha sao obrigatorios.' });
  }

  try {
    const [rows] = await db.execute(
      'SELECT id, nome, email, senha, nivel_acesso FROM usuarios WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ mensagem: 'Credenciais invalidas.' });
    }

    const usuario = rows[0];
    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({ mensagem: 'Credenciais invalidas.' });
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
    return res.status(500).json({ mensagem: 'Erro interno ao autenticar usuario.' });
  }
};

module.exports = { registro, login };
