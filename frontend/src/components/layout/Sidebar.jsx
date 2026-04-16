'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Monitor,
  Ticket,
  Wrench,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import Logo from '@/components/shadcn-studio/logo';
import { Button } from '@/components/ui/button';

const navItems = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    niveis: ['admin', 'tecnico', 'cliente'],
  },
  {
    href: '/equipamentos',
    label: 'Equipamentos',
    icon: Monitor,
    niveis: ['admin', 'tecnico', 'cliente'],
  },
  {
    href: '/chamados',
    label: 'Chamados',
    icon: Ticket,
    niveis: ['admin', 'tecnico', 'cliente'],
  },
  {
    href: '/manutencao',
    label: 'Manutenção',
    icon: Wrench,
    niveis: ['admin', 'tecnico'],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { usuario, logout } = useAuth();
  const [aberto, setAberto] = useState(false);

  const itensVisiveis = navItems.filter(
    (item) => usuario && item.niveis.includes(usuario.nivel_acesso)
  );

  const nivelLabel = {
    admin: 'Administrador',
    tecnico: 'Técnico',
    cliente: 'Cliente',
  };

  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setAberto((v) => !v)}
      >
        {aberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Overlay mobile */}
      {aberto && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setAberto(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-sidebar transition-transform duration-200',
          aberto ? 'translate-x-0' : '-translate-x-full',
          'md:translate-x-0 md:static md:flex'
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center border-b px-6">
          <Logo className="gap-2.5" />
        </div>

        {/* Navegação */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {itensVisiveis.map((item) => {
            const ativo = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setAberto(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  ativo
                    ? 'bg-primary text-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {ativo && <ChevronRight className="h-3 w-3 opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* Usuário + Logout */}
        <div className="border-t p-4">
          <div className="mb-3 px-1">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {usuario?.nome}
            </p>
            <p className="text-xs text-muted-foreground">
              {nivelLabel[usuario?.nivel_acesso] ?? usuario?.nivel_acesso}
            </p>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>
      </aside>
    </>
  );
}
