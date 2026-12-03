# Gym Tracker

App full-stack para registro de treinos e progressão de carga, com sugestão
automática de peso/repetições calculada a partir do histórico de cada
exercício. Projeto pessoal, single-user, pensado como PWA mobile-first.

> **Status:** projeto de portfólio — o deploy original não está mais ativo e eu
> não uso mais no dia a dia. Fica aqui pelo código e pela arquitetura; roda
> local normalmente com um Supabase próprio (veja [Rodando localmente](#rodando-localmente)).

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres) · Vercel

## Funcionalidades

- **Login por código de acesso** — sem cadastro, sem e-mail. Um único código
  (hash bcrypt) protege o app inteiro atrás de um cookie de sessão assinado.
- **Treino do dia** — a home resolve automaticamente qual treino do seu split
  cai no dia da semana atual.
- **Sugestão de carga** — antes de cada série, o app calcula o que você
  deveria tentar hoje com base na sua última sessão daquele exercício
  (ver [Motor de progressão](#motor-de-progressão)).
- **Registro de séries** — peso e repetições por série, por exercício, por
  sessão.
- **Histórico** — evolução de carga e volume, exercício por exercício.
- **PWA instalável** — manifest + ícones + meta tags iOS; dá pra adicionar à
  tela de início e abrir em tela cheia como app nativo.

## Motor de progressão

O núcleo do app é a lógica de **progressão dupla** em
[`src/lib/progression.ts`](src/lib/progression.ts): uma função pura, sem
dependências externas, fácil de testar isoladamente.

Cada exercício tem uma faixa de repetições alvo (ex: 3×8–10), uma
**% de progressão** ideal (`increment_percent`) e um **incremento mínimo real**
em kg (`min_increment_kg` — a menor anilha/halter/pino de máquina que você de
fato tem disponível). A cada nova sessão, o motor olha a última sessão
registrada daquele exercício e decide:

- **Não bateu o teto da faixa em todas as séries** → mantém o peso, sugere +1
  repetição na série mais fraca da vez passada.
- **Bateu o teto** → calcula o alvo ideal (peso × `1 + increment_percent`) e o
  próximo peso realmente carregável (peso + `min_increment_kg`).
  - Se o peso carregável não estoura muito o alvo ideal (razão ≤ 2×) → pula
    pro próximo peso e volta pro piso da faixa.
  - Se estoura demais (ex: só tem anilha de 2,5kg pra um alvo de +1kg) →
    seguinte sugestão é manter o peso e subir reps **além** do teto original,
    até teto+2. Ao bater teto+2, força o pulo de peso na sugestão seguinte.

Exercícios com `min_increment_kg = 0` (ex: Abdominal no chão) ignoram peso
inteiramente e só sobem reps dentro da faixa normal.

```
Agachamento, 20kg/lado, faixa 4–6, +2.5% ideal, anilha mín. 2,5kg
20×6/6/6 → bateu o teto → alvo ideal 20.5kg, mín. carregável 22.5kg (razão 5×)
        → sugestão: 20×7 (segura reps, "segurando_reps")
20×7/7/7 → sugestão: 20×8 (teto+2, ainda segurando)
20×8/8/8 → teto+2 batido → sugestão: 22.5×4 (pulou o peso, voltou pro piso)

Supino inclinado, 40kg, faixa 8–10, +2.5% ideal, halter mín. 2kg
40×10/10/10 → bateu o teto → alvo ideal 41kg, mín. carregável 42kg (razão 2×)
            → sugestão: 42×8 (pulo direto, razão dentro do limite)
```

Sem histórico, o app não sugere nada — você define a carga inicial.

## Arquitetura

Sem cliente Supabase no browser: toda leitura/escrita passa por Server
Components, Server Actions e um cliente `service_role` que só existe no
servidor ([`src/lib/supabase/server.ts`](src/lib/supabase/server.ts)). O
banco fica com RLS ligado e sem policies — só a service role acessa, e ela
nunca sai do servidor. Autenticação é um middleware (`src/proxy.ts`) que
verifica um JWT assinado (`jose`) em vez de usar Supabase Auth, já que é um
app de usuário único.

```
┌─────────────┐      código de acesso       ┌──────────────────┐
│   Browser   │ ───────────────────────────▶│  Server Action    │
│  (login)    │                              │  bcrypt.compare   │
└─────────────┘                              └────────┬──────────┘
                                                       │ JWT assinado
                                                       ▼
                                              cookie httpOnly (jose)
                                                       │
┌─────────────┐   toda rota protegida        ┌────────▼──────────┐
│   Browser   │ ────────────────────────────▶│  proxy.ts (edge)  │
└─────────────┘        verifica JWT          └────────┬──────────┘
                                                       │ ok
                                              ┌────────▼──────────┐
                                              │ Server Components  │
                                              │ + supabaseServer()  │
                                              │ (service_role key)  │
                                              └────────┬──────────┘
                                                       ▼
                                                  Supabase / Postgres
```

### Modelo de dados

| Tabela | O que guarda |
|---|---|
| `workouts` | Cada treino do split (nome, dia da semana) |
| `exercises` | Exercícios de cada treino (faixa de reps, nº de séries, incremento de carga) |
| `workout_sessions` | Uma sessão = um dia em que você treinou |
| `logged_sets` | Peso e reps de cada série registrada, por sessão/exercício |

Schema completo com seed dos treinos em [`supabase/schema.sql`](supabase/schema.sql).

## Tecnologias

| | |
|---|---|
| **Next.js 16** (App Router, Server Actions, Turbopack) | Framework full-stack |
| **TypeScript** | Tipagem em todo o app |
| **Tailwind CSS** | Estilização |
| **Supabase / Postgres** | Banco de dados |
| **jose** | Assinatura/verificação de JWT para a sessão |
| **bcryptjs** | Hash do código de acesso |
| **sharp** | Geração dos ícones do PWA a partir de um SVG |
| **Vercel** | Deploy |

## Estrutura

```
src/
├── proxy.ts               # middleware de autenticação (edge)
├── lib/
│   ├── auth.ts             # sessão (JWT) + verificação do código de acesso
│   ├── progression.ts       # motor de progressão dupla (função pura)
│   ├── data.ts              # queries no Supabase (server-only)
│   └── supabase/server.ts   # cliente service_role
└── app/
    ├── login/                # tela de login
    ├── treino/[id]/          # execução do treino (sugestão + registro)
    ├── historico/            # evolução por exercício
    └── page.tsx              # home: treino do dia
supabase/schema.sql        # tabelas + seed
```

## Rodando localmente

```bash
npm install
cp .env.local.example .env.local   # preencha com suas credenciais Supabase
node scripts/hash-code.mjs SEUCODIGO   # gera o ACCESS_CODE_HASH
npm run dev
```

Detalhes de setup (criação do projeto Supabase, variáveis de ambiente,
deploy) em [`SETUP.md`](SETUP.md).
