# TechRent

Sistema de chamados de TI com frontend em Next.js, backend em Express e banco MySQL.

## Estrutura

- `frontend/`: interface web com App Router, Tailwind e shadcn/ui
- `backend/`: API REST com JWT e regras de acesso por perfil
- `bd/`: schema SQL e views usadas pelo sistema

## Modelo atual do banco

O projeto usa o schema real definido em `bd/schema.sql`:

- `usuarios`
  - campos principais: `id`, `nome`, `email`, `senha`, `nivel_acesso`
  - perfis: `cliente`, `tecnico`, `admin`
- `equipamentos`
  - campos principais: `id`, `nome`, `categoria`, `patrimonio`, `status`, `descricao`
  - status: `operacional`, `em_manutencao`, `desativado`
- `chamados`
  - campos principais: `id`, `titulo`, `descricao`, `cliente_id`, `equipamento_id`, `tecnico_id`, `prioridade`, `status`
  - fluxo: `aberto -> em_atendimento -> resolvido` ou `cancelado`
- `historico_manutencao`
  - registra o reparo executado para um chamado e equipamento

As views em `bd/views.sql` alimentam o dashboard e o painel tecnico:

- `view_equipamentos_operacionais`
- `view_painel_tecnico`
- `view_resumo_chamados`
- `view_resumo_equipamentos`

## Variaveis de ambiente

Copie `backend/.env.example` para `backend/.env` e preencha:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `ADMIN_SIGNUP_CODE`
- `TECNICO_SIGNUP_CODE`
- `PORT`
- `FRONTEND_URL`

## Cadastro e seguranca

- `cliente` pode criar conta publicamente sem codigo extra
- `tecnico` so pode criar conta com `codigo_convite` igual a `TECNICO_SIGNUP_CODE`
- `admin` so pode criar conta com `codigo_convite` igual a `ADMIN_SIGNUP_CODE`

Rota de cadastro:

```json
POST /auth/registro
{
  "nome": "Maria",
  "email": "maria@example.com",
  "senha": "senha123",
  "nivel_acesso": "cliente",
  "codigo_convite": "opcional"
}
```

## Setup local

1. Banco:
   - execute `bd/schema.sql`
   - execute `bd/views.sql`
2. Backend:
   - `cd backend`
   - `npm install`
   - `npm run dev`
3. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Contratos principais da API

- `POST /auth/login`
- `POST /auth/registro`
- `GET /equipamentos`
- `POST /equipamentos`
- `GET /chamados`
- `GET /chamados/:id`
- `POST /chamados`
- `PUT /chamados/:id/status`
- `GET /manutencao`
- `POST /manutencao`
- `GET /dashboard/admin`
- `GET /dashboard/tecnico`

As respostas de chamados expostas ao frontend incluem:

- `id`
- `titulo`
- `descricao`
- `prioridade`
- `status`
- `aberto_em`
- `atualizado_em`
- `cliente_id`
- `equipamento_id`
- `cliente_nome`
- `equipamento_nome`
- `patrimonio`
- `tecnico_nome`

## Validacao recomendada

- backend: `npm test`
- frontend: `npm run lint`
- frontend: `npm run build`
