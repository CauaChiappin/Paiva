// =============================================
// CONTROLLER DE EQUIPAMENTOS
// =============================================
// TODO (alunos): implementar cada função abaixo.
// Cada função recebe (req, res) e deve retornar uma resposta JSON.

const db = require('../config/database');

// GET /equipamentos - lista todos os equipamentos do inventário
const listar = async (req, res) => {
  try {
    // 1. Executa query
    const [equipamentos] = await db.execute('SELECT * FROM equipamentos');

    // 2. Retorna resultado
    return res.json(equipamentos);
  } catch (err) {
    console.error('Erro ao listar equipamentos:', err);
    return res.status(500).json({ mensagem: 'Erro ao listar equipamentos.' });
  }
};

// GET /equipamentos/:id - retorna um equipamento pelo ID
const buscarPorId = async (req, res) => {
  const equipamentoId = req.params.id;  // Pega ID da URL

  try {
    const [rows] = await db.execute('SELECT * FROM equipamentos WHERE id = ?', [equipamentoId]);

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'Equipamento não encontrado.' });
    }

    return res.json(rows[0]);  // rows[0] = primeiro (único) resultado
  } catch (err) {
    console.error('Erro buscar equipamento:', err);
    return res.status(500).json({ mensagem: 'Erro ao buscar equipamento.' });
  }
};

// POST /equipamentos - cria um novo equipamento (apenas admin)
const criar = async (req, res) => {
  const { nome, categoria, patrimonio, descricao, status = 'operacional' } = req.body;

  // Validações
  if (!nome || !categoria || !patrimonio) {
    return res.status(400).json({ mensagem: 'nome, categoria e patrimonio são obrigatórios.' });
  }

  if (!['operacional', 'em_manutencao', 'desativado'].includes(status)) {
    return res.status(400).json({ mensagem: 'status inválido. Use: operacional, em_manutencao, desativado' });
  }

  try {
    // Verifica se patrimônio já existe
    const [existe] = await db.execute('SELECT id FROM equipamentos WHERE patrimonio = ?', [patrimonio]);
    if (existe.length > 0) {
      return res.status(409).json({ mensagem: 'Patrimônio já cadastrado.' });
    }

    // Insere
    const [resultado] = await db.execute(
      'INSERT INTO equipamentos (nome, categoria, patrimonio, descricao, status) VALUES (?, ?, ?, ?, ?)',
      [nome, categoria, patrimonio, descricao || null, status]
    );

    return res.status(201).json({
      id: resultado.insertId,
      nome,
      categoria,
      patrimonio,
      descricao: descricao || null,
      status,
    });
  } catch (err) {
    console.error('Erro criar equipamento:', err);
    return res.status(500).json({ mensagem: 'Erro ao criar equipamento.' });
  }
};

// PUT /equipamentos/:id - atualiza um equipamento (apenas admin)
const atualizar = async (req, res) => {
  const equipamentoId = req.params.id;
  const { nome, categoria, patrimonio, descricao, status } = req.body;

  // Valida status se foi enviado
  if (status && !['operacional', 'em_manutencao', 'desativado'].includes(status)) {
    return res.status(400).json({ mensagem: 'status inválido.' });
  }

  try {
    // Verifica se equipamento existe
    const [existe] = await db.execute('SELECT * FROM equipamentos WHERE id = ?', [equipamentoId]);
    if (existe.length === 0) {
      return res.status(404).json({ mensagem: 'Equipamento não encontrado.' });
    }

    // Monta UPDATE dinâmico (só atualiza o que foi enviado)
    const updates = [];
    const values = [];

    if (nome !== undefined) {
      updates.push('nome = ?');
      values.push(nome);
    }
    if (categoria !== undefined) {
      updates.push('categoria = ?');
      values.push(categoria);
    }
    if (patrimonio !== undefined) {
      updates.push('patrimonio = ?');
      values.push(patrimonio);
    }
    if (descricao !== undefined) {
      updates.push('descricao = ?');
      values.push(descricao);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ mensagem: 'Nenhum campo para atualizar.' });
    }

    values.push(equipamentoId);
    await db.execute(`UPDATE equipamentos SET ${updates.join(', ')} WHERE id = ?`, values);

    // Busca o resultado atualizado
    const [atualizado] = await db.execute('SELECT * FROM equipamentos WHERE id = ?', [equipamentoId]);
    return res.json(atualizado[0]);
  } catch (err) {
    console.error('Erro atualizar equipamento:', err);
    return res.status(500).json({ mensagem: 'Erro ao atualizar equipamento.' });
  }
};

// DELETE /equipamentos/:id - remove um equipamento (apenas admin)
const remover = async (req, res) => {
  const equipamentoId = req.params.id;

  try {
    const [resultado] = await db.execute('DELETE FROM equipamentos WHERE id = ?', [equipamentoId]);
    
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensagem: 'Equipamento não encontrado.' });
    }
    
    return res.json({ mensagem: 'Equipamento removido com sucesso.' });
  } catch (err) {
    console.error('Erro remover equipamento:', err);
    return res.status(500).json({ mensagem: 'Erro ao remover equipamento.' });
  }
};

module.exports = { listar, buscarPorId, criar, atualizar, remover };
