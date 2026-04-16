'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { auth as authApi } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const router = useRouter();

  // Carrega o usuário salvo no localStorage ao iniciar
  useEffect(() => {
    const salvo = localStorage.getItem('techrent_usuario');
    if (salvo) {
      try {
        setUsuario(JSON.parse(salvo));
      } catch {
        localStorage.removeItem('techrent_usuario');
        localStorage.removeItem('techrent_token');
      }
    }
    setCarregando(false);
  }, []);

  const login = useCallback(async (email, senha) => {
    const data = await authApi.login(email, senha);
    // Decodifica o payload do JWT para obter dados do usuário
    const payload = JSON.parse(atob(data.token.split('.')[1]));
    localStorage.setItem('techrent_token', data.token);
    localStorage.setItem('techrent_usuario', JSON.stringify(payload));
    setUsuario(payload);
    return payload;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('techrent_token');
    localStorage.removeItem('techrent_usuario');
    setUsuario(null);
    router.push('/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
