// =============================================
// CONTROLLER DE HISTORICO DE MANUTENCAO
// =============================================

const db = require('../config/database');

// GET /manutencao - lista todos os registros de manutencao (admin/tecnico)
const listar = async (req, res) => {
  try {
    const [registros] = await db.execute(`
      SELECT h.id, h.chamado_id, h.equipamento_id, h.tecnico_id,
             h.descricao, h.registrado_em,
             e.nome AS equipamento_nome, e.patrimonio,
             u_tecnico.nome AS tecnico_nome,
             c.titulo AS chamado_titulo
      FROM historico_manutencao h
      JOIN equipamentos e ON h.equipamento_id = e.id
      JOIN usuarios u_tecnico ON h.tecnico_id = u_tecnico.id
      JOIN chamados c ON h.chamado_id = c.id
      ORDER BY h.registrado_em DESC
    `);

    return res.json(registros);
  } catch (err) {
    console.error('Erro ao listar manutencoes:', err);
    return res.status(500).json({ mensagem: 'Erro ao listar manutencoes.' });
  }
};

// POST /manutencao - registra um reparo em um equipamento (tecnico)
const registrar = async (req, res) => {
  const { chamado_id, equipamento_id, descricao } = req.body;
  const tecnicoId = req.usuario.id;

  if (!chamado_id || !equipamento_id || !descricao) {
    return res.status(400).json({
      mensagem: 'chamado_id, equipamento_id e descricao sao obrigatorios.',
    });
  }

  try {
    const [chamado] = await db.execute(
      'SELECT status, equipamento_id, tecnico_id FROM chamados WHERE id = ?',
      [chamado_id]
    );
    if (chamado.length === 0) {
      return res.status(404).json({ mensagem: 'Chamado nao encontrado.' });
    }
    if (chamado[0].status !== 'em_atendimento') {
      return res.status(400).json({ mensagem: 'Chamado deve estar em atendimento para registrar manutencao.' });
    }
    if (Number(chamado[0].equipamento_id) !== Number(equipamento_id)) {
      return res.status(400).json({ mensagem: 'equipamento_id nao corresponde ao chamado informado.' });
    }
    if (chamado[0].tecnico_id && Number(chamado[0].tecnico_id) !== Number(tecnicoId)) {
      return res.status(403).json({ mensagem: 'Somente o tecnico responsavel pode registrar esta manutencao.' });
    }

    const [equip] = await db.execute('SELECT * FROM equipamentos WHERE id = ?', [equipamento_id]);
    if (equip.length === 0) {
      return res.status(404).json({ mensagem: 'Equipamento nao encontrado.' });
    }

    const [resultado] = await db.execute(
      'INSERT INTO historico_manutencao (chamado_id, equipamento_id, tecnico_id, descricao) VALUES (?, ?, ?, ?)',
      [chamado_id, equipamento_id, tecnicoId, descricao]
    );

    await db.execute('UPDATE chamados SET status = ? WHERE id = ?', ['resolvido', chamado_id]);
    await db.execute('UPDATE equipamentos SET status = ? WHERE id = ?', ['operacional', equipamento_id]);

    return res.status(201).json({
      id: resultado.insertId,
      chamado_id,
      equipamento_id,
      tecnico_id: tecnicoId,
      descricao,
      mensagem: 'Manutencao registrada com sucesso.',
    });
  } catch (err) {
    console.error('Erro ao registrar manutencao:', err);
    return res.status(500).json({ mensagem: 'Erro ao registrar manutencao.' });
  }
};

module.exports = { listar, registrar };
