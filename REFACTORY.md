# Plano de Refactory — Griots

> Gerado a partir da leitura do repositório `E:\dev\griots` (branch `main`, 2 commits: `Initial Commit`, `Created .gitignore`) e do `INFOS.md`.
> Nada foi alterado ainda. Este arquivo é o plano; a execução acontece por fases, com aprovação.

## 1. Diagnóstico (medido no repo)

| Arquivo | Linhas | Problema |
| --- | ---: | --- |
| `backend/main.py` | 403 | rotas + models + prompts de IA + acesso ao SDK + storage in-memory no mesmo módulo |
| `frontend/src/pages/CharactersPage.js` | 389 | 11 `useState`, **80** estilos inline, lista + detalhe + chat no mesmo componente |
| `frontend/src/pages/WorldsPage.js` | 268 | 58 estilos inline, lista + detalhe juntos |
| `frontend/src/pages/StoryBiblePage.js` | 267 | 57 estilos inline, cálculo de stats no JSX |
| `frontend/src/index.css` | 500 | classes duplicadas/repetidas; faltam `.tab`, `.glow-purple`, `.brand-name`, `.tag-green` |
| `frontend/src/pages/HomePage.js` | 189 | 37 estilos inline, ícones de vault repetidos 3x |
| `frontend/src/App.js` | 162 | navegação por estado interno (`page`) em vez de URL, modal de projeto inline |

Total inline styles: **274** ocorrências em 6 arquivos.

## 2. Problemas por categoria

### Backend
1. **Deus-objeto**: `main.py` cria o `FastAPI`, o client `anthropic`, o `db`, os 11 models Pydantic, os prompts e as 10 rotas.
2. **`db` global mutável** (`projects`, `characters`, `worlds`, `story_bible`) — sem interface, impossível trocar por banco depois.
3. **`story_bible` duplica estado**: `characters`/`worlds` vivem em `db[...]`, mas `magic_systems` vive em `db["story_bible"][pid]`. A Story Bible monta tudo via `[c for c in db["characters"] if ...]` espalhado nas rotas.
4. **Duplicação de padrão "gerar com IA"**: 4 rotas repetem o mesmo bloco (`system`, `user`, `call_claude_json`, `uuid`, `created_at`, `db[...][id] = ...`).
5. **`call_claude` sem tratamento**: sem timeout, sem retry, sem captura de erro → `500` cru e JSON malformado derruba a rota.
6. **Sem settings**: `anthropic.Anthropic()` instanciado no import (quebra se a key faltar); modelo `claude-opus-4-5` hardcoded em 2 lugares; CORS `allow_origins=["*"]` + `allow_credentials=True` (combinação inválida na prática).
7. **Bug**: `GenerateMagicSystemRequest` não recebe `genre` nem o `style` gerado é salvo no registro — a Story Bible lê `m.style`, que nunca existe.
8. **`glossary_terms = len(chars) * 5`** — número inventado apresentado como dado.
9. **`backend/__pycache__/main.cpython-313.pyc` versionado** apesar de `__pycache__/` estar no `.gitignore` (foi commitado antes da regra).
10. **`backend/start.sh`** roda `pip install` a cada start e usa `--break-system-packages`.
11. `INFOS.md` (18 KB) e `frontend/package-lock.json` estão **untracked** no git.
12. **Nenhuma rota valida se o `project_id` existe** (`/characters/generate`, `/worlds/generate`, `/magic/generate`) — dá para criar entidade órfã. (fonte: `INFOS.md` §12.10)
13. **Sem update/delete** em nenhuma entidade, e sem `GET /plots` — plot só vive no React.

### Frontend
1. **Zero camada de dados**: cada página chama `api.*` direto no `useEffect`, com `try/finally` e sem estado de erro → falha de rede fica silenciosa.
2. **Sem componentes compartilhados**: `card`, `stat-pill`, `empty-state`, `modal-overlay`, `form-group`, cabeçalho de seção e o "ícone quadrado colorido" são recriados à mão em toda página.
3. **Páginas híbridas**: lista e detalhe no mesmo componente, com `if (selected) return (...)`. `CharactersPage` carrega ainda um chat completo (overlay) dentro dela.
4. **`react-router-dom` instalado e não usado** — navegação por `useState('home')`, sem deep link nem back do browser.
5. **Dependências mortas**: `framer-motion` não usado em nenhum arquivo.
6. **Busca fantasma**: input de busca na Story Bible e botão de busca no topbar sem handler.
7. **`Manifest Idea`** e **`Resolve Conflict`** sem ação.
8. **Chat sem histórico**: mensagens só em memória; `conversation_history` é cortado com `slice(-10)` sem critério de par.
9. `index.css` com classes não usadas e estilo inline convivendo com classes do design system.
10. Sem testes, sem `eslint` configurado, sem `.env` para a URL da API (hardcoded `http://localhost:8000`).
11. **Build compilado corretamente**: `npm run build` conclui com sucesso e gera os artefatos otimizados. (fonte: `INFOS.md` §10)
12. **Dado fictício apresentado como geração de IA**: o `catch` de `fetchSpark` em `HomePage.js` injeta uma frase fixa quando a chamada falha. (fonte: `INFOS.md` §12.13)

## 3. Estrutura-alvo

```
griots/
├── backend/
│   ├── app/
│   │   ├── main.py               # só cria a app, CORS e registra routers
│   │   ├── config.py             # Settings (pydantic-settings): key, modelo, CORS
│   │   ├── core/
│   │   │   ├── ai.py             # cliente Anthropic + retry/timeout + parse de JSON
│   │   │   └── errors.py         # exceções e handlers
│   │   ├── schemas/              # models Pydantic por domínio
│   │   │   ├── project.py  character.py  world.py  magic.py  plot.py
│   │   ├── repositories/
│   │   │   ├── base.py           # Protocol Repository[T]
│   │   │   └── memory.py         # InMemoryRepository (troca futura por Postgres)
│   │   ├── services/             # regra de negócio + prompts
│   │   │   ├── character_service.py  world_service.py
│   │   │   ├── magic_service.py      plot_service.py
│   │   │   └── story_bible_service.py
│   │   ├── prompts/              # .py ou .md com os system prompts (saem do código)
│   │   └── routers/              # projects, characters, worlds, magic, plot, story_bible
│   ├── tests/                    # pytest + httpx TestClient, IA mockada
│   └── requirements.txt          # pinos + pytest, ruff
└── frontend/src/
    ├── App.js                    # shell + rotas (react-router)
    ├── api/
    │   ├── client.js             # axios + interceptor de erro + baseURL por env
    │   └── *.js                  # projects, characters, worlds, magic, plot, bible
    ├── hooks/                    # useAsync / useResource (loading, data, error, refetch)
    ├── components/
    │   ├── ui/                   # Card, Button, Tag, StatPill, EmptyState, Modal, Field, Tabs, Spinner
    │   ├── layout/               # Sidebar, Topbar, PageHeader, SectionHeader
    │   └── character/            # CharacterCard, CharacterDetail, CharacterChat
    └── pages/                    # só orquestração: HomePage, CharactersPage, ...
```

## 4. Fases de execução

Cada fase é um commit próprio, com `git status` limpo no fim e comportamento visível idêntico.

| # | Fase | Escopo | Risco | Ganho |
| --- | --- | --- | --- | --- |
| 0 | **Higiene + build verde** | tirar `.pyc` do git, commitar `INFOS.md` e `package-lock.json`, validar a configuração atual do frontend, `ruff`, `.env.example` | baixo | repo limpo e build confiável |
| 1 | **Backend: config + IA** | `config.py`, `core/ai.py` com timeout/retry/erro tratado, modelo vindo de env | baixo | falha de IA deixa de virar 500 |
| 2 | **Backend: camadas** | schemas, repositories, services, routers; `main.py` fica ~30 linhas; prompts isolados | médio | 403 → ~10 arquivos de 40–90 linhas |
| 3 | **Backend: correções** | `style` da magia salvo, `glossary_terms` real (ou removido), CORS correto, validação de `project_id`, teste com IA mockada | baixo | bugs do item 2.1 |
| 4 | **Frontend: fundação** | `api/client.js`, `hooks/useAsync`, componentes `ui/` | baixo | base para todas as páginas |
| 5 | **Frontend: páginas** | quebrar `CharactersPage` (389) em card/detail/chat; idem Worlds; remover 274 inline styles | médio | páginas de 80–120 linhas |
| 6 | **Frontend: rotas** | `react-router` de verdade, URL por página/projeto, remover `framer-motion` | baixo | deep link e back funcionando |
| 7 | **UI morta** | busca real na Story Bible, ação em `Manifest Idea`, ou remover os botões; fim do dado fictício do Creative Spark | baixo | fim dos botões fantasma |

> A fase 0 não é opcional: sem o `npm run build` funcionando, as fases 4–7 são feitas sem verificação de compilação.

## 5. Decisões que preciso de você

1. **Escopo**: fazer tudo (fases 0–7) ou só a fiação do backend (0–3) primeiro?
2. **Fidelidade visual**: manter o CSS atual e só mover para classes, ou já redesenhar com o design system?
3. **Banco**: manter in-memory atrás de um repositório (recomendado) ou já migrar para SQLite/Postgres nesta rodada?
4. **Testes**: criar a suíte `pytest` (IA mockada) na fase 3?
5. **Git**: posso commitar por fase, ou você prefere revisar cada etapa antes do commit?

## 6. Antes de começar

- `git status` hoje mostra `INFOS.md` e `frontend/package-lock.json` untracked — decido com você se entram no commit 0.
- O `main.py` importa `anthropic` no topo; sem `ANTHROPIC_API_KEY` a app não sobe. A fase 1 resolve isso.
- Nada será apagado: os arquivos atuais continuam no histórico do git até a fase correspondente ser aprovada.
