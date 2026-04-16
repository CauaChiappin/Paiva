'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Ticket, Eye } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { chamados as chamadosApi, equipamentos as equipApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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
  aberto: { label: 'Aberto', variant: 'info' },
  em_atendimento: { label: 'Em Atendimento', variant: 'warning' },
  resolvido: { label: 'Resolvido', variant: 'success' },
  cancelado: { label: 'Cancelado', variant: 'destructive' },
};

const prioridadeConfig = {
  baixa: { label: 'Baixa', variant: 'secondary' },
  media: { label: 'Média', variant: 'warning' },
  alta: { label: 'Alta', variant: 'destructive' },
};

export default function ChamadosPage() {
  const { usuario } = useAuth();
  const isAdmin = usuario?.nivel_acesso === 'admin';
  const isTecnico = usuario?.nivel_acesso === 'tecnico';
  const isCliente = usuario?.nivel_acesso === 'cliente';

  const [lista, setLista] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Dialog novo chamado
  const [dialogNovo, setDialogNovo] = useState(false);
  const [formNovo, setFormNovo] = useState({ titulo: '', descricao: '', equipamento_id: '', prioridade: 'media' });
  const [salvandoNovo, setSalvandoNovo] = useState(false);

  // Dialog atualizar status
  const [dialogStatus, setDialogStatus] = useState(false);
  const [chamadoSelecionado, setChamadoSelecionado] = useState(null);
  const [novoStatus, setNovoStatus] = useState('');
  const [salvandoStatus, setSalvandoStatus] = useState(false);

  // Dialog detalhes
  const [dialogDetalhes, setDialogDetalhes] = useState(false);
  const [chamadoDetalhes, setChamadoDetalhes] = useState(null);

  async function carregar() {
    try {
      const [listaChamados, listaEquip] = await Promise.all([
        chamadosApi.listar(),
        equipApi.listar(),
      ]);
      setLista(listaChamados);
      setEquipamentos(listaEquip.filter((e) => e.status === 'operacional'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  async function criarChamado() {
    if (!formNovo.titulo || !formNovo.equipamento_id) {
      toast.error('Título e equipamento são obrigatórios.');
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
      toast.success('Chamado aberto com sucesso!');
      setDialogNovo(false);
      setFormNovo({ titulo: '', descricao: '', equipamento_id: '', prioridade: 'media' });
      carregar();
    } catch (err) {
      toast.error(err.message);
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
      toast.success('Status atualizado!');
      setDialogStatus(false);
      carregar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSalvandoStatus(false);
    }
  }

  function verDetalhes(chamado) {
    setChamadoDetalhes(chamado);
    setDialogDetalhes(true);
  }

  function formatarData(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('pt-BR');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Ticket className="h-6 w-6" /> Chamados
          </h1>
          <p className="text-muted-foreground mt-1">
            {isCliente ? 'Abra e acompanhe seus chamados de TI.' : 'Gerencie todos os chamados do sistema.'}
          </p>
        </div>
        {(isCliente || isAdmin) && (
          <Button onClick={() => setDialogNovo(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Novo Chamado
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          {carregando ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : lista.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              Nenhum chamado encontrado.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Prioridade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Equipamento</TableHead>
                  {!isCliente && <TableHead>Solicitante</TableHead>}
                  <TableHead>Aberto em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lista.map((c) => {
                  const sCfg = statusConfig[c.status] ?? { label: c.status, variant: 'outline' };
                  const pCfg = prioridadeConfig[c.prioridade] ?? { label: c.prioridade, variant: 'outline' };
                  return (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">#{c.id}</TableCell>
                      <TableCell className="font-medium max-w-[200px] truncate">{c.titulo}</TableCell>
                      <TableCell>
                        <Badge variant={pCfg.variant}>{pCfg.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={sCfg.variant}>{sCfg.label}</Badge>
                      </TableCell>
                      <TableCell>{c.equipamento_nome ?? '—'}</TableCell>
                      {!isCliente && <TableCell>{c.cliente_nome ?? '—'}</TableCell>}
                      <TableCell className="text-xs text-muted-foreground">
                        {formatarData(c.aberto_em)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => verDetalhes(c)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {(isAdmin || isTecnico) &&
                            c.status !== 'resolvido' &&
                            c.status !== 'cancelado' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => abrirDialogStatus(c)}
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
        </CardContent>
      </Card>

      {/* Dialog: Novo Chamado */}
      <Dialog open={dialogNovo} onOpenChange={setDialogNovo}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Abrir Novo Chamado</DialogTitle>
            <DialogDescription>
              Descreva o problema para que nossa equipe possa atendê-lo.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="ch-titulo">Título*</Label>
              <Input
                id="ch-titulo"
                value={formNovo.titulo}
                onChange={(e) => setFormNovo({ ...formNovo, titulo: e.target.value })}
                placeholder="Resumo do problema"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ch-equip">Equipamento*</Label>
              <Select
                value={formNovo.equipamento_id}
                onValueChange={(v) => setFormNovo({ ...formNovo, equipamento_id: v })}
              >
                <SelectTrigger id="ch-equip">
                  <SelectValue placeholder="Selecione o equipamento" />
                </SelectTrigger>
                <SelectContent>
                  {equipamentos.map((e) => (
                    <SelectItem key={e.id} value={String(e.id)}>
                      {e.nome} {e.patrimonio ? `(${e.patrimonio})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ch-prioridade">Prioridade</Label>
              <Select
                value={formNovo.prioridade}
                onValueChange={(v) => setFormNovo({ ...formNovo, prioridade: v })}
              >
                <SelectTrigger id="ch-prioridade">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="baixa">Baixa</SelectItem>
                  <SelectItem value="media">Média</SelectItem>
                  <SelectItem value="alta">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ch-desc">Descrição</Label>
              <Textarea
                id="ch-desc"
                value={formNovo.descricao}
                onChange={(e) => setFormNovo({ ...formNovo, descricao: e.target.value })}
                placeholder="Descreva o problema com detalhes..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogNovo(false)}>Cancelar</Button>
            <Button onClick={criarChamado} disabled={salvandoNovo}>
              {salvandoNovo ? 'Abrindo...' : 'Abrir Chamado'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Atualizar Status */}
      <Dialog open={dialogStatus} onOpenChange={setDialogStatus}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Atualizar Status</DialogTitle>
            <DialogDescription>
              Chamado #{chamadoSelecionado?.id}: {chamadoSelecionado?.titulo}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Novo Status</Label>
              <Select value={novoStatus} onValueChange={setNovoStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aberto">Aberto</SelectItem>
                  <SelectItem value="em_atendimento">Em Atendimento</SelectItem>
                  <SelectItem value="resolvido">Resolvido</SelectItem>
                  <SelectItem value="cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogStatus(false)}>Cancelar</Button>
            <Button onClick={atualizarStatus} disabled={salvandoStatus}>
              {salvandoStatus ? 'Salvando...' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Detalhes */}
      <Dialog open={dialogDetalhes} onOpenChange={setDialogDetalhes}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Detalhes do Chamado #{chamadoDetalhes?.id}</DialogTitle>
          </DialogHeader>
          {chamadoDetalhes && (
            <div className="space-y-3 text-sm">
              <div>
                <span className="font-semibold">Título: </span>
                {chamadoDetalhes.titulo}
              </div>
              {chamadoDetalhes.descricao && (
                <div>
                  <span className="font-semibold">Descrição: </span>
                  {chamadoDetalhes.descricao}
                </div>
              )}
              <div className="flex gap-4">
                <div>
                  <span className="font-semibold">Status: </span>
                  <Badge variant={statusConfig[chamadoDetalhes.status]?.variant ?? 'outline'}>
                    {statusConfig[chamadoDetalhes.status]?.label ?? chamadoDetalhes.status}
                  </Badge>
                </div>
                <div>
                  <span className="font-semibold">Prioridade: </span>
                  <Badge variant={prioridadeConfig[chamadoDetalhes.prioridade]?.variant ?? 'outline'}>
                    {prioridadeConfig[chamadoDetalhes.prioridade]?.label ?? chamadoDetalhes.prioridade}
                  </Badge>
                </div>
              </div>
              <div>
                <span className="font-semibold">Equipamento: </span>
                {chamadoDetalhes.equipamento_nome ?? '—'}
                {chamadoDetalhes.patrimonio ? ` (${chamadoDetalhes.patrimonio})` : ''}
              </div>
              <div>
                <span className="font-semibold">Solicitante: </span>
                {chamadoDetalhes.cliente_nome ?? '—'}
              </div>
              {chamadoDetalhes.tecnico_nome && (
                <div>
                  <span className="font-semibold">Técnico: </span>
                  {chamadoDetalhes.tecnico_nome}
                </div>
              )}
              <div>
                <span className="font-semibold">Aberto em: </span>
                {formatarData(chamadoDetalhes.aberto_em)}
              </div>
              <div>
                <span className="font-semibold">Atualizado em: </span>
                {formatarData(chamadoDetalhes.atualizado_em)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
