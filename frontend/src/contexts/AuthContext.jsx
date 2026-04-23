'use client';

import { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { auth as authApi } from '@/lib/api';

const AuthContext = createContext(null);
const AUTH_EVENT = 'techrent-auth-change';
let usuarioCacheBruto = null;
let usuarioCacheParseado = null;

function lerUsuarioArmazenado() {
  if (typeof window === 'undefined') return null;

  const salvo = localStorage.getItem('techrent_usuario');
  if (!salvo) return null;

  if (salvo === usuarioCacheBruto) {
    return usuarioCacheParseado;
  }

  try {
    usuarioCacheBruto = salvo;
    usuarioCacheParseado = JSON.parse(salvo);
    return usuarioCacheParseado;
  } catch {
    localStorage.removeItem('techrent_usuario');
    localStorage.removeItem('techrent_token');
    usuarioCacheBruto = null;
    usuarioCacheParseado = null;
    return null;
  }
}

function atualizarUsuarioArmazenado(usuario) {
  if (typeof window === 'undefined') return;

  if (!usuario) {
    localStorage.removeItem('techrent_usuario');
    localStorage.removeItem('techrent_token');
    usuarioCacheBruto = null;
    usuarioCacheParseado = null;
    return;
  }

  const serializado = JSON.stringify(usuario);
  localStorage.setItem('techrent_usuario', serializado);
  usuarioCacheBruto = serializado;
  usuarioCacheParseado = usuario;
}

function emitirMudancaAuth() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

function subscribe(callback) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleStorage = () => callback();

  window.addEventListener('storage', handleStorage);
  window.addEventListener(AUTH_EVENT, handleStorage);

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(AUTH_EVENT, handleStorage);
  };
}

export function AuthProvider({ children }) {
  const usuario = useSyncExternalStore(subscribe, lerUsuarioArmazenado, () => null);
  const router = useRouter();

  const login = useCallback(async (email, senha) => {
    const data = await authApi.login(email, senha);
    const payload = JSON.parse(atob(data.token.split('.')[1]));

    localStorage.setItem('techrent_token', data.token);
    atualizarUsuarioArmazenado(payload);
    emitirMudancaAuth();

    return payload;
  }, []);

  const logout = useCallback(() => {
    atualizarUsuarioArmazenado(null);
    emitirMudancaAuth();
    router.push('/login');
  }, [router]);

  const value = useMemo(() => ({
    usuario,
    carregando: false,
    login,
    logout,
  }), [usuario, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
