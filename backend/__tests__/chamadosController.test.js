const request = require('supertest');
const express = require('express');

jest.mock('../config/database', () => ({
  execute: jest.fn(),
}));

jest.mock('../middlewares/auth', () => ({
  autenticar: (req, res, next) => {
    req.usuario = JSON.parse(req.headers['x-user']);
    next();
  },
  autorizar: (...niveis) => (req, res, next) => {
    if (!niveis.includes(req.usuario.nivel_acesso)) {
      return res.status(403).json({ mensagem: 'Acesso negado. Permissao insuficiente.' });
    }
    next();
  },
}));

const db = require('../config/database');
const chamadosRoutes = require('../routes/chamadosRoutes');

const app = express();
app.use(express.json());
app.use('/chamados', chamadosRoutes);

describe('Chamados Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should allow a cliente to fetch their own chamado by id', async () => {
    db.execute.mockResolvedValueOnce([[
      {
        id: 10,
        titulo: 'Monitor sem imagem',
        descricao: 'Tela apagada',
        prioridade: 'alta',
        status: 'aberto',
        aberto_em: '2026-04-23T10:00:00.000Z',
        atualizado_em: '2026-04-23T10:00:00.000Z',
        cliente_id: 5,
        equipamento_id: 2,
        tecnico_id: null,
        cliente_nome: 'Maria',
        equipamento_nome: 'Monitor Dell',
        patrimonio: 'TI-001',
        tecnico_nome: null,
      },
    ]]);

    const response = await request(app)
      .get('/chamados/10')
      .set('x-user', JSON.stringify({ id: 5, nivel_acesso: 'cliente' }));

    expect(response.status).toBe(200);
    expect(response.body.equipamento_id).toBe(2);
  });

  it('should block a cliente from fetching another user chamado', async () => {
    db.execute.mockResolvedValueOnce([[
      {
        id: 11,
        titulo: 'Teclado falhando',
        descricao: 'Algumas teclas nao funcionam',
        prioridade: 'media',
        status: 'aberto',
        aberto_em: '2026-04-23T10:00:00.000Z',
        atualizado_em: '2026-04-23T10:00:00.000Z',
        cliente_id: 99,
        equipamento_id: 3,
        tecnico_id: null,
        cliente_nome: 'Joao',
        equipamento_nome: 'Teclado Logitech',
        patrimonio: 'TI-002',
        tecnico_nome: null,
      },
    ]]);

    const response = await request(app)
      .get('/chamados/11')
      .set('x-user', JSON.stringify({ id: 5, nivel_acesso: 'cliente' }));

    expect(response.status).toBe(403);
  });
});
