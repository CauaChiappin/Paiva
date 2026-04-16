'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Wrench } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { manutencao as manutApi, chamados as chamadosApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

export default function ManutencaoPage() {
  const { usuario } = useAuth();
  const isTecnico = usuario?.nivel_acesso === 'tecnico';
  const isAdmin = usuario?.nivel_acesso === 'admin';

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
      // Apenas chamados em_atendimento podem ter manutenção registrada
      setChamadosEmAtendimento(chamados.filter((c) => c.status === 'em_atendimento'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  function selecionarChamado(chamadoId) {
    const chamado = chamadosEmAtendimento.find((c) => String(c.id) === chamadoId);
    setForm({
      chamado_id: chamadoId,
      equipamento_id: chamado ? String(chamado.equipamento_id) : '',
      descricao: '',
    });
  }

  async function registrar() {
    if (!form.chamado_id || !form.equipamento_id || !form.descricao) {
      toast.error('Todos os campos são obrigatórios.');
      return;
    }
    setSalvando(true);
    try {
      await manutApi.registrar({
        chamado_id: Number(form.chamado_id),
        equipamento_id: Number(form.equipamento_id),
        descricao: form.descricao,
      });
      toast.success('Manutenção registrada! Chamado marcado como resolvido.');
      setDialogAberto(false);
      setForm({ chamado_id: '', equipamento_id: '', descricao: '' });
      carregar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSalvando(false);
    }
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
            <Wrench className="h-6 w-6" /> Histórico de Manutenção
          </h1>
          <p className="text-muted-foreground mt-1">
            Registro de todos os reparos realizados pela equipe técnica.
          </p>
        </div>
        {isTecnico && (
          <Button onClick={() => setDialogAberto(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Registrar Reparo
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
              Nenhum registro de manutenção encontrado.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Chamado</TableHead>
                  <TableHead>Equipamento</TableHead>
                  <TableHead>Técnico</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Registrado em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lista.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">#{r.id}</TableCell>
                    <TableCell>
                      <span className="font-medium">#{r.chamado_id}</span>
                      {r.chamado_titulo && (
                        <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                          {r.chamado_titulo}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {r.equipamento_nome ?? '—'}
                      {r.patrimonio && (
                        <p className="text-xs text-muted-foreground">{r.patrimonio}</p>
                      )}
                    </TableCell>
                    <TableCell>{r.tecnico_nome ?? '—'}</TableCell>
                    <TableCell className="max-w-[250px]">
                      <p className="line-clamp-2 text-sm">{r.descricao}</p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatarData(r.registrado_em)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Registrar Reparo */}
      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Registrar Reparo</DialogTitle>
            <DialogDescription>
              Selecione o chamado em atendimento e descreva o que foi feito.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Chamado em Atendimento*</Label>
              <Select value={form.chamado_id} onValueChange={selecionarChamado}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o chamado" />
                </SelectTrigger>
                <SelectContent>
                  {chamadosEmAtendimento.length === 0 ? (
                    <SelectItem value="__none__" disabled>
                      Nenhum chamado em atendimento
                    </SelectItem>
                  ) : (
                    chamadosEmAtendimento.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        #{c.id} — {c.titulo}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="mn-desc">Descrição do Reparo*</Label>
              <Textarea
                id="mn-desc"
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                placeholder="Descreva detalhadamente o que foi feito para resolver o problema..."
                rows={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogAberto(false)}>Cancelar</Button>
            <Button onClick={registrar} disabled={salvando}>
              {salvando ? 'Registrando...' : 'Registrar Reparo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
