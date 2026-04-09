// =============================================
// CONTROLLER DE DASHBOARD
// =============================================
// Usa as VIEWS do banco para retornar dados agregados.
// TODO (alunos): implementar cada função abaixo.

const db = require('../config/database');

// GET /dashboard/admin - resumo geral de chamados e equipamentos (apenas admin)
// Usa as views: view_resumo_chamados e view_resumo_equipamentos
const resumoAdmin = async (req, res) => {
  try {
    const [resumoChamados] = await db.execute('SELECT * FROM view_resumo_chamados');
    const [resumoEquipamentos] = await db.execute('SELECT * FROM view_resumo_equipamentos');

    res.json({
      chamados: resumoChamados,
      equipamentos: resumoEquipamentos
    });
  } catch (err) {
    console.error('Erro ao obter resumo admin:', err);
    res.status(500).json({ mensagem: 'Erro ao obter resumo.' });
  }
};

// GET /dashboard/tecnico - chamados abertos/em andamento (técnico/admin)
// Usa a view: view_painel_tecnico
const painelTecnico = async (req, res) => {
  try {
    const [chamados] = await db.execute('SELECT * FROM view_painel_tecnico');
    res.json(chamados);
  } catch (err) {
    console.error('Erro ao obter painel técnico:', err);
    res.status(500).json({ mensagem: 'Erro ao obter painel técnico.' });
  }
};

module.exports = { resumoAdmin, painelTecnico };
