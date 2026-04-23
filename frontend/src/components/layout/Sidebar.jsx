'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Ticket,
  Wrench,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, niveis: ['admin', 'tecnico', 'cliente'] },
  { href: '/equipamentos', label: 'Equipamentos', icon: Monitor, niveis: ['admin', 'tecnico', 'cliente'] },
  { href: '/chamados', label: 'Chamados', icon: Ticket, niveis: ['admin', 'tecnico', 'cliente'] },
  { href: '/manutencao', label: 'Manutencao', icon: Wrench, niveis: ['admin', 'tecnico'] },
];

function BrandMark() {
  return (
    <div className="grid h-5 w-5 grid-cols-3 gap-[2px]">
      <span className="rounded-[2px] bg-[#f5f0e8]" />
      <span className="rounded-[2px] bg-[#f5f0e8]/90" />
      <span className="rounded-[2px] bg-[#72b68f]" />
      <span className="rounded-[2px] bg-[#f5f0e8]/80" />
      <span className="rounded-[2px] bg-[#72b68f]/70" />
      <span className="rounded-[2px] bg-[#f5f0e8]/85" />
      <span className="rounded-[2px] bg-[#72b68f]/65" />
      <span className="rounded-[2px] bg-[#f5f0e8]" />
      <span className="rounded-[2px] bg-[#f5f0e8]/70" />
    </div>
  );
}

function SidebarBody({ pathname, usuario, logout, collapsed, onNavigate }) {
  const itensVisiveis = navItems.filter((item) => usuario && item.niveis.includes(usuario.nivel_acesso));

  return (
    <div className="flex h-full flex-col bg-[#111411] text-[#f5f0e8]">
      <div className="flex h-12 items-center gap-3 border-b border-white/8 px-4">
        <BrandMark />
        {!collapsed && (
          <span className="text-sm font-semibold tracking-[-0.02em]">
            Tech<span className="text-[#72b68f]">Rent</span>
          </span>
        )}
      </div>

      <div className="flex-1 px-2 py-4">
        <p className={cn('px-3 pb-2 text-[11px] font-medium text-white/45', collapsed && 'hidden')}>
          Navegacao
        </p>
        <div className="space-y-1">
          {itensVisiveis.map((item) => {
            const ativo = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all',
                  ativo
                    ? 'bg-[#202821] text-white shadow-[inset_0_0_0_1px_rgba(114,182,143,0.28)]'
                    : 'text-white/74 hover:bg-white/[0.04] hover:text-white'
                )}
              >
                <Icon className={cn('h-4 w-4 shrink-0', ativo ? 'text-[#72b68f]' : 'text-white/68')} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/8 p-3">
        <Button
          variant="ghost"
          className={cn(
            'w-full rounded-xl border border-white/8 text-white/80 hover:bg-white/[0.05] hover:text-white',
            collapsed ? 'justify-center px-0' : 'justify-start gap-3'
          )}
          onClick={logout}
          title={collapsed ? 'Sair' : undefined}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && 'Sair'}
        </Button>
      </div>
    </div>
  );
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onOpenMobile,
  onCloseMobile,
}) {
  const pathname = usePathname();
  const { usuario, logout } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const titulo = useMemo(() => {
    if (pathname.startsWith('/equipamentos')) return 'Equipamentos';
    if (pathname.startsWith('/chamados')) return 'Chamados';
    if (pathname.startsWith('/manutencao')) return 'Manutencao';
    return 'Dashboard';
  }, [pathname]);

  const notificacoes = useMemo(() => {
    const base = [
      {
        titulo: 'Painel ativo',
        descricao: `Voce esta na area de ${titulo.toLowerCase()}.`,
      },
      {
        titulo: 'Sessao autenticada',
        descricao: `Perfil atual: ${usuario?.nivel_acesso ?? 'usuario'}.`,
      },
    ];

    if (usuario?.nivel_acesso === 'admin') {
      base.unshift({
        titulo: 'Acesso administrativo',
        descricao: 'Gerencie chamados, equipamentos e manutencao com visao completa.',
      });
    }

    return base;
  }, [titulo, usuario]);

  return (
    <>
      <aside
        className={cn(
          'hidden h-screen shrink-0 border-r border-white/8 bg-[#111411] transition-[width] duration-300 md:block',
          collapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        <SidebarBody
          pathname={pathname}
          usuario={usuario}
          logout={logout}
          collapsed={collapsed}
        />
      </aside>

      <div
        className="fixed inset-x-0 top-0 z-40 flex h-12 items-center border-b border-white/8 bg-[#111411]/95 text-[#f5f0e8] backdrop-blur md:left-auto"
        style={{ left: 0 }}
      >
        <div className="flex w-full items-center justify-between px-3 md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg text-white hover:bg-white/8 md:hidden"
              onClick={onOpenMobile}
            >
              <Menu className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hidden h-8 w-8 rounded-lg text-white hover:bg-white/8 md:flex"
              onClick={onToggleCollapsed}
              title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>

            <div className="h-5 w-px bg-white/10" />
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-white">{titulo}</span>
            </div>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              onClick={() => setNotificationsOpen((valor) => !valor)}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/75 transition-colors hover:bg-white/8 hover:text-white"
              aria-label="Abrir notificacoes"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#72b68f]" />
            </button>

            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1f2621] text-xs font-semibold text-white">
              {usuario?.nome?.[0] ?? 'U'}
            </div>

            {notificationsOpen && (
              <div className="absolute right-0 top-11 w-80 overflow-hidden rounded-2xl border border-white/10 bg-[#181c18] shadow-[0_24px_80px_rgba(0,0,0,0.4)]">
                <div className="border-b border-white/8 px-4 py-3">
                  <p className="text-sm font-medium text-white">Notificacoes</p>
                  <p className="mt-1 text-xs text-white/50">Atualizacoes do painel atual</p>
                </div>
                <div className="space-y-1 p-2">
                  {notificacoes.map((item) => (
                    <div key={item.titulo} className="rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.04]">
                      <p className="text-sm text-white">{item.titulo}</p>
                      <p className="mt-1 text-xs leading-5 text-white/55">{item.descricao}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 md:hidden" onClick={onCloseMobile}>
          <div
            className="h-full w-72 border-r border-white/10"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-12 items-center justify-end border-b border-white/8 bg-[#111411] px-3">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg text-white hover:bg-white/8"
                onClick={onCloseMobile}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="h-[calc(100%-3rem)]">
              <SidebarBody
                pathname={pathname}
                usuario={usuario}
                logout={logout}
                collapsed={false}
                onNavigate={onCloseMobile}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
