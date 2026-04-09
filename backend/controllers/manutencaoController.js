// =============================================
// CONTROLLER DE HISTÓRICO DE MANUTENÇÃO
// =============================================
// TODO (alunos): implementar cada função abaixo.

const db = require('../config/database');

// GET /manutencao - lista todos os registros de manutenção (admin/técnico)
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

    res.json(registros);
  } catch (err) {
    console.error('Erro ao listar manutenções:', err);
    res.status(500).json({ mensagem: 'Erro ao listar manutenções.' });
  }
};

// POST /manutencao - registra um reparo em um equipamento (técnico)
// Body esperado: { chamado_id, equipamento_id, descricao }
// Após registrar, atualizar chamados.status para 'resolvido'
// e equipamentos.status para 'operacional'
const registrar = async (req, res) => {
  const { chamado_id, equipamento_id, descricao } = req.body;
  const tecnicoId = req.usuario.id; // Técnico logado

  // Validações
  if (!chamado_id || !equipamento_id || !descricao) {
    return res.status(400).json({ 
      mensagem: 'chamado_id, equipamento_id e descricao são obrigatórios.' 
    });
  }

  try {
    // Verifica se chamado existe e está em_atendimento
    const [chamado] = await db.execute('SELECT status FROM chamados WHERE id = ?', [chamado_id]);
    if (chamado.length === 0) {
      return res.status(404).json({ mensagem: 'Chamado não encontrado.' });
    }
    if (chamado[0].status !== 'em_atendimento') {
      return res.status(400).json({ mensagem: 'Chamado deve estar em atendimento para registrar manutenção.' });
    }

    // Verifica se equipamento existe
    const [equip] = await db.execute('SELECT * FROM equipamentos WHERE id = ?', [equipamento_id]);
    if (equip.length === 0) {
      return res.status(404).json({ mensagem: 'Equipamento não encontrado.' });
    }

    // Insere registro de manutenção
    const [resultado] = await db.execute(
      `INSERT INTO historico_manutencao (chamado_id, equipamento_id, tecnico_id, descricao) 
       VALUES (?, ?, ?, ?)`,
      [chamado_id, equipamento_id, tecnicoId, descricao]
    );

    // Atualiza status do chamado para 'resolvido'
    await db.execute(
      'UPDATE chamados SET status = ? WHERE id = ?',
      ['resolvido', chamado_id]
    );

    // Atualiza status do equipamento para 'operacional'
    await db.execute(
      'UPDATE equipamentos SET status = ? WHERE id = ?',
      ['operacional', equipamento_id]
    );

    res.status(201).json({
      id: resultado.insertId,
      chamado_id,
      equipamento_id,
      tecnico_id: tecnicoId,
      descricao,
      mensagem: 'Manutenção registrada com sucesso.'
    });
  } catch (err) {
    console.error('Erro ao registrar manutenção:', err);
    res.status(500).json({ mensagem: 'Erro ao registrar manutenção.' });
  }
};

module.exports = { listar, registrar };
