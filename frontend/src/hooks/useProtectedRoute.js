'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Redireciona para /login se o usuário não estiver autenticado.
 * Se `niveis` for fornecido, redireciona para /dashboard se o nível não for permitido.
 */
export function useProtectedRoute(niveis = []) {
  const { usuario, carregando } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (carregando) return;
    if (!usuario) {
      router.replace('/login');
      return;
    }
    if (niveis.length > 0 && !niveis.includes(usuario.nivel_acesso)) {
      router.replace('/dashboard');
    }
  }, [usuario, carregando, niveis, router]);

  return { usuario, carregando };
}
