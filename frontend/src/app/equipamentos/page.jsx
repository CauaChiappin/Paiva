'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Boxes, Monitor, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { equipamentos as equipApi } from '@/lib/api';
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
  operacional: { label: 'operacional', variant: 'success' },
  em_manutencao: { label: 'em_manutencao', variant: 'warning' },
  desativado: { label: 'desativado', variant: 'destructive' },
};

const FORM_INICIAL = {
  nome: '',
  categoria: '',
  patrimonio: '',
  descricao: '',
  status: 'operacional',
};

export default function EquipamentosPage() {
  const { usuario } = useAuth();
  const isAdmin = usuario?.nivel_acesso === 'admin';

  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const data = await equipApi.listar();
      setLista(data);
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
    { label: 'total', value: lista.length, tone: 'text-[#72b68f]' },
    { label: 'operacionais', value: lista.filter((item) => item.status === 'operacional').length, tone: 'text-[#8bb6d6]' },
    { label: 'em manutencao', value: lista.filter((item) => item.status === 'em_manutencao').length, tone: 'text-[#caa36b]' },
    { label: 'desativados', value: lista.filter((item) => item.status === 'desativado').length, tone: 'text-[#c87960]' },
  ], [lista]);

  function abrirCriar() {
    setEditando(null);
    setForm(FORM_INICIAL);
    setDialogAberto(true);
  }

  function abrirEditar(equip) {
    setEditando(equip);
    setForm({
      nome: equip.nome ?? '',
      categoria: equip.categoria ?? '',
      patrimonio: equip.patrimonio ?? '',
      descricao: equip.descricao ?? '',
      status: equip.status ?? 'operacional',
    });
    setDialogAberto(true);
  }

  async function salvar() {
    if (!form.nome) {
      toast.error('Nome e obrigatorio.');
      return;
    }

    setSalvando(true);
    try {
      if (editando) {
        await equipApi.atualizar(editando.id, form);
        toast.success('Equipamento atualizado.');
      } else {
        await equipApi.criar(form);
        toast.success('Equipamento criado.');
      }
      setDialogAberto(false);
      carregar();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSalvando(false);
    }
  }

  async function remover(id) {
    if (!confirm('Remover este equipamento?')) return;

    try {
      await equipApi.remover(id);
      toast.success('Equipamento removido.');
      carregar();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[28px] border border-white/8 bg-[linear-gradient(135deg,#1b211c_0%,#171b18_55%,#141714_100%)] p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-[#72b68f]">
              inventario tecnico
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/55">
              parque de ativos
            </span>
          </div>

          <h1 className="mt-5 max-w-[14ch] text-4xl font-light tracking-[-0.06em] text-[#f5f0e8] md:text-5xl">
            Controle equipamentos, patrimonio e status em uma unica camada.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55 md:text-base">
            Consulte o parque de TI, acompanhe mudancas de estado e mantenha os ativos organizados com leitura mais tecnica e direta.
          </p>

          {isAdmin && (
            <div className="mt-8">
              <Button
                className="rounded-xl border border-[#72b68f]/25 bg-[#72b68f] px-5 text-[#112318] hover:bg-[#88c79f]"
                onClick={abrirCriar}
              >
                <Plus className="h-4 w-4" />
                Novo equipamento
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
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#72b68f]/12 text-[#72b68f]">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#f5f0e8]">Lista de equipamentos</p>
              <p className="text-xs text-white/45">Visao completa do inventario ativo</p>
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
              Nenhum equipamento cadastrado.
            </div>
          ) : (
            <Table className="w-full text-sm">
              <TableHeader>
                <TableRow className="border-white/8 hover:bg-transparent">
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Nome</TableHead>
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Categoria</TableHead>
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Patrimonio</TableHead>
                  <TableHead className="text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Status</TableHead>
                  {isAdmin && <TableHead className="text-right text-[0.68rem] uppercase tracking-[0.16em] text-white/40">Acoes</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {lista.map((equip) => {
                  const cfg = statusConfig[equip.status] ?? { label: equip.status, variant: 'outline' };
                  return (
                    <TableRow key={equip.id} className="border-white/8 hover:bg-white/[0.03]">
                      <TableCell className="font-medium text-[#f5f0e8]">{equip.nome}</TableCell>
                      <TableCell className="text-white/58">{equip.categoria ?? '--'}</TableCell>
                      <TableCell className="font-mono text-xs uppercase tracking-[0.14em] text-white/45">
                        {equip.patrimonio ?? '--'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={cfg.variant}>{cfg.label}</Badge>
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-white/70 hover:bg-white/[0.06] hover:text-white"
                              onClick={() => abrirEditar(equip)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-[#c87960] hover:bg-[#c87960]/10 hover:text-[#e4937f]"
                              onClick={() => remover(equip.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </section>

      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="border border-white/10 bg-[#181c18] text-[#f5f0e8] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light tracking-[-0.04em] text-[#f5f0e8]">
              {editando ? 'Editar equipamento' : 'Novo equipamento'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="eq-nome" className="text-white/80">Nome*</Label>
              <Input
                id="eq-nome"
                value={form.nome}
                onChange={(event) => setForm({ ...form, nome: event.target.value })}
                placeholder="Ex: Notebook Dell Latitude"
                className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8] placeholder:text-white/35"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="eq-categoria" className="text-white/80">Categoria</Label>
              <Input
                id="eq-categoria"
                value={form.categoria}
                onChange={(event) => setForm({ ...form, categoria: event.target.value })}
                placeholder="Ex: Laptop, Projetor, Tablet"
                className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8] placeholder:text-white/35"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="eq-patrimonio" className="text-white/80">Patrimonio</Label>
              <Input
                id="eq-patrimonio"
                value={form.patrimonio}
                onChange={(event) => setForm({ ...form, patrimonio: event.target.value })}
                placeholder="Ex: TI-001"
                className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8] placeholder:text-white/35"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="eq-status" className="text-white/80">Status</Label>
              <Select value={form.status} onValueChange={(valor) => setForm({ ...form, status: valor })}>
                <SelectTrigger id="eq-status" className="h-11 rounded-xl border-white/10 bg-white/[0.03] text-[#f5f0e8]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#181c18] text-[#f5f0e8]">
                  <SelectItem value="operacional">Operacional</SelectItem>
                  <SelectItem value="em_manutencao">Em manutencao</SelectItem>
                  <SelectItem value="desativado">Desativado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="eq-descricao" className="text-white/80">Descricao</Label>
              <Textarea
                id="eq-descricao"
                value={form.descricao}
                onChange={(event) => setForm({ ...form, descricao: event.target.value })}
                placeholder="Detalhes adicionais sobre o equipamento"
                rows={4}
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
              onClick={salvar}
              disabled={salvando}
              className="border border-[#72b68f]/25 bg-[#72b68f] text-[#112318] hover:bg-[#88c79f]"
            >
              {salvando ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
