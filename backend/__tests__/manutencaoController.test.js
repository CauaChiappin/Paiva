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
const manutencaoRoutes = require('../routes/manutencaoRoutes');

const app = express();
app.use(express.json());
app.use('/manutencao', manutencaoRoutes);

describe('Manutencao Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should register maintenance and resolve the chamado', async () => {
    db.execute
      .mockResolvedValueOnce([[{ status: 'em_atendimento', equipamento_id: 2, tecnico_id: 8 }]])
      .mockResolvedValueOnce([[{ id: 2, nome: 'Notebook Dell' }]])
      .mockResolvedValueOnce([{ insertId: 22 }])
      .mockResolvedValueOnce([{}])
      .mockResolvedValueOnce([{}]);

    const response = await request(app)
      .post('/manutencao')
      .set('x-user', JSON.stringify({ id: 8, nivel_acesso: 'tecnico' }))
      .send({
        chamado_id: 10,
        equipamento_id: 2,
        descricao: 'Troca do cabo de energia',
      });

    expect(response.status).toBe(201);
    expect(response.body.equipamento_id).toBe(2);
    expect(db.execute).toHaveBeenCalledTimes(5);
  });
});
