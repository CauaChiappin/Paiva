'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function BrandMark() {
  return (
    <div className="grid h-9 w-9 grid-cols-2 gap-1 rounded-[0.95rem] bg-foreground p-1.5">
      <span className="rounded-sm bg-background/90" />
      <span className="rounded-sm bg-background/75" />
      <span className="rounded-sm bg-background/75" />
      <span className="rounded-sm bg-background/90" />
    </div>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!email || !senha) {
      toast.error('Preencha e-mail e senha.');
      return;
    }

    setCarregando(true);
    try {
      const usuario = await login(email, senha);
      toast.success(`Bem-vindo, ${usuario.nome}.`);
      router.replace('/dashboard');
    } catch (error) {
      toast.error(error.message || 'Erro ao fazer login.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="page-shell relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(circle_at_top_left,rgba(45,106,79,0.14),transparent_40%),radial-gradient(circle_at_top_right,rgba(91,124,153,0.12),transparent_32%)]" />

      <div className="page-container relative grid min-h-screen items-center gap-10 py-12 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="max-w-2xl">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div className="flex items-center gap-2">
              <span className="text-[1.55rem] font-light tracking-[-0.05em] text-foreground">
                Tech<span className="text-primary">Rent</span>
              </span>
              <span className="mono-chip">v1.0</span>
            </div>
          </div>

          <span className="section-kicker mt-10 inline-block">sistema de chamados de ti</span>
          <h1 className="mt-6 max-w-[12ch] text-5xl font-light leading-[0.94] tracking-[-0.07em] text-foreground md:text-7xl">
            Gestao de equipamentos e chamados tecnicos.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground md:text-lg">
            Plataforma para abertura, acompanhamento e resolucao de chamados com controle de patrimonio, historico de manutencao e acesso por perfil.
          </p>

          <div className="mt-10 grid gap-px overflow-hidden rounded-[28px] border border-border/80 bg-border/70 sm:grid-cols-3">
            {[
              ['3', 'perfis de acesso'],
              ['JWT', 'autenticacao'],
              ['REST', 'fluxo de API'],
            ].map(([valor, label]) => (
              <div key={label} className="bg-card p-5">
                <p className="text-4xl font-light tracking-[-0.05em] text-foreground">{valor}</p>
                <p className="mt-2 text-sm text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <Card className="editorial-panel border-0 py-0 shadow-[0_28px_100px_rgba(68,58,46,0.12)]">
          <CardContent className="p-7 md:p-8">
            <div className="mb-8">
              <span className="section-kicker">acesso</span>
              <h2 className="mt-4 text-3xl font-light tracking-[-0.05em] text-foreground">
                Entrar no TechRent
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Use sua conta para abrir chamados, acompanhar a fila ou operar o painel tecnico.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="userEmail">E-mail*</Label>
                <Input
                  type="email"
                  id="userEmail"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha*</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={isVisible ? 'text' : 'password'}
                    placeholder="Digite sua senha"
                    className="pr-10"
                    value={senha}
                    onChange={(event) => setSenha(event.target.value)}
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

              <Button className="mt-2 w-full rounded-full" type="submit" disabled={carregando}>
                {carregando ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>

            <p className="mt-6 text-sm text-muted-foreground">
              Nao tem conta?{' '}
              <Link href="/registro" className="text-foreground underline underline-offset-4">
                Criar conta
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
