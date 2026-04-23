'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Activity, ArrowRight, ClipboardList, Plus, Wrench } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { manutencao as manutApi, chamados as chamadosApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function ManutencaoPage() {
  const { usuario } = useAuth();
  const isTecnico = usuario?.nivel_acesso === 'tecnico';

  const [lista, setLista] = useState([]);
  const [chamadosEmAtendimento, setChamadosEmAtendimento] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [form, setForm] = useState({ chamado_id: '', equipamento_id: '', descricao: '' });
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const [registros, chamados] = await Promise.all([
        manutApi.listar(),
        chamadosApi.listar(),
      ]);
      setLista(registros);
      setChamadosEmAtendimento(chamados.filter((item) => item.status === 'em_atendimento'));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const metricas = useMemo(() => [
    { label: 'registros', value: lista.length, tone: 'text-[#72b68f]' },
    { label: 'fila ativa', value: chamadosEmAtendimento.length, tone: 'text-[#caa36b]' },
    { label: 'tecnico logado', value: usuario?.nome?.split(' ')[0] ?? '--', tone: 'text-[#8bb6d6]', mono: true },
  ], [chamadosEmAtendimento.length, lista.length, usuario]);

  function selecionarChamado(chamadoId) {
    const chamado = chamadosEmAtendimento.find((item) => String(item.id) === chamadoId);
    setForm({
      chamado_id: chamadoId,
      equipamento_id: chamado ? String(chamado.equipamento_id) : '',
      descricao: '',
    });
  }

  async function registrar() {
    if (!form.chamado_id || !form.equipamento_id || !form.descricao) {
      toast.error('Todos os campos sao obrigatorios.');
      return;
    }

    setSalvando(true);
    try {
      await manutApi.registrar({
        chamado_id: Number(form.chamado_id),
        equipamento_id: Number(form.equipamento_id),
        descricao: form.descricao,
      });
      toast.success('Reparo registrado com sucesso.');
      setDialogAberto(false);
      setForm({ chamado_id: '', equipamento_id: '', descricao: '' });
      carregar();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSalvando(false);
    }
  }

  function formatarData(dataIso) {
    if (!dataIso) return '--';
    return new Date(dataIso).toLocaleString('pt-BR');
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[28px] border border-white/8 bg-[linear-gradient(135deg,#1b211c_0%,#171b18_55%,#141714_100%)] p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-[#72b68f]">
              manutencao
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/55">
              console tecnico
            </span>
          </div>

          <h1 className="mt-5 max-w-[13ch] text-4xl font-light tracking-[-0.06em] text-[#f5f0e8] md:text-5xl">
            Registre reparos e acompanhe a fila operacional.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55 md:text-base">
            Mantenha o historico tecnico ligado ao chamado, equipamento e responsavel, com leitura clara para execucao e auditoria.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {isTecnico && (
              <Button
                className="rounded-xl border border-[#72b68f]/25 bg-[#72b68f] px-5 text-[#112318] hover:bg-[#88c79f]"
                onClick={() => setDialogAberto(true)}
              >
                <Plus className="h-4 w-4" />
                Registrar reparo
              </Button>
            )}
            <div className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-white/60">
              {chamadosEmAtendimento.length} chamados aguardando acao tecnica
            </div>
          </div>
        </div>

        <div className="grid gap-px overflow-hidden rounded-[28px] border border-white/8 bg-white/5 md:grid-cols-3 xl:grid-cols-1">
          {metricas.map((item) => (
            <div key={item.label} className="bg-[#1a1f1a] p-5">
              <p className={item.mono ? `font-mono text-3xl uppercase tracking-[-0.04em] ${item.tone}` : `text-4xl font-light tracking-[-0.05em] ${item.tone}`}>
                {item.value}
              </p>
              <p className="mt-2 text-sm text-white/50">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[28px] border border-white/8 bg-[#181c18]">
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#72b68f]/12 text-[#72b68f]">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#f5f0e8]">Fila em atendimento</p>
                <p className="text-xs text-white/45">Chamados prontos para registro de manutencao</p>
              </div>
            </div>
          </div>

          <div className="p-4">
            {carregando ? (
              <div className="flex items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/12 border-t-[#72b68f]" />
              </div>
            ) : chamadosEmAtendimento.length === 0 ? (
              <div className="rounded-[22px] border border-white/8 bg-white/[0.02] px-4 py-12 text-center text-sm text-white/50">
                Nenhum chamado em atendimento no momento.
              </div>
            ) : (
              <div className="space-y-3">
                {chamadosEmAtendimento.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4 transition-colors hover:border-[#72b68f]/20 hover:bg-white/[0.05]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#f5f0e8]">
                          #{item.id} {item.titulo}
                        </p>
                        <p className="mt-1 truncate text-xs text-white/45">
                          {item.equipamento_nome ?? 'Equipamento'} {item.patrimonio ? `· ${item.patrimonio}` : ''}
                        </p>
                      </div>
                      <span className="rounded-full border border-[#caa36b]/25 bg-[#caa36b]/10 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-[#caa36b]">
                        atendimento
                      </span>
                    </div>

                    {isTecnico && (
                      <Button
                        variant="ghost"
                        className="mt-4 h-9 rounded-xl border border-white/8 bg-white/[0.03] px-3 text-white/80 hover:bg-white/[0.06] hover:text-white"
                        onClick={() => {
                          selecionarChamado(String(item.id));
                          setDialogAberto(true);
                        }}
                      >
                        Abrir registro
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/8 bg-[#181c18]">
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#8bb6d6]/12 text-[#8bb6d6]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#f5f0e8]">Historico de manutencao</p>
                <p className="text-xs text-white/45">Ultimos reparos registrados no sistema</p>
              </div>
            </div>
          </div>

          <div className="p-3 md:p-4">
            {carregando ? (
              <div className="flex items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/12 border-t-[#72b68f]" />
              </div>
            ) : lista.length === 0 ? (
              <div className="rounded-[22px] border border-white/8 bg-white/[0.02] px-4 py-12 text-center text-sm text-white/50">
                Nenhum registro de manutencao encontrado.
              </div>
            ) : (
              <Table className="w-full text-sm">
                <TableHeader>
                  <TableRow className="border-white/8 hover:bg-transparent">
                    <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">ID</TableHead>
                    <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Chamado</TableHead>
                    <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Equipamento</TableHead>
                    <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Tecnico</TableHead>
                    <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Descricao</TableHead>
                    <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lista.map((item) => (
                    <TableRow key={item.id} className="border-white/8 hover:bg-white/[0.03]">
                      <TableCell className="font-mono text-xs uppercase tracking-[0.14em] text-white/45">
                        #{item.id}
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-[#f5f0e8]">#{item.chamado_id}</span>
                        {item.chamado_titulo && (
                          <p className="max-w-[180px] truncate text-xs text-white/45">
                            {item.chamado_titulo}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-white/58">
                        {item.equipamento_nome ?? '--'}
                        {item.patrimonio && (
                          <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/40">
                            {item.patrimonio}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-white/58">{item.tecnico_nome ?? '--'}</TableCell>
                      <TableCell className="max-w-[260px]">
                        <p className="line-clamp-2 text-sm text-[#f5f0e8]">{item.descricao}</p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-white/45">
                        {formatarData(item.registrado_em)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </section>

      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="border border-white/10 bg-[#181c18] text-[#f5f0e8] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light tracking-[-0.04em] text-[#f5f0e8]">
              Registrar reparo
            </DialogTitle>
            <DialogDescription className="text-white/50">
              Selecione um chamado em atendimento e descreva o reparo executado.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-white/80">Chamado em atendimento*</Label>
              <Select value={form.chamado_id} onValueChange={selecionarChamado}>
                <SelectTrigger className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8]">
                  <SelectValue placeholder="Selecione o chamado" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#181c18] text-[#f5f0e8]">
                  {chamadosEmAtendimento.length === 0 ? (
                    <SelectItem value="__none__" disabled>
                      Nenhum chamado em atendimento
                    </SelectItem>
                  ) : (
                    chamadosEmAtendimento.map((item) => (
                      <SelectItem key={item.id} value={String(item.id)}>
                        #{item.id} - {item.titulo}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mn-desc" className="text-white/80">Descricao do reparo*</Label>
              <Textarea
                id="mn-desc"
                value={form.descricao}
                onChange={(event) => setForm({ ...form, descricao: event.target.value })}
                placeholder="Descreva o que foi feito para resolver o problema"
                rows={5}
                className="rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8] placeholder:text-white/35"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogAberto(false)}
              className="border-white/10 bg-transparent text-white/80 hover:bg-white/[0.05] hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              onClick={registrar}
              disabled={salvando}
              className="border border-[#72b68f]/25 bg-[#72b68f] text-[#112318] hover:bg-[#88c79f]"
            >
              {salvando ? 'Registrando...' : 'Registrar reparo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
