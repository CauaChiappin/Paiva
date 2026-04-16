'use client';

import { useEffect, useState } from 'react';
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
  em_manutencao: { label: 'Em Manutenção', variant: 'warning', icon: Wrench },
  desativado: { label: 'Desativado', variant: 'destructive', icon: XCircle },
};

function StatCard({ titulo, valor, icon: Icon, variant = 'default' }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{titulo}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{valor}</div>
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

  if (carregando) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Olá, {usuario?.nome?.split(' ')[0]} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          Bem-vindo ao TechRent — Sistema de Chamados de TI.
        </p>
      </div>

      {/* Cards de resumo — apenas admin */}
      {usuario?.nivel_acesso === 'admin' && dados && (
        <>
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Ticket className="h-5 w-5" /> Chamados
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
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Monitor className="h-5 w-5" /> Equipamentos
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

      {/* Painel do técnico */}
      {(usuario?.nivel_acesso === 'admin' || usuario?.nivel_acesso === 'tecnico') && (
        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" /> Chamados em Aberto / Atendimento
          </h2>
          {painelTecnico.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Nenhum chamado pendente no momento.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {painelTecnico.map((c) => {
                const prioridadeCor = {
                  alta: 'destructive',
                  media: 'warning',
                  baixa: 'secondary',
                };
                const statusCfg = statusChamadoConfig[c.status] ?? { label: c.status, variant: 'outline' };
                return (
                  <Card key={c.chamado_id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-sm font-semibold leading-tight line-clamp-2">
                          {c.titulo}
                        </CardTitle>
                        <Badge variant={prioridadeCor[c.prioridade] ?? 'outline'} className="shrink-0">
                          {c.prioridade}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-1.5 text-sm">
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Solicitante:</span> {c.solicitante}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Equipamento:</span> {c.equipamento}
                      </p>
                      {c.tecnico_responsavel && (
                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">Técnico:</span> {c.tecnico_responsavel}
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
        </section>
      )}

      {/* Cliente — mensagem simples */}
      {usuario?.nivel_acesso === 'cliente' && (
        <Card>
          <CardContent className="py-10 text-center">
            <Ticket className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-1">Seus chamados</p>
            <p className="text-muted-foreground text-sm">
              Acesse o menu <strong>Chamados</strong> para abrir ou acompanhar seus chamados de TI.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
