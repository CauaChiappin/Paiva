'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { dashboard as dashboardApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Ticket,
  Monitor,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Wrench,
} from 'lucide-react';

const statusChamadoConfig = {
  aberto: { label: 'Aberto', variant: 'info', icon: Clock },
  em_atendimento: { label: 'Em Atendimento', variant: 'warning', icon: Wrench },
  resolvido: { label: 'Resolvido', variant: 'success', icon: CheckCircle2 },
  cancelado: { label: 'Cancelado', variant: 'destructive', icon: XCircle },
};

const statusEquipConfig = {
  operacional: { label: 'Operacional', variant: 'success', icon: CheckCircle2 },
  em_manutencao: { label: 'Em Manutencao', variant: 'warning', icon: Wrench },
  desativado: { label: 'Desativado', variant: 'destructive', icon: XCircle },
};

function StatCard({ titulo, valor, icon: Icon }) {
  return (
    <Card className="border border-white/8 bg-[#1c211d] text-[#f5f0e8] shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-white/55">{titulo}</CardTitle>
        <Icon className="h-4 w-4 text-[#72b68f]" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-light tracking-[-0.05em] text-[#f5f0e8]">{valor}</div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { usuario } = useAuth();
  const [dados, setDados] = useState(null);
  const [painelTecnico, setPainelTecnico] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      try {
        if (usuario?.nivel_acesso === 'admin') {
          const res = await dashboardApi.admin();
          setDados(res);
        }
        if (usuario?.nivel_acesso === 'admin' || usuario?.nivel_acesso === 'tecnico') {
          const painel = await dashboardApi.tecnico();
          setPainelTecnico(painel);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCarregando(false);
      }
    }
    if (usuario) carregar();
  }, [usuario]);

  const metricasTecnicas = useMemo(() => {
    const abertos = painelTecnico.filter((item) => item.status === 'aberto').length;
    const emAtendimento = painelTecnico.filter((item) => item.status === 'em_atendimento').length;
    const alta = painelTecnico.filter((item) => item.prioridade === 'alta').length;

    return [
      { label: 'abertos', value: abertos, tone: 'text-[#72b68f]' },
      { label: 'em atendimento', value: emAtendimento, tone: 'text-[#caa36b]' },
      { label: 'alta prioridade', value: alta, tone: 'text-[#c87960]' },
    ];
  }, [painelTecnico]);

  if (carregando) {
    return (
      <div className="flex h-64 items-center justify-center p-4 md:p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/12 border-t-[#72b68f]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="rounded-[28px] border border-white/8 bg-[linear-gradient(135deg,#1b211c_0%,#171b18_55%,#141714_100%)] p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-[#72b68f]">
            dashboard
          </span>
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/55">
            visao geral
          </span>
        </div>
        <h1 className="mt-5 text-4xl font-light tracking-[-0.06em] text-[#f5f0e8] md:text-5xl">
          Ola, {usuario?.nome?.split(' ')[0]}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55 md:text-base">
          Bem-vindo ao TechRent, sistema de chamados e equipamentos de TI.
        </p>
      </div>

      {usuario?.nivel_acesso === 'admin' && dados && (
        <>
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-[#f5f0e8]">
              <Ticket className="h-5 w-5 text-[#72b68f]" /> Chamados
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {dados.chamados?.map((item) => {
                const cfg = statusChamadoConfig[item.status] ?? { label: item.status, icon: Clock };
                return (
                  <StatCard
                    key={item.status}
                    titulo={cfg.label}
                    valor={item.total}
                    icon={cfg.icon}
                  />
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-[#f5f0e8]">
              <Monitor className="h-5 w-5 text-[#72b68f]" /> Equipamentos
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {dados.equipamentos?.map((item) => {
                const cfg = statusEquipConfig[item.status] ?? { label: item.status, icon: Monitor };
                return (
                  <StatCard
                    key={item.status}
                    titulo={cfg.label}
                    valor={item.total}
                    icon={cfg.icon}
                  />
                );
              })}
            </div>
          </section>
        </>
      )}

      {(usuario?.nivel_acesso === 'admin' || usuario?.nivel_acesso === 'tecnico') && (
        <section className="grid gap-4 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="grid gap-px overflow-hidden rounded-[28px] border border-white/8 bg-white/5 md:grid-cols-3 lg:grid-cols-1">
            {metricasTecnicas.map((item) => (
              <div key={item.label} className="bg-[#1a1f1a] p-5">
                <p className={`text-4xl font-light tracking-[-0.05em] ${item.tone}`}>{item.value}</p>
                <p className="mt-2 text-sm text-white/50">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-[28px] border border-white/8 bg-[#181c18]">
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#c26b4f]/12 text-[#c26b4f]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#f5f0e8]">Chamados em aberto / atendimento</p>
                  <p className="text-xs text-white/45">Fila operacional priorizada para execucao</p>
                </div>
              </div>
            </div>

            <div className="p-4">
              {painelTecnico.length === 0 ? (
                <div className="rounded-[22px] border border-white/8 bg-white/[0.02] px-4 py-12 text-center text-sm text-white/50">
                  Nenhum chamado pendente no momento.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {painelTecnico.map((c) => {
                    const prioridadeCor = {
                      alta: 'destructive',
                      media: 'warning',
                      baixa: 'secondary',
                    };
                    const statusCfg = statusChamadoConfig[c.status] ?? { label: c.status, variant: 'outline' };
                    return (
                      <Card
                        key={c.chamado_id}
                        className="border border-white/8 bg-[#1c211d] text-[#f5f0e8] transition-colors duration-200 hover:border-[#72b68f]/30 hover:bg-[#202621]"
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="line-clamp-2 text-sm font-semibold leading-tight">
                              {c.titulo}
                            </CardTitle>
                            <Badge variant={prioridadeCor[c.prioridade] ?? 'outline'} className="shrink-0">
                              {c.prioridade}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-1.5 text-sm">
                          <p className="text-white/55">
                            <span className="font-medium text-[#f5f0e8]">Solicitante:</span> {c.solicitante}
                          </p>
                          <p className="text-white/55">
                            <span className="font-medium text-[#f5f0e8]">Equipamento:</span> {c.equipamento}
                          </p>
                          {c.tecnico_responsavel && (
                            <p className="text-white/55">
                              <span className="font-medium text-[#f5f0e8]">Tecnico:</span> {c.tecnico_responsavel}
                            </p>
                          )}
                          <div className="pt-1">
                            <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {usuario?.nivel_acesso === 'cliente' && (
        <Card className="border border-white/8 bg-[#1c211d] text-[#f5f0e8] shadow-none">
          <CardContent className="py-10 text-center">
            <Ticket className="mx-auto mb-4 h-12 w-12 text-[#72b68f]" />
            <p className="mb-1 text-lg font-medium text-[#f5f0e8]">Seus chamados</p>
            <p className="text-sm text-white/55">
              Acesse o menu <strong>Chamados</strong> para abrir ou acompanhar seus chamados de TI.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
