# SmartFarm — Painel web

Painel web do projeto **SmartFarm**, Trabalho de Conclusão de Curso de Engenharia de Computação do
Centro Universitário do Instituto Mauá de Tecnologia (2026): uma plataforma de coleta e
gerenciamento de dados para agricultura de precisão voltada a pequenos e médios produtores.

Este repositório contém só o front-end. Os demais repositórios (firmware, microsserviços de
back-end e recomendação de irrigação) estão em
[github.com/orgs/TCC-SmartFarm](https://github.com/orgs/TCC-SmartFarm/repositories).

Este README complementa a seção de Front-End do artigo com os detalhes de implementação que
não couberam nele.

---

## Tecnologias

| Tecnologia | Versão | Categoria | Função |
| --- | --- | --- | --- |
| React | 19 | Interface | Biblioteca de construção de UI. |
| Vite | 8 | Build | *Bundler* e servidor de desenvolvimento. |
| TypeScript | 5 | Linguagem | Superset tipado de JavaScript. |
| Tailwind CSS | 4 | Estilização | *Framework* de estilos utilitários. |
| shadcn/ui | 4 | Componentes | Componentes de UI baseados em Radix UI. |
| React Router | 7 | Roteamento | Gerenciamento de rotas e *layouts*. |
| Auth0 (`@auth0/auth0-react`) | 2 | Autenticação | Autenticação externa com fluxo PKCE. |
| TanStack Query | 5 | Dados | *Data fetching*, cache e sincronização. |
| Zustand | 5 | Estado | Estado de cliente com persistência em `localStorage`. |
| Supabase (`supabase-js`) | 2 | Dados | Cadastro de sensores na tabela de usuários. |
| Leaflet / react-leaflet | 1.9 / 5 | Mapas | Visualização geoespacial dos sensores. |
| Recharts | 3 | Gráficos | Gráficos de séries temporais. |
| ESLint | 9 | Qualidade | Análise estática. |
| GitHub Actions | — | CI/CD | *Pipeline* de integração e entrega contínua. |
| Azure Static Web Apps | — | Hospedagem | *Deploy* do artefato estático. |

As versões exatas estão em [`package.json`](package.json).

---

## Arquitetura de diretórios

O código segue o padrão [Feature-Sliced Design (FSD)](https://feature-sliced.design/). Cada camada
só importa das camadas abaixo dela, o que mantém as dependências num único sentido.

```
src/
├── app/        # inicialização: providers (Auth0, TanStack Query), roteador, estilos globais
├── pages/      # uma pasta por tela (mapa, parâmetros, detalhe do sensor, configurações...)
├── widgets/    # blocos compostos reutilizados entre telas (barra lateral, recomendação de irrigação)
├── features/   # ações do usuário (login, cadastrar/renomear/buscar sensor, editar limiares, período)
├── entities/   # modelos do domínio e suas consultas (sensor, leitura, irrigação, usuário)
└── shared/     # cliente HTTP, componentes de UI, stores, constantes e configuração
```

### Sistema de design

O Tailwind CSS foi configurado com variáveis para os padrões tipográficos e a paleta de cores. Os
componentes primitivos (botões, campos de entrada, diálogos, menus) vêm do shadcn/ui, cujo código
é copiado para o projeto e se apoia no Radix UI para acessibilidade. A interface é responsiva e tem
barra superior própria para dispositivos móveis.

A justificativa das decisões de experiência do usuário (heurísticas de Nielsen, WCAG 2.1 AA,
Norman e Krug) está em [`docs/justificativa-ux.md`](docs/justificativa-ux.md).

---

## Rotas

O roteamento usa React Router v7 com rotas aninhadas: todas as telas autenticadas compartilham o
mesmo *layout* (barra lateral e cabeçalho).

| Rota | Tela | Acesso |
| --- | --- | --- |
| `/` | Página inicial | Pública |
| `/callback` | Conclusão do login no Auth0 | Pública |
| `/dashboard/map` | Mapa dos sensores | Autenticada |
| `/dashboard/soil-moisture` | Umidade do solo | Autenticada |
| `/dashboard/air-humidity` | Umidade do ar | Autenticada |
| `/dashboard/air-temp` | Temperatura do ar | Autenticada |
| `/dashboard/luminosity` | Luminosidade | Autenticada |
| `/dashboard/battery` | Bateria | Autenticada |
| `/dashboard/sensor/:id` | Detalhe de um sensor | Autenticada |
| `/dashboard/settings` | Configurações (perfil, limiares, sensores) | Autenticada |

---

## Autenticação

- **Fluxo:** Authorization Code com PKCE (Proof Key for Code Exchange), via Auth0.
- **Rota protegida:** um componente redireciona quem não tem sessão ativa para o Universal Login do
  Auth0; a rota pública `/callback` conclui o login antes de levar ao painel.
- **Sessão:** mantida por *refresh tokens*, para que navegadores que bloqueiam cookies de terceiros
  não encerrem a sessão.
- **Requisições:** uma função centralizada, construída sobre a Fetch API nativa, anexa o token de
  acesso no cabeçalho `Authorization` e converte falhas HTTP em erros tipados.
- **Identidade:** o back-end identifica o usuário pelo identificador `sub` do Auth0.

---

## Estado e cache

**Estado do servidor (TanStack Query).** Cada consulta tem um `staleTime`, o tempo em que o dado em
cache é considerado atual e não é buscado de novo:

| Consulta | `staleTime` |
| --- | --- |
| Padrão (lista de sensores, leituras recentes) | 5 min |
| Recomendações de irrigação (mais custosas) | 15 min |
| Séries históricas | 30 min |

**Estado do cliente (Zustand).** Sensor selecionado, período dos gráficos, limiares ideais de cada
parâmetro e apelidos dos sensores. Todos exceto o período persistem em `localStorage`.

**Cadastro de sensores.** É gravado diretamente na tabela de usuários do Supabase, autenticado com
o mesmo token do Auth0.

---

## Mapa, gráficos e recomendação de irrigação

**Mapa.** Leaflet via react-leaflet, com *tiles* do Carto Basemaps acessados por chave restrita por
domínio. Os marcadores são elementos DOM (`DivIcon`) com ícones SVG coloridos por status: verde,
amarelo e vermelho conforme os limiares, e cinza para sensores sem transmissão há mais de 45
minutos (três janelas de envio perdidas). Passar o mouse sobre um marcador mostra as leituras mais
recentes.

**Gráficos.** Recharts, com eixo de tempo contínuo e redução de pontos pelo algoritmo LTTB
(Largest-Triangle-Three-Buckets), que preserva o formato da curva em períodos longos.

**Recomendação de irrigação.** O front exibe a recomendação calculada pelo back-end
([irrigacao-mss](https://github.com/TCC-SmartFarm/irrigacao-mss)) numa faixa-resumo no cabeçalho e
em cartões por sensor, com mensagens específicas quando falta algum dado para o cálculo.

---

## Integração e entrega contínua

O *workflow* [`azure-static-web-apps.yml`](.github/workflows/azure-static-web-apps.yml) roda a cada
*push* nas ramificações:

| Ramificação | Ambiente do GitHub |
| --- | --- |
| `dev` | `development` |
| `prod` | `production` |

Cada execução instala as dependências, roda verificação de tipos e ESLint, compila o projeto e o
implanta no Azure Static Web Apps com a action `Azure/static-web-apps-deploy`. O arquivo
[`public/staticwebapp.config.json`](public/staticwebapp.config.json) define a regra de *fallback*
para `index.html`, para que as rotas da SPA funcionem em acesso direto.

As variáveis de configuração vêm dos ambientes do GitHub. Por serem incorporadas ao *bundle*, são
**públicas**: a proteção das chaves de terceiros (mapa, Supabase) se dá por restrição de domínio, e
nenhum segredo de servidor pode entrar aqui.

---

## Como rodar localmente

Requer Node.js 20 ou superior.

```bash
npm ci
# crie um arquivo .env na raiz com as variáveis abaixo
npm run dev
```

| Variável | Descrição |
| --- | --- |
| `VITE_API_BASE_URL` | URL base da API do back-end |
| `VITE_AUTH0_DOMAIN` | Domínio do tenant Auth0 |
| `VITE_AUTH0_CLIENT_ID` | Client ID da aplicação SPA no Auth0 |
| `VITE_AUTH0_AUDIENCE` | *Audience* da API no Auth0 |
| `VITE_MAP_TILE_URL` | URL dos *tiles* do mapa (opcional) |
| `VITE_MAP_TILE_API_KEY` | Chave dos *tiles*, restrita por domínio (opcional) |
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave *publishable* do Supabase |

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run lint` | ESLint |
| `npm run preview` | Serve o build localmente |
