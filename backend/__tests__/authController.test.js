const request = require('supertest');
const express = require('express');
const authRoutes = require('../routes/authRoutes');

jest.mock('../config/database', () => ({
  execute: jest.fn(),
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('$2a$10$mockhash'),
  compare: jest.fn().mockResolvedValue(true),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('mocktoken'),
}));

const db = require('../config/database');

const app = express();
app.use(express.json());
app.use('/auth', authRoutes);

describe('Auth Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
    process.env.ADMIN_SIGNUP_CODE = 'admin-secret';
    process.env.TECNICO_SIGNUP_CODE = 'tech-secret';
  });

  describe('POST /auth/registro', () => {
    it('should register a cliente successfully without invite code', async () => {
      db.execute
        .mockResolvedValueOnce([[]])
        .mockResolvedValueOnce([{ insertId: 1 }]);

      const response = await request(app)
        .post('/auth/registro')
        .send({
          nome: 'Cliente',
          email: 'cliente@example.com',
          senha: 'password123',
          nivel_acesso: 'cliente',
        });

      expect(response.status).toBe(201);
      expect(response.body.usuario.nivel_acesso).toBe('cliente');
    });

    it('should block tecnico registration without valid invite code', async () => {
      const response = await request(app)
        .post('/auth/registro')
        .send({
          nome: 'Tecnico',
          email: 'tecnico@example.com',
          senha: 'password123',
          nivel_acesso: 'tecnico',
        });

      expect(response.status).toBe(403);
      expect(db.execute).not.toHaveBeenCalled();
    });

    it('should register admin with a valid invite code', async () => {
      db.execute
        .mockResolvedValueOnce([[]])
        .mockResolvedValueOnce([{ insertId: 7 }]);

      const response = await request(app)
        .post('/auth/registro')
        .send({
          nome: 'Admin',
          email: 'admin@example.com',
          senha: 'password123',
          nivel_acesso: 'admin',
          codigo_convite: 'admin-secret',
        });

      expect(response.status).toBe(201);
      expect(response.body.usuario.nivel_acesso).toBe('admin');
    });

    it('should return error if email already exists', async () => {
      db.execute.mockResolvedValueOnce([[{ id: 1 }]]);

      const response = await request(app)
        .post('/auth/registro')
        .send({
          nome: 'Test User',
          email: 'existing@example.com',
          senha: 'password123',
        });

      expect(response.status).toBe(409);
    });
  });

  describe('POST /auth/login', () => {
    it('should login successfully', async () => {
      const mockUser = {
        id: 1,
        nome: 'Test User',
        email: 'test@example.com',
        senha: '$2a$10$hash',
        nivel_acesso: 'cliente',
      };

      db.execute.mockResolvedValueOnce([[mockUser]]);

      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          senha: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
    });
  });
});
