// =============================================
// CONTROLLER DE CHAMADOS
// =============================================

const db = require('../config/database');

function consultaBaseChamados() {
  return `
    SELECT c.id, c.titulo, c.descricao, c.prioridade, c.status, c.aberto_em, c.atualizado_em,
           c.cliente_id, c.equipamento_id, c.tecnico_id,
           u_cliente.nome AS cliente_nome, e.nome AS equipamento_nome, e.patrimonio,
           u_tecnico.nome AS tecnico_nome
    FROM chamados c
    JOIN usuarios u_cliente ON c.cliente_id = u_cliente.id
    JOIN equipamentos e ON c.equipamento_id = e.id
    LEFT JOIN usuarios u_tecnico ON c.tecnico_id = u_tecnico.id
  `;
}

// GET /chamados - lista chamados
const listar = async (req, res) => {
  try {
    let query = consultaBaseChamados();
    const params = [];

    if (req.usuario.nivel_acesso === 'cliente') {
      query += ' WHERE c.cliente_id = ?';
      params.push(req.usuario.id);
    }

    query += ' ORDER BY c.aberto_em DESC';

    const [chamados] = await db.execute(query, params);
    return res.json(chamados);
  } catch (err) {
    console.error('Erro ao listar chamados:', err);
    return res.status(500).json({ mensagem: 'Erro ao listar chamados.' });
  }
};

// GET /chamados/:id - retorna um chamado pelo ID
const buscarPorId = async (req, res) => {
  const chamadoId = req.params.id;

  try {
    const [rows] = await db.execute(
      `${consultaBaseChamados()} WHERE c.id = ?`,
      [chamadoId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'Chamado nao encontrado.' });
    }

    const chamado = rows[0];
    if (req.usuario.nivel_acesso === 'cliente' && Number(chamado.cliente_id) !== Number(req.usuario.id)) {
      return res.status(403).json({ mensagem: 'Acesso negado.' });
    }

    return res.json(chamado);
  } catch (err) {
    console.error('Erro ao buscar chamado:', err);
    return res.status(500).json({ mensagem: 'Erro ao buscar chamado.' });
  }
};

// POST /chamados - abre um novo chamado (cliente/admin)
const criar = async (req, res) => {
  const { titulo, descricao, equipamento_id, prioridade = 'media' } = req.body;
  const clienteId = req.usuario.id;

  if (!titulo || !equipamento_id) {
    return res.status(400).json({ mensagem: 'titulo e equipamento_id sao obrigatorios.' });
  }
  if (!['baixa', 'media', 'alta'].includes(prioridade)) {
    return res.status(400).json({ mensagem: 'prioridade invalida. Use: baixa, media, alta.' });
  }

  try {
    const [equip] = await db.execute('SELECT status FROM equipamentos WHERE id = ?', [equipamento_id]);
    if (equip.length === 0) {
      return res.status(404).json({ mensagem: 'Equipamento nao encontrado.' });
    }
    if (equip[0].status !== 'operacional') {
      return res.status(400).json({ mensagem: 'Equipamento nao esta disponivel para chamado.' });
    }

    const [resultado] = await db.execute(
      'INSERT INTO chamados (titulo, descricao, cliente_id, equipamento_id, prioridade) VALUES (?, ?, ?, ?, ?)',
      [titulo, descricao || null, clienteId, equipamento_id, prioridade]
    );

    await db.execute('UPDATE equipamentos SET status = ? WHERE id = ?', ['em_manutencao', equipamento_id]);

    return res.status(201).json({
      id: resultado.insertId,
      titulo,
      descricao,
      prioridade,
      status: 'aberto',
      cliente_id: clienteId,
      equipamento_id,
    });
  } catch (err) {
    console.error('Erro ao criar chamado:', err);
    return res.status(500).json({ mensagem: 'Erro ao criar chamado.' });
  }
};

// PUT /chamados/:id/status - atualiza o status do chamado (tecnico/admin)
const atualizarStatus = async (req, res) => {
  const chamadoId = req.params.id;
  const { status, tecnico_id } = req.body;

  if (!status || !['aberto', 'em_atendimento', 'resolvido', 'cancelado'].includes(status)) {
    return res.status(400).json({ mensagem: 'status invalido. Use: aberto, em_atendimento, resolvido, cancelado.' });
  }

  try {
    const [chamado] = await db.execute('SELECT * FROM chamados WHERE id = ?', [chamadoId]);
    if (chamado.length === 0) {
      return res.status(404).json({ mensagem: 'Chamado nao encontrado.' });
    }

    const chamadoAtual = chamado[0];

    if (chamadoAtual.status === 'resolvido' || chamadoAtual.status === 'cancelado') {
      return res.status(400).json({ mensagem: 'Chamado ja finalizado.' });
    }
    if (status === 'aberto' && chamadoAtual.status !== 'aberto') {
      return res.status(400).json({ mensagem: 'Nao e possivel reabrir chamado.' });
    }
    if (status === 'em_atendimento' && !tecnico_id && !chamadoAtual.tecnico_id) {
      return res.status(400).json({ mensagem: 'tecnico_id e obrigatorio ao iniciar atendimento.' });
    }

    let query = 'UPDATE chamados SET status = ?';
    const params = [status];

    if (tecnico_id) {
      query += ', tecnico_id = ?';
      params.push(tecnico_id);
    }

    query += ' WHERE id = ?';
    params.push(chamadoId);

    await db.execute(query, params);

    if (status === 'resolvido') {
      await db.execute('UPDATE equipamentos SET status = ? WHERE id = ?', ['operacional', chamadoAtual.equipamento_id]);
    }

    return res.json({ mensagem: 'Status atualizado com sucesso.' });
  } catch (err) {
    console.error('Erro ao atualizar status:', err);
    return res.status(500).json({ mensagem: 'Erro ao atualizar status.' });
  }
};

module.exports = { listar, buscarPorId, criar, atualizarStatus };
