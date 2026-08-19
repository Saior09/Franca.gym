# Gym Tracker

App pessoal (single-user) pra registrar treinos, acompanhar evolução de carga/reps
e receber sugestão de progressão semana a semana (progressão dupla: sobe reps até
o topo da faixa, depois sobe peso e volta pro piso da faixa).

## Setup

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
   Isso cria as tabelas e já popula os 3 treinos (Força / Superior / Inferior) com
   os exercícios que você passou.
3. Em **Project Settings → API**, copie a **Project URL** e a **service_role key**
   (não a `anon` — o app usa só a service role, no servidor, protegida pelo cookie
   de sessão).

### 2. Variáveis de ambiente

Copie `.env.local.example` para `.env.local` e preencha:

```bash
cp .env.local.example .env.local
```

- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`: do passo anterior.
- `ACCESS_CODE_HASH`: gere com `node scripts/hash-code.mjs SEU_CODIGO` e cole a
  linha que o script imprime (já vem com os `$` escapados como `\$` — o
  Next.js expande `$` em arquivos `.env` como referência a outra variável,
  então um hash bcrypt colado sem escapar é truncado silenciosamente).
- `SESSION_SECRET`: qualquer string aleatória longa (`openssl rand -hex 32`).

### 3. Rodar local

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`, faz login com o código de acesso.

### 4. Deploy no Vercel

1. Suba o repo pro GitHub.
2. Importe no Vercel.
3. Configure as mesmas 4 variáveis de ambiente do `.env.local` nas Environment
   Variables do projeto Vercel.
4. Deploy.

## Estrutura

- `supabase/schema.sql` — tabelas (`workouts`, `exercises`, `workout_sessions`,
  `logged_sets`) + seed dos treinos.
- `src/lib/progression.ts` — lógica de sugestão (progressão dupla).
- `src/lib/data.ts` — queries no Supabase (server-only).
- `src/lib/auth.ts` + `src/proxy.ts` — login por código de acesso e proteção de rotas.
- `src/app/treino/[id]` — tela de execução do treino (mostra sugestão, registra séries).
- `src/app/historico` — histórico por exercício.

## Ajustes finos

- `increment_kg` em `exercises`: quanto sobe de peso quando bate o topo da faixa
  em todas as séries. Os valores no seed são um chute razoável — edite direto no
  Supabase se algum exercício estiver subindo rápido/devagar demais.
- Exercícios com `increment_kg = 0` (ex: Abdominal) nunca sobem de carga
  automaticamente — a sugestão fica te empurrando pro topo da faixa de reps e
  para lá. Se quiser progressão de verdade neles, ajuste manualmente pra
  segurar peso/dificuldade.
