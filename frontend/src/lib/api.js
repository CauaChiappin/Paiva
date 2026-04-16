// =============================================
// CLIENTE DE API - TechRent
// =============================================
// Centraliza todas as chamadas ao backend Express.
// O token JWT é lido do localStorage e enviado automaticamente.

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('techrent_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.mensagem || `Erro ${res.status}`);
  }

  return data;
}

// ---- AUTH ----
export const auth = {
  login: (email, senha) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, senha }) }),
  registro: (nome, email, senha, nivel_acesso = 'cliente') =>
    request('/auth/registro', { method: 'POST', body: JSON.stringify({ nome, email, senha, nivel_acesso }) }),
};

// ---- EQUIPAMENTOS ----
export const equipamentos = {
  listar: () => request('/equipamentos'),
  buscar: (id) => request(`/equipamentos/${id}`),
  criar: (dados) => request('/equipamentos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id, dados) => request(`/equipamentos/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  remover: (id) => request(`/equipamentos/${id}`, { method: 'DELETE' }),
};

// ---- CHAMADOS ----
export const chamados = {
  listar: () => request('/chamados'),
  buscar: (id) => request(`/chamados/${id}`),
  criar: (dados) => request('/chamados', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarStatus: (id, status, tecnico_id) =>
    request(`/chamados/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, ...(tecnico_id ? { tecnico_id } : {}) }),
    }),
};

// ---- MANUTENÇÃO ----
export const manutencao = {
  listar: () => request('/manutencao'),
  registrar: (dados) => request('/manutencao', { method: 'POST', body: JSON.stringify(dados) }),
};

// ---- DASHBOARD ----
export const dashboard = {
  admin: () => request('/dashboard/admin'),
  tecnico: () => request('/dashboard/tecnico'),
};
