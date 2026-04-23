'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowRight,
  EyeIcon,
  EyeOffIcon,
  ShieldCheck,
  UserRound,
  Wrench,
} from 'lucide-react';
import { auth as authApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const PERFIS = [
  {
    value: 'cliente',
    label: 'Cliente',
    chip: 'publico',
    icon: UserRound,
    accent: '#2d6a4f',
    glow: 'rgba(45,106,79,0.20)',
    surface: 'from-[#dff2e7] via-white to-[#edf6f1]',
    descricao: 'Abre chamados, acompanha status e consulta equipamentos com uma experiencia direta.',
    bullets: ['Abrir chamados', 'Acompanhar status', 'Consultar equipamentos'],
  },
  {
    value: 'tecnico',
    label: 'Tecnico',
    chip: 'invite code',
    icon: Wrench,
    accent: '#c26b4f',
    glow: 'rgba(194,107,79,0.22)',
    surface: 'from-[#f9e7df] via-white to-[#fff2eb]',
    descricao: 'Opera a fila, assume atendimentos e registra manutencoes com contexto tecnico.',
    bullets: ['Atender chamados', 'Registrar reparos', 'Atualizar andamento'],
  },
  {
    value: 'admin',
    label: 'Administrador',
    chip: 'full control',
    icon: ShieldCheck,
    accent: '#5b7c99',
    glow: 'rgba(91,124,153,0.22)',
    surface: 'from-[#dfeaf5] via-white to-[#edf4fb]',
    descricao: 'Controla perfis, equipamentos, operacao e visao consolidada do ecossistema.',
    bullets: ['Gerenciar usuarios', 'Ver metricas', 'Controlar parque'],
  },
];

const PARTICULAS = [
  { left: '8%', top: '18%', delay: '0s', duration: '8s' },
  { left: '24%', top: '62%', delay: '1.4s', duration: '10s' },
  { left: '41%', top: '26%', delay: '0.8s', duration: '9s' },
  { left: '58%', top: '78%', delay: '2.2s', duration: '11s' },
  { left: '72%', top: '22%', delay: '1.2s', duration: '8.5s' },
  { left: '86%', top: '56%', delay: '2.8s', duration: '10.5s' },
];

function BrandMark() {
  return (
    <div className="grid h-10 w-10 grid-cols-2 gap-1 rounded-[1rem] bg-foreground p-1.5 shadow-[0_12px_40px_rgba(31,38,33,0.18)]">
      <span className="rounded-sm bg-background/90" />
      <span className="rounded-sm bg-background/75" />
      <span className="rounded-sm bg-background/75" />
      <span className="rounded-sm bg-background/90" />
    </div>
  );
}

function Particulas({ color }) {
  return (
    <>
      {PARTICULAS.map((item, index) => (
        <span
          key={`${item.left}-${item.top}`}
          className="absolute h-2 w-2 rounded-full blur-[0.2px]"
          style={{
            left: item.left,
            top: item.top,
            background: color,
            boxShadow: `0 0 20px ${color}`,
            animation: `pulse-soft ${item.duration} ease-in-out ${item.delay} infinite`,
            opacity: 0.48 - index * 0.04,
          }}
        />
      ))}
    </>
  );
}

export default function RegistroPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    nivel_acesso: 'cliente',
    codigo_convite: '',
  });
  const [isVisible, setIsVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const precisaConvite = useMemo(
    () => form.nivel_acesso === 'admin' || form.nivel_acesso === 'tecnico',
    [form.nivel_acesso]
  );

  const perfilAtivo = useMemo(
    () => PERFIS.find((perfil) => perfil.value === form.nivel_acesso) ?? PERFIS[0],
    [form.nivel_acesso]
  );

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.nome || !form.email || !form.senha || !form.confirmarSenha) {
      toast.error('Preencha todos os campos obrigatorios.');
      return;
    }

    if (form.senha !== form.confirmarSenha) {
      toast.error('As senhas nao coincidem.');
      return;
    }

    if (precisaConvite && !form.codigo_convite) {
      toast.error('Informe o codigo de convite para este perfil.');
      return;
    }

    setCarregando(true);
    try {
      await authApi.registro({
        nome: form.nome,
        email: form.email,
        senha: form.senha,
        nivel_acesso: form.nivel_acesso,
        codigo_convite: precisaConvite ? form.codigo_convite : undefined,
      });

      toast.success('Conta criada com sucesso. Entre com suas credenciais.');
      router.replace('/login');
    } catch (error) {
      toast.error(error.message || 'Erro ao criar conta.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="page-shell relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.78),rgba(244,240,234,0.94))]" />
      <div
        className="absolute -left-20 top-10 h-[420px] w-[420px] rounded-full blur-3xl"
        style={{ background: perfilAtivo.glow, animation: 'drift 9s ease-in-out infinite' }}
      />
      <div
        className="absolute right-[-80px] top-[16%] h-[360px] w-[360px] rounded-full blur-3xl"
        style={{ background: 'rgba(91,124,153,0.12)', animation: 'drift 12s ease-in-out 1s infinite' }}
      />
      <div
        className="absolute bottom-[-120px] left-[24%] h-[280px] w-[280px] rounded-full blur-3xl"
        style={{ background: 'rgba(194,107,79,0.12)', animation: 'drift 11s ease-in-out 0.4s infinite' }}
      />

      <div className="absolute inset-0 opacity-40">
        <div className="h-full w-full bg-[linear-gradient(rgba(109,114,108,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(109,114,108,0.08)_1px,transparent_1px)] bg-[size:56px_56px]" />
      </div>

      <div className="absolute inset-0">
        <Particulas color={perfilAtivo.accent} />
        <span
          className="absolute left-[18%] top-[12%] h-px w-24 origin-left opacity-70"
          style={{
            background: `linear-gradient(90deg, transparent, ${perfilAtivo.accent}, transparent)`,
            animation: 'meteor 5.8s linear infinite',
          }}
        />
        <span
          className="absolute right-[20%] top-[28%] h-px w-28 origin-left opacity-60"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(91,124,153,0.9), transparent)',
            animation: 'meteor 6.8s linear 1.4s infinite',
          }}
        />
      </div>

      <div className="page-container relative grid min-h-screen items-center gap-12 py-10 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="max-w-3xl">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div className="flex items-center gap-2">
              <span className="text-[1.65rem] font-light tracking-[-0.06em] text-foreground">
                Tech<span style={{ color: perfilAtivo.accent }}>Rent</span>
              </span>
              <span className="mono-chip border-white/60 bg-white/60 backdrop-blur">signup</span>
            </div>
          </div>

          <span className="section-kicker mt-10 inline-block" style={{ color: perfilAtivo.accent }}>
            acesso por perfil
          </span>
          <h1 className="mt-6 max-w-[10ch] text-5xl font-light leading-[0.9] tracking-[-0.08em] text-foreground md:text-7xl">
            Crie sua conta com uma identidade mais viva e tecnica.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg">
            Escolha um perfil abaixo. Os cards agora controlam o formulario, mudam a atmosfera da tela e mostram o que cada papel realmente libera dentro do sistema.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PERFIS.map((perfil) => {
              const ativo = perfil.value === form.nivel_acesso;
              const Icon = perfil.icon;

              return (
                <button
                  key={perfil.value}
                  type="button"
                  onClick={() => atualizarCampo('nivel_acesso', perfil.value)}
                  className={`group relative overflow-hidden rounded-[26px] border bg-white/72 p-5 text-left backdrop-blur transition-all duration-500 ${
                    ativo
                      ? 'translate-y-[-4px] scale-[1.02] shadow-[0_28px_80px_rgba(31,38,33,0.16)]'
                      : 'border-border/70 shadow-[0_18px_50px_rgba(68,58,46,0.08)] hover:translate-y-[-6px] hover:border-foreground/50 hover:shadow-[0_26px_70px_rgba(68,58,46,0.14)]'
                  }`}
                  style={{
                    borderColor: ativo ? perfil.accent : undefined,
                    boxShadow: ativo ? `0 28px 90px ${perfil.glow}` : undefined,
                  }}
                >
                  <span
                    className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{ background: `linear-gradient(135deg, ${perfil.glow}, transparent 60%)` }}
                  />
                  <span
                    className="absolute inset-y-0 left-[-30%] w-24 skew-x-[-24deg] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)', animation: 'shimmer 1.2s ease' }}
                  />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${perfil.surface} shadow-inner`}
                      >
                        <Icon className="h-5 w-5" style={{ color: perfil.accent }} />
                      </div>
                      <span className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground">
                        {perfil.chip}
                      </span>
                    </div>

                    <h3 className="mt-6 text-2xl font-light tracking-[-0.05em] text-foreground">
                      {perfil.label}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {perfil.descricao}
                    </p>

                    <div className="mt-5 flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">
                      <span
                        className={`h-2 w-2 rounded-full transition-transform duration-300 ${ativo ? 'scale-125' : ''}`}
                        style={{ background: perfil.accent, boxShadow: `0 0 18px ${perfil.accent}` }}
                      />
                      {ativo ? 'perfil selecionado' : 'clique para selecionar'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className="relative mt-8 overflow-hidden rounded-[30px] border border-white/70 bg-white/68 p-6 shadow-[0_24px_70px_rgba(68,58,46,0.10)] backdrop-blur-xl"
            style={{ boxShadow: `0 24px 70px ${perfilAtivo.glow}` }}
          >
            <div
              className="absolute inset-0 opacity-70"
              style={{ background: `linear-gradient(135deg, ${perfilAtivo.glow}, transparent 55%)` }}
            />
            <div className="relative z-10 grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="font-mono text-[0.72rem] uppercase tracking-[0.22em]" style={{ color: perfilAtivo.accent }}>
                  preview do perfil
                </p>
                <h2 className="mt-3 text-3xl font-light tracking-[-0.06em] text-foreground">
                  {perfilAtivo.label}
                </h2>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {perfilAtivo.descricao}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-1 xl:grid-cols-3">
                {perfilAtivo.bullets.map((item, index) => (
                  <div
                    key={item}
                    className="rounded-[22px] border border-white/70 bg-white/72 px-4 py-4 text-sm text-foreground shadow-[0_12px_40px_rgba(68,58,46,0.08)] transition-transform duration-300 hover:translate-y-[-3px]"
                    style={{ animation: `drift ${7 + index}s ease-in-out ${index * 0.4}s infinite` }}
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: perfilAtivo.accent, boxShadow: `0 0 14px ${perfilAtivo.accent}` }}
                      />
                      <span className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
                        recurso
                      </span>
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Card
          className="relative overflow-hidden border border-white/70 bg-white/76 py-0 shadow-[0_30px_100px_rgba(68,58,46,0.14)] backdrop-blur-xl"
          style={{ boxShadow: `0 32px 100px ${perfilAtivo.glow}` }}
        >
          <span
            className="absolute inset-x-0 top-0 h-1"
            style={{ background: `linear-gradient(90deg, ${perfilAtivo.accent}, rgba(255,255,255,0.8), ${perfilAtivo.accent})` }}
          />

          <CardContent className="relative p-7 md:p-8">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <span className="section-kicker" style={{ color: perfilAtivo.accent }}>
                  cadastro
                </span>
                <h2 className="mt-4 text-3xl font-light tracking-[-0.05em] text-foreground">
                  Criar conta
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  Seu formulario agora acompanha o perfil escolhido e destaca o contexto de acesso.
                </p>
              </div>
              <div
                className={`hidden h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${perfilAtivo.surface} shadow-inner sm:flex`}
              >
                <perfilAtivo.icon className="h-5 w-5" style={{ color: perfilAtivo.accent }} />
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="registroNome">Nome*</Label>
                <Input
                  id="registroNome"
                  value={form.nome}
                  onChange={(event) => atualizarCampo('nome', event.target.value)}
                  placeholder="Seu nome completo"
                  required
                  className="h-12 rounded-2xl border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="registroEmail">E-mail*</Label>
                <Input
                  id="registroEmail"
                  type="email"
                  value={form.email}
                  onChange={(event) => atualizarCampo('email', event.target.value)}
                  placeholder="seu@email.com"
                  required
                  className="h-12 rounded-2xl border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="registroPerfil">Perfil*</Label>
                <Select
                  value={form.nivel_acesso}
                  onValueChange={(value) => atualizarCampo('nivel_acesso', value)}
                >
                  <SelectTrigger
                    id="registroPerfil"
                    className="h-12 rounded-2xl border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-white/80 bg-white/90 backdrop-blur-xl">
                    {PERFIS.map((perfil) => (
                      <SelectItem key={perfil.value} value={perfil.value} className="rounded-xl">
                        {perfil.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {precisaConvite && (
                <div
                  className="space-y-2 rounded-[24px] border px-4 py-4 transition-all duration-500"
                  style={{
                    borderColor: perfilAtivo.accent,
                    background: `linear-gradient(135deg, ${perfilAtivo.glow}, rgba(255,255,255,0.68))`,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: perfilAtivo.accent }} />
                    <Label htmlFor="registroConvite" className="m-0">Codigo de convite*</Label>
                  </div>
                  <Input
                    id="registroConvite"
                    value={form.codigo_convite}
                    onChange={(event) => atualizarCampo('codigo_convite', event.target.value)}
                    placeholder="Informe o codigo recebido"
                    required={precisaConvite}
                    className="h-12 rounded-2xl border-white/80 bg-white/78 px-4"
                  />
                  <p className="text-xs leading-6 text-muted-foreground">
                    Este perfil exige validacao adicional antes de entrar no sistema.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="registroSenha">Senha*</Label>
                <div className="relative">
                  <Input
                    id="registroSenha"
                    type={isVisible ? 'text' : 'password'}
                    value={form.senha}
                    onChange={(event) => atualizarCampo('senha', event.target.value)}
                    placeholder="Crie uma senha"
                    className="h-12 rounded-2xl border-white/80 bg-white/70 px-4 pr-12 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                    required
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    onClick={() => setIsVisible((valor) => !valor)}
                    className="absolute inset-y-0 right-0 rounded-l-none text-muted-foreground hover:bg-transparent"
                  >
                    {isVisible ? <EyeOffIcon /> : <EyeIcon />}
                    <span className="sr-only">{isVisible ? 'Ocultar senha' : 'Mostrar senha'}</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="registroConfirmarSenha">Confirmar senha*</Label>
                <div className="relative">
                  <Input
                    id="registroConfirmarSenha"
                    type={isConfirmVisible ? 'text' : 'password'}
                    value={form.confirmarSenha}
                    onChange={(event) => atualizarCampo('confirmarSenha', event.target.value)}
                    placeholder="Repita a senha"
                    className="h-12 rounded-2xl border-white/80 bg-white/70 px-4 pr-12 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                    required
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    onClick={() => setIsConfirmVisible((valor) => !valor)}
                    className="absolute inset-y-0 right-0 rounded-l-none text-muted-foreground hover:bg-transparent"
                  >
                    {isConfirmVisible ? <EyeOffIcon /> : <EyeIcon />}
                    <span className="sr-only">
                      {isConfirmVisible ? 'Ocultar confirmacao de senha' : 'Mostrar confirmacao de senha'}
                    </span>
                  </Button>
                </div>
              </div>

              <Button
                className="mt-3 h-13 w-full rounded-2xl text-base shadow-[0_18px_40px_rgba(31,38,33,0.16)] transition-transform duration-300 hover:translate-y-[-2px]"
                type="submit"
                disabled={carregando}
                style={{ background: perfilAtivo.accent, color: '#f8f6f2' }}
              >
                {carregando ? 'Criando conta...' : 'Criar conta'}
                {!carregando && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <p className="mt-6 text-sm text-muted-foreground">
              Ja tem conta?{' '}
              <Link href="/login" className="text-foreground underline underline-offset-4">
                Entrar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
