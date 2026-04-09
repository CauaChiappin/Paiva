// =============================================
// CONTROLLER DE CHAMADOS
// =============================================
// TODO (alunos): implementar cada função abaixo.
//
// Fluxo de status:
//   aberto -> em_atendimento -> resolvido
//                           -> cancelado

const db = require('../config/database');

// GET /chamados - lista chamados
//   admin/técnico -> todos os chamados
//   cliente       -> apenas os seus (WHERE cliente_id = req.usuario.id)
const listar = async (req, res) => {
  try {
    let query = `
      SELECT c.id, c.titulo, c.descricao, c.prioridade, c.status, c.aberto_em, c.atualizado_em,
             u_cliente.nome AS cliente_nome, e.nome AS equipamento_nome, e.patrimonio,
             u_tecnico.nome AS tecnico_nome
      FROM chamados c
      JOIN usuarios u_cliente ON c.cliente_id = u_cliente.id
      JOIN equipamentos e ON c.equipamento_id = e.id
      LEFT JOIN usuarios u_tecnico ON c.tecnico_id = u_tecnico.id
    `;
    const params = [];

    // Filtro por nível de acesso
    if (req.usuario.nivel_acesso === 'cliente') {
      query += ' WHERE c.cliente_id = ?';
      params.push(req.usuario.id);
    }
    // Admin e técnico veem todos (sem WHERE adicional)

    query += ' ORDER BY c.aberto_em DESC';

    const [chamados] = await db.execute(query, params);
    res.json(chamados);
  } catch (err) {
    console.error('Erro ao listar chamados:', err);
    res.status(500).json({ mensagem: 'Erro ao listar chamados.' });
  }
};

// GET /chamados/:id - retorna um chamado pelo ID
const buscarPorId = async (req, res) => {
  const chamadoId = req.params.id;

  try {
    const [rows] = await db.execute(`
      SELECT c.id, c.titulo, c.descricao, c.prioridade, c.status, c.aberto_em, c.atualizado_em,
             u_cliente.nome AS cliente_nome, e.nome AS equipamento_nome, e.patrimonio,
             u_tecnico.nome AS tecnico_nome
      FROM chamados c
      JOIN usuarios u_cliente ON c.cliente_id = u_cliente.id
      JOIN equipamentos e ON c.equipamento_id = e.id
      LEFT JOIN usuarios u_tecnico ON c.tecnico_id = u_tecnico.id
      WHERE c.id = ?
    `, [chamadoId]);

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'Chamado não encontrado.' });
    }

    const chamado = rows[0];
    // Permissões: cliente vê apenas os seus; admin/técnico veem todos
    if (req.usuario.nivel_acesso === 'cliente' && chamado.cliente_id !== req.usuario.id) {
      return res.status(403).json({ mensagem: 'Acesso negado.' });
    }

    res.json(chamado);
  } catch (err) {
    console.error('Erro ao buscar chamado:', err);
    res.status(500).json({ mensagem: 'Erro ao buscar chamado.' });
  }
};

// POST /chamados - abre um novo chamado (cliente/admin)
// Body esperado: { titulo, descricao, equipamento_id, prioridade }
const criar = async (req, res) => {
  const { titulo, descricao, equipamento_id, prioridade = 'media' } = req.body;
  const clienteId = req.usuario.id; // Cliente que está logado

  // Validações
  if (!titulo || !equipamento_id) {
    return res.status(400).json({ mensagem: 'titulo e equipamento_id são obrigatórios.' });
  }
  if (!['baixa', 'media', 'alta'].includes(prioridade)) {
    return res.status(400).json({ mensagem: 'prioridade inválida. Use: baixa, media, alta.' });
  }

  try {
    // Verifica se equipamento existe e está operacional
    const [equip] = await db.execute('SELECT status FROM equipamentos WHERE id = ?', [equipamento_id]);
    if (equip.length === 0) {
      return res.status(404).json({ mensagem: 'Equipamento não encontrado.' });
    }
    if (equip[0].status !== 'operacional') {
      return res.status(400).json({ mensagem: 'Equipamento não está disponível para chamado.' });
    }

    // Insere chamado
    const [resultado] = await db.execute(
      'INSERT INTO chamados (titulo, descricao, cliente_id, equipamento_id, prioridade) VALUES (?, ?, ?, ?, ?)',
      [titulo, descricao || null, clienteId, equipamento_id, prioridade]
    );

    // Atualiza status do equipamento para 'em_manutencao'
    await db.execute('UPDATE equipamentos SET status = ? WHERE id = ?', ['em_manutencao', equipamento_id]);

    res.status(201).json({
      id: resultado.insertId,
      titulo,
      descricao,
      prioridade,
      status: 'aberto',
      cliente_id: clienteId,
      equipamento_id
    });
  } catch (err) {
    console.error('Erro ao criar chamado:', err);
    res.status(500).json({ mensagem: 'Erro ao criar chamado.' });
  }
};

// PUT /chamados/:id/status - atualiza o status do chamado (técnico/admin)
// Body esperado: { status, tecnico_id (opcional) }
const atualizarStatus = async (req, res) => {
  const chamadoId = req.params.id;
  const { status, tecnico_id } = req.body;

  // Validações
  if (!status || !['aberto', 'em_atendimento', 'resolvido', 'cancelado'].includes(status)) {
    return res.status(400).json({ mensagem: 'status inválido. Use: aberto, em_atendimento, resolvido, cancelado.' });
  }

  try {
    // Busca chamado atual
    const [chamado] = await db.execute('SELECT * FROM chamados WHERE id = ?', [chamadoId]);
    if (chamado.length === 0) {
      return res.status(404).json({ mensagem: 'Chamado não encontrado.' });
    }

    const chamadoAtual = chamado[0];

    // Valida transição de status (fluxo simples)
    if (chamadoAtual.status === 'resolvido' || chamadoAtual.status === 'cancelado') {
      return res.status(400).json({ mensagem: 'Chamado já finalizado.' });
    }
    if (status === 'aberto' && chamadoAtual.status !== 'aberto') {
      return res.status(400).json({ mensagem: 'Não é possível reabrir chamado.' });
    }

    // Monta update
    let query = 'UPDATE chamados SET status = ?';
    const params = [status];

    if (tecnico_id) {
      query += ', tecnico_id = ?';
      params.push(tecnico_id);
    }

    query += ' WHERE id = ?';
    params.push(chamadoId);

    await db.execute(query, params);

    // Se resolvido, volta equipamento para 'operacional'
    if (status === 'resolvido') {
      await db.execute('UPDATE equipamentos SET status = ? WHERE id = ?', ['operacional', chamadoAtual.equipamento_id]);
    }

    res.json({ mensagem: 'Status atualizado com sucesso.' });
  } catch (err) {
    console.error('Erro ao atualizar status:', err);
    res.status(500).json({ mensagem: 'Erro ao atualizar status.' });
  }
};

module.exports = { listar, buscarPorId, criar, atualizarStatus };
