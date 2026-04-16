'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Monitor } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { equipamentos as equipApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  operacional: { label: 'Operacional', variant: 'success' },
  em_manutencao: { label: 'Em Manutenção', variant: 'warning' },
  desativado: { label: 'Desativado', variant: 'destructive' },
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
  const [editando, setEditando] = useState(null); // null = criando
  const [form, setForm] = useState(FORM_INICIAL);
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const data = await equipApi.listar();
      setLista(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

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
    if (!form.nome) { toast.error('Nome é obrigatório.'); return; }
    setSalvando(true);
    try {
      if (editando) {
        await equipApi.atualizar(editando.id, form);
        toast.success('Equipamento atualizado!');
      } else {
        await equipApi.criar(form);
        toast.success('Equipamento criado!');
      }
      setDialogAberto(false);
      carregar();
    } catch (err) {
      toast.error(err.message);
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
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Monitor className="h-6 w-6" /> Equipamentos
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie o parque de equipamentos de TI.
          </p>
        </div>
        {isAdmin && (
          <Button onClick={abrirCriar} className="gap-2">
            <Plus className="h-4 w-4" /> Novo Equipamento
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
              Nenhum equipamento cadastrado.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Patrimônio</TableHead>
                  <TableHead>Status</TableHead>
                  {isAdmin && <TableHead className="text-right">Ações</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {lista.map((equip) => {
                  const cfg = statusConfig[equip.status] ?? { label: equip.status, variant: 'outline' };
                  return (
                    <TableRow key={equip.id}>
                      <TableCell className="font-medium">{equip.nome}</TableCell>
                      <TableCell>{equip.categoria ?? '—'}</TableCell>
                      <TableCell>{equip.patrimonio ?? '—'}</TableCell>
                      <TableCell>
                        <Badge variant={cfg.variant}>{cfg.label}</Badge>
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => abrirEditar(equip)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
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
        </CardContent>
      </Card>

      {/* Dialog de criação/edição */}
      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editando ? 'Editar Equipamento' : 'Novo Equipamento'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="eq-nome">Nome*</Label>
              <Input
                id="eq-nome"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Notebook Dell Latitude"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="eq-categoria">Categoria</Label>
              <Input
                id="eq-categoria"
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                placeholder="Ex: Laptop, Projetor, Tablet"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="eq-patrimonio">Patrimônio</Label>
              <Input
                id="eq-patrimonio"
                value={form.patrimonio}
                onChange={(e) => setForm({ ...form, patrimonio: e.target.value })}
                placeholder="Ex: TI-001"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="eq-status">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger id="eq-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operacional">Operacional</SelectItem>
                  <SelectItem value="em_manutencao">Em Manutenção</SelectItem>
                  <SelectItem value="desativado">Desativado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="eq-descricao">Descrição</Label>
              <Textarea
                id="eq-descricao"
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                placeholder="Detalhes adicionais sobre o equipamento..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogAberto(false)}>
              Cancelar
            </Button>
            <Button onClick={salvar} disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
