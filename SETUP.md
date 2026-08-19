# Setup

## 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
   Isso cria as tabelas e já popula os 3 treinos (Força / Superior / Inferior) com
   os exercícios que você passou.
3. Em **Project Settings → API**, copie a **Project URL** e a **service_role key**
   (não a `anon` — o app usa só a service role, no servidor, protegida pelo cookie
   de sessão).

## 2. Variáveis de ambiente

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

## 3. Rodar local

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`, faz login com o código de acesso.

## 4. Deploy no Vercel

1. Suba o repo pro GitHub.
2. Importe no Vercel.
3. Configure as mesmas 4 variáveis de ambiente do `.env.local` nas Environment
   Variables do projeto Vercel. **Atenção com o `ACCESS_CODE_HASH`: aqui é ao
   contrário do `.env.local` — cole o hash *sem* escapar os `$`.** O painel do
   Vercel injeta o valor direto em `process.env`, sem passar pelo parser de
   `.env*` do Next.js, então os `\$` não são desfeitos — viram caracteres
   literais e corrompem o hash.
4. Deploy (ou Redeploy, se já tinha rodado com o valor errado — variável de
   ambiente só é aplicada em deploys novos).

## Ajustes finos

- `increment_kg` em `exercises`: quanto sobe de peso quando bate o topo da faixa
  em todas as séries. Os valores no seed são um chute razoável — edite direto no
  Supabase se algum exercício estiver subindo rápido/devagar demais.
- Exercícios com `increment_kg = 0` (ex: Abdominal) nunca sobem de carga
  automaticamente — a sugestão fica te empurrando pro topo da faixa de reps e
  para lá. Se quiser progressão de verdade neles, ajuste manualmente pra
  segurar peso/dificuldade.
