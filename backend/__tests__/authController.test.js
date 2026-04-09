const request = require('supertest');
const express = require('express');
const authRoutes = require('../routes/authRoutes');

// Mock do db
jest.mock('../config/database', () => ({
  execute: jest.fn()
}));

// Mock do bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('$2a$10$mockhash'),
  compare: jest.fn().mockResolvedValue(true)
}));

// Mock do jwt
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('mocktoken')
}));

const db = require('../config/database');

const app = express();
app.use(express.json());
app.use('/auth', authRoutes);

describe('Auth Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/registro', () => {
    it('should register a user successfully', async () => {
      db.execute
        .mockResolvedValueOnce([[]]) // Check existing email
        .mockResolvedValueOnce([{ insertId: 1 }]); // Insert user

      const response = await request(app)
        .post('/auth/registro')
        .send({
          nome: 'Test User',
          email: 'test@example.com',
          senha: 'password123'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('usuario');
    });

    it('should return error if email already exists', async () => {
      db.execute.mockResolvedValueOnce([[{ id: 1 }]]);

      const response = await request(app)
        .post('/auth/registro')
        .send({
          nome: 'Test User',
          email: 'existing@example.com',
          senha: 'password123'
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
        senha: '$2a$10$hash', // hashed password
        nivel_acesso: 'cliente'
      };

      db.execute.mockResolvedValueOnce([[mockUser]]);

      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          senha: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
    });
  });
});