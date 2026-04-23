'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ClipboardCheck, Eye, Plus, Ticket } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { chamados as chamadosApi, equipamentos as equipApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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

const statusConfig = {
  aberto: { label: 'aberto', variant: 'info' },
  em_atendimento: { label: 'em_atendimento', variant: 'warning' },
  resolvido: { label: 'resolvido', variant: 'success' },
  cancelado: { label: 'cancelado', variant: 'destructive' },
};

const prioridadeConfig = {
  baixa: { label: 'baixa', variant: 'secondary' },
  media: { label: 'media', variant: 'warning' },
  alta: { label: 'alta', variant: 'destructive' },
};

export default function ChamadosPage() {
  const { usuario } = useAuth();
  const isAdmin = usuario?.nivel_acesso === 'admin';
  const isTecnico = usuario?.nivel_acesso === 'tecnico';
  const isCliente = usuario?.nivel_acesso === 'cliente';

  const [lista, setLista] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [dialogNovo, setDialogNovo] = useState(false);
  const [formNovo, setFormNovo] = useState({ titulo: '', descricao: '', equipamento_id: '', prioridade: 'media' });
  const [salvandoNovo, setSalvandoNovo] = useState(false);

  const [dialogStatus, setDialogStatus] = useState(false);
  const [chamadoSelecionado, setChamadoSelecionado] = useState(null);
  const [novoStatus, setNovoStatus] = useState('');
  const [salvandoStatus, setSalvandoStatus] = useState(false);

  const [dialogDetalhes, setDialogDetalhes] = useState(false);
  const [chamadoDetalhes, setChamadoDetalhes] = useState(null);

  async function carregar() {
    try {
      const [listaChamados, listaEquip] = await Promise.all([
        chamadosApi.listar(),
        equipApi.listar(),
      ]);
      setLista(listaChamados);
      setEquipamentos(listaEquip.filter((item) => item.status === 'operacional'));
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
    { label: 'abertos', value: lista.filter((item) => item.status === 'aberto').length, tone: 'text-[#72b68f]' },
    { label: 'em atendimento', value: lista.filter((item) => item.status === 'em_atendimento').length, tone: 'text-[#caa36b]' },
    { label: 'resolvidos', value: lista.filter((item) => item.status === 'resolvido').length, tone: 'text-[#8bb6d6]' },
    { label: 'alta prioridade', value: lista.filter((item) => item.prioridade === 'alta').length, tone: 'text-[#c87960]' },
  ], [lista]);

  async function criarChamado() {
    if (!formNovo.titulo || !formNovo.equipamento_id) {
      toast.error('Titulo e equipamento sao obrigatorios.');
      return;
    }

    setSalvandoNovo(true);
    try {
      await chamadosApi.criar({
        titulo: formNovo.titulo,
        descricao: formNovo.descricao || null,
        equipamento_id: Number(formNovo.equipamento_id),
        prioridade: formNovo.prioridade,
      });
      toast.success('Chamado aberto com sucesso.');
      setDialogNovo(false);
      setFormNovo({ titulo: '', descricao: '', equipamento_id: '', prioridade: 'media' });
      carregar();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSalvandoNovo(false);
    }
  }

  function abrirDialogStatus(chamado) {
    setChamadoSelecionado(chamado);
    setNovoStatus(chamado.status);
    setDialogStatus(true);
  }

  async function atualizarStatus() {
    if (!novoStatus) return;

    setSalvandoStatus(true);
    try {
      await chamadosApi.atualizarStatus(
        chamadoSelecionado.id,
        novoStatus,
        (isTecnico || isAdmin) ? usuario.id : undefined
      );
      toast.success('Status atualizado.');
      setDialogStatus(false);
      carregar();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSalvandoStatus(false);
    }
  }

  function verDetalhes(chamado) {
    setChamadoDetalhes(chamado);
    setDialogDetalhes(true);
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
              fluxo de chamados
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/55">
              triagem e atendimento
            </span>
          </div>

          <h1 className="mt-5 max-w-[14ch] text-4xl font-light tracking-[-0.06em] text-[#f5f0e8] md:text-5xl">
            Acompanhe abertura, prioridade e resolucao em uma mesma visao.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55 md:text-base">
            {isCliente
              ? 'Abra pedidos rapidamente e acompanhe as mudancas de status sem perder o contexto do equipamento.'
              : 'Gerencie a fila completa, consulte prioridades e atualize o andamento dos atendimentos em tempo real.'}
          </p>

          {(isCliente || isAdmin) && (
            <div className="mt-8">
              <Button
                className="rounded-xl border border-[#72b68f]/25 bg-[#72b68f] px-5 text-[#112318] hover:bg-[#88c79f]"
                onClick={() => setDialogNovo(true)}
              >
                <Plus className="h-4 w-4" />
                Novo chamado
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-white/8 bg-white/5">
          {metricas.map((item) => (
            <div key={item.label} className="bg-[#1a1f1a] p-5">
              <p className={`text-4xl font-light tracking-[-0.05em] ${item.tone}`}>{item.value}</p>
              <p className="mt-2 text-sm text-white/50">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-white/8 bg-[#181c18]">
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#8bb6d6]/12 text-[#8bb6d6]">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#f5f0e8]">Lista de chamados</p>
              <p className="text-xs text-white/45">Status, prioridade e historico do atendimento</p>
            </div>
          </div>
        </div>

        <div className="p-3 md:p-4">
          {carregando ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/12 border-t-[#72b68f]" />
            </div>
          ) : lista.length === 0 ? (
            <div className="rounded-[22px] border border-white/8 bg-white/[0.02] px-4 py-12 text-center text-sm text-white/50">
              Nenhum chamado encontrado.
            </div>
          ) : (
            <Table className="w-full text-sm">
              <TableHeader>
                <TableRow className="border-white/8 hover:bg-transparent">
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">ID</TableHead>
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Titulo</TableHead>
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Prioridade</TableHead>
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Status</TableHead>
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Equipamento</TableHead>
                  {!isCliente && <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Solicitante</TableHead>}
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Aberto em</TableHead>
                  <TableHead className="text-right text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Acoes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lista.map((item) => {
                  const status = statusConfig[item.status] ?? { label: item.status, variant: 'outline' };
                  const prioridade = prioridadeConfig[item.prioridade] ?? { label: item.prioridade, variant: 'outline' };

                  return (
                    <TableRow key={item.id} className="border-white/8 hover:bg-white/[0.03]">
                      <TableCell className="font-mono text-xs uppercase tracking-[0.14em] text-white/45">
                        #{item.id}
                      </TableCell>
                      <TableCell className="max-w-[260px] truncate font-medium text-[#f5f0e8]">
                        {item.titulo}
                      </TableCell>
                      <TableCell>
                        <Badge variant={prioridade.variant}>{prioridade.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell className="text-white/58">{item.equipamento_nome ?? '--'}</TableCell>
                      {!isCliente && <TableCell className="text-white/58">{item.cliente_nome ?? '--'}</TableCell>}
                      <TableCell className="text-xs text-white/45">{formatarData(item.aberto_em)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-white/70 hover:bg-white/[0.06] hover:text-white"
                            onClick={() => verDetalhes(item)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {(isAdmin || isTecnico) && item.status !== 'resolvido' && item.status !== 'cancelado' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-white/10 bg-white/[0.03] text-white/80 hover:bg-white/[0.06] hover:text-white"
                              onClick={() => abrirDialogStatus(item)}
                            >
                              Atualizar
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </section>

      <Dialog open={dialogNovo} onOpenChange={setDialogNovo}>
        <DialogContent className="border border-white/10 bg-[#181c18] text-[#f5f0e8] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light tracking-[-0.04em] text-[#f5f0e8]">Abrir novo chamado</DialogTitle>
            <DialogDescription className="text-white/50">
              Descreva o problema para iniciar o atendimento.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="ch-titulo" className="text-white/80">Titulo*</Label>
              <Input
                id="ch-titulo"
                value={formNovo.titulo}
                onChange={(event) => setFormNovo({ ...formNovo, titulo: event.target.value })}
                placeholder="Resumo do problema"
                className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8] placeholder:text-white/35"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ch-equip" className="text-white/80">Equipamento*</Label>
              <Select
                value={formNovo.equipamento_id}
                onValueChange={(valor) => setFormNovo({ ...formNovo, equipamento_id: valor })}
              >
                <SelectTrigger id="ch-equip" className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8]">
                  <SelectValue placeholder="Selecione o equipamento" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#181c18] text-[#f5f0e8]">
                  {equipamentos.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.nome} {item.patrimonio ? `(${item.patrimonio})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ch-prioridade" className="text-white/80">Prioridade</Label>
              <Select
                value={formNovo.prioridade}
                onValueChange={(valor) => setFormNovo({ ...formNovo, prioridade: valor })}
              >
                <SelectTrigger id="ch-prioridade" className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#181c18] text-[#f5f0e8]">
                  <SelectItem value="baixa">Baixa</SelectItem>
                  <SelectItem value="media">Media</SelectItem>
                  <SelectItem value="alta">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ch-desc" className="text-white/80">Descricao</Label>
              <Textarea
                id="ch-desc"
                value={formNovo.descricao}
                onChange={(event) => setFormNovo({ ...formNovo, descricao: event.target.value })}
                placeholder="Descreva o problema com detalhes"
                rows={4}
                className="rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8] placeholder:text-white/35"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogNovo(false)}
              className="border-white/10 bg-transparent text-white/80 hover:bg-white/[0.05] hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              onClick={criarChamado}
              disabled={salvandoNovo}
              className="border border-[#72b68f]/25 bg-[#72b68f] text-[#112318] hover:bg-[#88c79f]"
            >
              {salvandoNovo ? 'Abrindo...' : 'Abrir chamado'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialogStatus} onOpenChange={setDialogStatus}>
        <DialogContent className="border border-white/10 bg-[#181c18] text-[#f5f0e8] sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light tracking-[-0.04em] text-[#f5f0e8]">Atualizar status</DialogTitle>
            <DialogDescription className="text-white/50">
              Chamado #{chamadoSelecionado?.id}: {chamadoSelecionado?.titulo}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-white/80">Novo status</Label>
              <Select value={novoStatus} onValueChange={setNovoStatus}>
                <SelectTrigger className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#181c18] text-[#f5f0e8]">
                  <SelectItem value="aberto">Aberto</SelectItem>
                  <SelectItem value="em_atendimento">Em atendimento</SelectItem>
                  <SelectItem value="resolvido">Resolvido</SelectItem>
                  <SelectItem value="cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogStatus(false)}
              className="border-white/10 bg-transparent text-white/80 hover:bg-white/[0.05] hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              onClick={atualizarStatus}
              disabled={salvandoStatus}
              className="border border-[#72b68f]/25 bg-[#72b68f] text-[#112318] hover:bg-[#88c79f]"
            >
              {salvandoStatus ? 'Salvando...' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialogDetalhes} onOpenChange={setDialogDetalhes}>
        <DialogContent className="border border-white/10 bg-[#181c18] text-[#f5f0e8] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light tracking-[-0.04em] text-[#f5f0e8]">
              Detalhes do chamado #{chamadoDetalhes?.id}
            </DialogTitle>
          </DialogHeader>

          {chamadoDetalhes && (
            <div className="space-y-4 text-sm text-white/55">
              <div>
                <span className="text-[#f5f0e8]">Titulo:</span> {chamadoDetalhes.titulo}
              </div>
              {chamadoDetalhes.descricao && (
                <div>
                  <span className="text-[#f5f0e8]">Descricao:</span> {chamadoDetalhes.descricao}
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                <Badge variant={statusConfig[chamadoDetalhes.status]?.variant ?? 'outline'}>
                  {statusConfig[chamadoDetalhes.status]?.label ?? chamadoDetalhes.status}
                </Badge>
                <Badge variant={prioridadeConfig[chamadoDetalhes.prioridade]?.variant ?? 'outline'}>
                  {prioridadeConfig[chamadoDetalhes.prioridade]?.label ?? chamadoDetalhes.prioridade}
                </Badge>
              </div>
              <div>
                <span className="text-[#f5f0e8]">Equipamento:</span> {chamadoDetalhes.equipamento_nome ?? '--'}
                {chamadoDetalhes.patrimonio ? ` (${chamadoDetalhes.patrimonio})` : ''}
              </div>
              <div>
                <span className="text-[#f5f0e8]">Solicitante:</span> {chamadoDetalhes.cliente_nome ?? '--'}
              </div>
              {chamadoDetalhes.tecnico_nome && (
                <div>
                  <span className="text-[#f5f0e8]">Tecnico:</span> {chamadoDetalhes.tecnico_nome}
                </div>
              )}
              <div>
                <span className="text-[#f5f0e8]">Aberto em:</span> {formatarData(chamadoDetalhes.aberto_em)}
              </div>
              <div>
                <span className="text-[#f5f0e8]">Atualizado em:</span> {formatarData(chamadoDetalhes.atualizado_em)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
