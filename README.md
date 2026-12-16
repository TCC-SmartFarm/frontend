# SmartFarm — Painel web

Painel do SmartFarm (React + Vite). Mostra os sensores no mapa, os gráficos de cada grandeza e a recomendação de irrigação.

Ele conversa com três coisas:

| O quê | Para quê |
| --- | --- |
| **api-service** (back-end em Go) | leituras dos sensores e recomendação de irrigação (`/api/...`) |
| **Supabase Auth** | login com e-mail e senha |
| **Supabase, tabela `users`** | cadastro dos sensores de cada usuário |

---

## 1. Subir na VM (Docker)

Pré-requisito: o back-end já rodando com Docker Compose na mesma VM.

```bash
cp .env.example .env        # preencha o SUPABASE_URL e o SUPABASE_ANON_KEY
docker network ls           # ache a rede do back-end (ex.: smartfarm_smartfarm-network)
docker compose up -d --build
```

Depois, abra `http://IP-DA-VM:8080`.

| Mudou… | Rode |
| --- | --- |
| só o `.env` | `docker compose up -d` (não precisa rebuildar) |
| o código | `docker compose up -d --build` |
| quer ver os logs | `docker logs -f smartfarm-painel` |

Como funciona: um nginx serve o site e repassa tudo que começa com `/api` para o `api-service`. O navegador nunca fala direto com a API, então não há CORS nem porta extra para abrir.

Se a rede do back-end tiver outro nome, ponha `BACKEND_NETWORK=nome-da-rede` no `.env`.

## 2. Configuração (`.env`)

Tudo fica no `.env` (modelo em `.env.example`). Quem lê esses valores é o `src/config.ts`.

| Variável | O que é |
| --- | --- |
| `SUPABASE_URL` | URL do projeto (Supabase › Project Settings › API) |
| `SUPABASE_ANON_KEY` | chave **pública** (anon). Nunca a `service_role` |
| `API_UPSTREAM` | onde o nginx acha a API (padrão `http://api-service:3000`) |
| `API_BASE_URL` | deixe vazio (usa o repasse do nginx) |
| `MAP_TILE_URL` / `MAP_TILE_API_KEY` | provedor do mapa (vazio = Carto, que exige chave) |
| `PANEL_PORT` | porta do painel na VM (padrão 8080) |

Tudo isso vai para o navegador. Não coloque segredo aqui.

## 3. Configurar o Supabase (uma vez)

1. **Authentication › Sign In / Providers › Email**: ligado. Para testes, dá para desligar "Confirm email".
2. **Authentication › URL Configuration**: em *Site URL*, coloque o endereço do painel (ex.: `http://IP-DA-VM:8080`). Ele é usado nos links de confirmação e de "esqueci a senha".
3. **Tabela `users`**: cada usuário só enxerga a própria linha. Rode no SQL Editor (se as políticas ainda não existirem):

```sql
alter table public.users enable row level security;
create policy "usuario le a propria linha"   on public.users for select using (auth.uid()::text = "userId");
create policy "usuario cria a propria linha" on public.users for insert with check (auth.uid()::text = "userId");
create policy "usuario edita a propria linha" on public.users for update using (auth.uid()::text = "userId");
```

O `userId` agora é o id (UUID) do usuário no Supabase Auth, que aparece em Authentication › Users. Linhas antigas, criadas com o id do Auth0, não são achadas pelo login novo. Para aproveitar uma delas, troque o `userId` dela pelo UUID novo:

```sql
update public.users set "userId" = 'UUID-NOVO' where "userId" = 'ID-ANTIGO';
```

As leituras que já estão no InfluxDB continuam guardadas com o id antigo.

## 4. Rodar no seu computador (desenvolvimento)

```bash
npm install
cp .env.example .env     # preencha; o VITE_API_PROXY_TARGET aponta para a API
npm run dev              # http://localhost:5173
```

Comandos úteis: `npm run build` (gera a pasta `dist/`), `npm run lint` e `npm run tsc` (confere os tipos).

## 5. Onde mexer

| Quero mudar… | Arquivo |
| --- | --- |
| endereços, chaves, mapa | `.env` (lido em `src/config.ts`) |
| textos e seções da página inicial | `src/pages/landing/` |
| uma tela do painel | `src/pages/` (um arquivo por tela; o mapa fica em `src/pages/map/`) |
| tela de login | `src/pages/LoginPage.tsx` |
| menu lateral | `src/components/layout/Sidebar.tsx` |
| rotas (URLs das telas) | `src/routes.tsx` e `src/constants/routes.ts` |
| nome, unidade, ícone e cor de cada grandeza | `src/constants/parameters.ts` |
| faixas ideais (limites de alerta) | `src/constants/thresholds.ts` |
| cores e fontes | `src/styles/tokens.css` |
| cartões da recomendação de irrigação | `src/components/irrigation/` |
| chamadas à API | `src/services/` (`sensors/`, `readings/`, `irrigation/`) |
| login, logout, senha | `src/services/auth.tsx` |
| cadastro de sensor (Supabase) | `src/services/sensors/register-sensor.ts` |

## 6. Organização das pastas

```
src/
├── main.tsx         # ponto de entrada
├── App.tsx          # junta os "providers" (login, cache) e as rotas
├── routes.tsx       # qual URL abre qual tela
├── config.ts        # toda a configuração (vem do .env)
├── pages/           # as telas
├── components/      # pedaços de tela
│   ├── ui/          #   botões, campos, cartões… (base visual)
│   ├── layout/      #   menu lateral, moldura do painel, rota protegida
│   ├── sensors/     #   cadastrar, escolher, buscar, renomear sensor
│   ├── settings/    #   formulários de Configurações
│   └── irrigation/  #   recomendação de irrigação
├── services/        # tudo que busca ou grava dado (API, Supabase, login)
├── stores/          # preferências salvas no navegador (sensor escolhido, limites…)
├── constants/       # listas fixas (rotas, grandezas, limites)
├── lib/             # funções utilitárias
├── styles/          # CSS global e cores
└── assets/          # imagens
```

`docs/justificativa-ux.md` traz a justificativa de UX do TCC. Em `docs/antigo/` ficaram os documentos da versão com Auth0 e Azure, só para consulta.
