# Griots - Informacoes Completas da Aplicacao

## 1. Visao geral

Griots e um MVP de planejamento narrativo assistido por inteligencia artificial para escritores. A aplicacao ajuda a criar projetos de historia, personagens, mundos ficticios, sistemas de magia, plots estruturados e uma Story Bible centralizada.

O objetivo do produto e reunir ferramentas de worldbuilding, desenvolvimento de personagens e arquitetura narrativa em uma interface visual unica. A inteligencia das geracoes e fornecida pela API da Anthropic, usando o modelo `claude-opus-4-5`.

O repositório apresenta uma arquitetura cliente-servidor simples:

- Frontend React executado em `http://localhost:3000`.
- API FastAPI executada em `http://localhost:8000`.
- Comunicacao via HTTP e JSON com Axios no frontend.
- Dados mantidos exclusivamente em memoria no processo do backend.
- Nenhuma autenticacao, banco de dados ou aplicacao multiusuario implementada no MVP.

## 2. Estado atual do projeto

### Implementado

- Criacao e listagem de projetos de historia.
- Geracao de personagens por IA.
- Visualizacao de perfis detalhados de personagens.
- Chat em primeira pessoa com um personagem gerado.
- Geracao de mundos completos.
- Geracao de sistemas de magia.
- Geracao de plots em estruturas narrativas predefinidas.
- Story Bible agregando personagens, mundos, magia e alertas basicos.
- Dashboard com projeto ativo, contadores e Creative Spark.
- Interface responsiva em tema escuro inspirado em fantasia.

### Parcial ou apenas visual

- Historico de chat existe apenas no frontend durante a sessao; nao e persistido no backend.
- Os botoes de busca no topo e na Story Bible nao possuem comportamento implementado.
- O botao `Manifest Idea` no dashboard nao executa nenhuma acao.
- Configuracoes, edicao de projetos, exclusao e atualizacao nao possuem rotas ou telas.
- O dashboard usa `12%` como fallback visual de progresso, pois o backend nao atualiza esse campo.
- Timeline, Glossario e Resolve Conflict sao exibidos como categorias visuais, mas nao possuem fluxos completos.
- A Story Bible calcula o numero de termos do Glossario como `numero de personagens * 5`, sem termos reais cadastrados.
- Plot gerado existe apenas no estado React da pagina; nao retorna ao backend nem sobrevive a recarregamentos.

### Ainda nao implementado

- Banco de dados persistente.
- Autenticacao e autorizacao.
- Usuarios e colaboracao.
- Edicao, remocao e historico de entidades.
- Geracao de imagens.
- Exportacao para PDF ou Word.
- Motor real de consistencia entre lore.
- Visualizacao interativa de timeline.
- Gerador de dialogos por cena.
- Testes automatizados.
- CI/CD e containerizacao.
- Configuracao de ambiente pronta para producao.

## 3. Tecnologias

### Backend

- Python 3.10 ou superior.
- FastAPI `0.115.0`.
- Uvicorn `0.30.6`.
- Pydantic `2.9.2`.
- Anthropic Python SDK `0.34.2`.
- HTTPX `0.27.x` por restricao declarada como `httpx<0.28.0`.
- Anthropic API com o modelo `claude-opus-4-5`.

O backend esta concentrado em um unico arquivo: `backend/main.py`.

### Frontend

- React `18.2.0`.
- ReactDOM `18.2.0`.
- Create React App / `react-scripts 5.0.1`.
- React Router DOM `6.22.0`, embora a navegacao atual seja baseada em estado interno em vez de rotas de URL.
- Axios `1.6.7`.
- Lucide React `0.263.1`.
- Framer Motion `11.0.0`, disponivel como dependencia, mas nao central no fluxo atual.

A interface usa CSS puro em `frontend/src/index.css`, com sistema de fontes via Google Fonts:

- Cinzel Decorative para a marca.
- Cinzel para titulos.
- Lato para textos.

### Paleta principal

- Fundo profundo: `#0d0a14`.
- Fundo de cards: `#161020`.
- Roxo principal: `#7c3aed`.
- Roxo claro: `#a855f7`.
- Laranja: `#f97316`.
- Texto principal: `#f1ede8`.
- Texto secundario: `#9d91b4`.

## 4. Estrutura do repositorio

```text
griots/
|-- README.md
|-- INFOS.md
|-- backend/
|   |-- main.py
|   |-- requirements.txt
|   `-- start.sh
`-- frontend/
    |-- package.json
    |-- package-lock.json
    |-- public/
    |   `-- index.html
    `-- src/
        |-- App.js
        |-- index.css
        |-- index.js
        |-- services/
        |   `-- api.js
        `-- pages/
            |-- HomePage.js
            |-- CharactersPage.js
            |-- WorldsPage.js
            |-- StoryBiblePage.js
            `-- PlotPage.js
```

O diretorio `backend/venv` e o diretorio `frontend/node_modules` existem localmente, mas devem ser tratados como artefatos gerados e nao como codigo-fonte.

## 5. Arquitetura

### Inicializacao

- `frontend/src/index.js` monta o componente raiz React.
- `frontend/src/App.js` controla a navegacao entre paginas por estado interno.
- `frontend/src/services/api.js` centraliza as chamadas HTTP Axios.
- `backend/main.py` cria a aplicacao FastAPI, os modelos Pydantic e as rotas.
- `backend/main.py` cria uma instancia global do cliente Anthropic.

### Navegacao

Embora `react-router-dom` esteja instalado, o shell atual nao usa URLs ou roteador. A navegacao lateral altera o estado `page` e renderiza uma das paginas:

- `home`
- `characters`
- `worlds`
- `plot`
- `bible`

### Fluxo de dados

1. O usuario cria um projeto no modal.
2. O frontend envia o projeto para o backend.
3. O backend cria uma UUID e armazena o projeto no dicionario `db`.
4. O frontend seleciona automaticamente o primeiro projeto retornado pela API.
5. Acoes de personagens, mundos, magia e plots enviam prompts ao Claude.
6. As respostas JSON sao tratadas pelo backend e armazenadas em memoria.
7. O frontend renderiza os dados recebidos.

## 6. Backend

### Armazenamento em memoria

O backend usa a seguinte estrutura global:

```python
db = {
    "projects": {},
    "characters": {},
    "worlds": {},
    "story_bible": {},
}
```

Chaves sao UUIDs gerados com `uuid.uuid4()`.

Consequencias:

- Reiniciar o servidor apaga todos os dados.
- Projetos e entidades nao sao compartilhados por processos ou instancias.
- Nao existe concorrencia segura para um ambiente com varios usuarios.
- Nao existe backup, migracao ou historico.

### Modelos Pydantic

Os principais corpos de requisicao sao:

- `CreateProjectRequest`: titulo, genero, nome da serie e descricao.
- `GenerateCharacterRequest`: projeto, nome, arquétipo, papel, genero e notas.
- `GenerateWorldRequest`: projeto, nome, genero, tom e notas.
- `GenerateMagicSystemRequest`: projeto, nome, estilo, fonte e notas.
- `GenerateCreativeSpark`: projeto e contexto.
- `ChatWithCharacterRequest`: personagem, mensagem e historico opcional.
- `GeneratePlotRequest`: projeto, premissa, estrutura e genero.

O modelo nao possui validacoes avancadas além dos tipos Pydantic basicos.

### Integracao com Claude

`call_claude` envia prompts de sistema e usuario e recupera o primeiro bloco textual da resposta.

`call_claude_json`:

- Solicita JSON puro ao modelo.
- Remove marcadores de code fence.
- Tenta decodificar o resultado com `json.loads`.

Nao existe tratamento dedicado para:

- Resposta nao JSON.
- Timeout.
- Rate limit.
- Erros da API.
- Conteudo parcial.
- Tentativas ou fallback.

As chamadas passam pelo arquivo global `client = anthropic.Anthropic()`, portanto a chave da API precisa estar configurada no ambiente no momento da inicializacao ou das requisicoes.

### Endpoints

| Metodo | Endpoint | Finalidade |
|---|---|---|
| `GET` | `/` | Retorna a mensagem de status da API |
| `POST` | `/projects` | Cria um projeto |
| `GET` | `/projects` | Lista projetos |
| `GET` | `/projects/{project_id}` | Busca um projeto |
| `POST` | `/characters/generate` | Gera um personagem |
| `GET` | `/characters` | Lista personagens, opcionalmente por projeto |
| `GET` | `/characters/{character_id}` | Busca um personagem |
| `POST` | `/characters/chat` | Conversa em personagem |
| `POST` | `/worlds/generate` | Gera um mundo |
| `GET` | `/worlds` | Lista mundos, opcionalmente por projeto |
| `GET` | `/worlds/{world_id}` | Busca um mundo |
| `POST` | `/magic/generate` | Gera e registra um sistema de magia |
| `POST` | `/creative-spark` | Gera uma inspiracao breve |
| `POST` | `/plot/generate` | Gera uma estrutura narrativa |
| `GET` | `/story-bible/{project_id}` | Agrega dados da Story Bible |

## 7. Funcionalidades frontend

### Dashboard

A pagina inicial apresenta:

- Projeto ativo.
- Nome, serie e genero.
- Barra de progresso.
- Contadores de personagens e mundos.
- Acesso rapido para personagens, mundos e Story Bible.
- Creative Spark gerado por IA.
- Opcao de solicitar outra inspiracao.

Os contadores sao obtidos por chamadas separadas a personagens e mundos. O numero de sistemas de magia nao aparece nesse dashboard.

### Projetos

O usuario cria um projeto informando:

- Titulo.
- Genero.
- Nome opcional da serie.
- Descricao opcional.

O projeto criado torna-se o projeto ativo. A aplicacao nao permite alternar entre projetos por uma lista propria; o frontend usa o primeiro projeto recebido da API.

### Personagens

A geracao cria um perfil com:

- Nome e titulo.
- Arquétipo e status.
- Idade e aparência.
- Motivacao.
- Defeito e fortaleza.
- Backstory.
- Lore e percepção publica.
- Habilidade magica.
- Localizacao atual.
- Segredos.
- Relacionamentos.
- Arco narrativo.

A interface organiza essas informacoes em abas de perfil, backstory, lore e magia.

O chat envia ate 10 mensagens do historico recebido pelo frontend para a API. O backend monta um system prompt em primeira pessoa a partir dos dados do personagem e solicita uma resposta curta.

### Mundos

Um mundo gerado contem:

- Nome e tagline.
- Visao geral.
- Geografia.
- Regioes com governo, clima e descricao.
- Culturas dominantes.
- Linguas e religioes.
- Tradicoes.
- Eras historicas.
- Eventos chave.
- Sistema politico.
- Faccoes.
- Atmosfera.

A interface apresenta geografia, cultura e historia em abas.

### Sistemas de magia

Um sistema pode ser criado no estilo:

- Hard magic: regras claras, limites e custos.
- Soft magic: limites misteriosos e foco atmosferico.

A resposta gerada inclui origem, mecanismo, regras, custos, limitacoes, habilidades, classes, lore e ressonancia tematica.

Os sistemas sao anexados ao `story_bible[project_id]` em memoria.

### Plot Architect

Estruturas disponiveis:

- 3 atos.
- Jornada do Heroi.
- Metodo Snowflake.
- Save the Cat.
- Kishotenketsu.

O resultado contem titulo, logline, premissa, conflito central, tema, atos, arcos emocionais, cenas chave e subplots.

O plot nao e persistido no backend nem incluso na Story Bible.

### Story Bible

A Story Bible agrega:

- Personagens do projeto.
- Mundos do projeto.
- Sistemas de magia registrados.
- Um alerta para nomes duplicados de personagens.
- Estatisticas simples de quantidade.

Somente o alerta de nomes duplicados esta implementado. Nao existe busca real nem resolucao de conflitos.

## 8. Execucao

### Pre-requisitos

- Python 3.10 ou superior.
- Node.js 18 ou superior.
- npm.
- Uma chave valida da Anthropic em `ANTHROPIC_API_KEY`.

### Backend

No Windows:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:ANTHROPIC_API_KEY="sua-chave"
uvicorn main:app --reload --port 8000
```

Na linha de comandos Bash:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export ANTHROPIC_API_KEY="sua-chave"
uvicorn main:app --reload --port 8000
```

Com o script fornecido:

```bash
chmod +x backend/start.sh
ANTHROPIC_API_KEY="sua-chave" ./backend/start.sh
```

O script executa `pip install --break-system-packages -q` e inicia Uvicorn em `0.0.0.0:8000`.

### Frontend

```powershell
cd frontend
npm install
npm start
```

A interface fica em `http://localhost:3000`.

### Documentacao interativa da API

Com o backend ativo, FastAPI oferece:

- Swagger UI: `http://localhost:8000/docs`
- OpenAPI/ReDoc: `http://localhost:8000/redoc`

## 9. CORS e seguranca

O backend permite todas as origens:

```python
allow_origins=["*"]
allow_methods=["*"]
allow_headers=["*"]
allow_credentials=True
```

Para o MVP local isso facilita o desenvolvimento, mas nao deve ser usado em producao sem lista explicita de origens.

Riscos e lacunas:

- A chave da API existe apenas no ambiente do servidor, mas nao ha mecanismo de gestao de credenciais.
- Nao existe autenticacao.
- Nao existe controle por usuario ou projeto.
- Qualquer cliente com acesso ao backend pode criar dados ou chamar endpoints pagos.
- Os dados sao apagados ao reiniciar.
- Erros da API Anthropic podem ser expostos diretamente ao cliente.
- Sem rate limit, validacao de custo ou controle de tamanho de prompt.
- Sem limite claro para volume de historico e resultados.
- Os prompts podem produzir JSON invalido ou campos com formatos inesperados.

## 10. Qualidade e verificacao

### Testes

Nao foram encontrados arquivos de teste, testes pytest, Jest ou Playwright no repositorio.

Nao existem:

- Testes unitarios do backend.
- Testes dos prompts e parsing JSON.
- Testes de componentes React.
- Testes de integracao frontend/backend.
- Testes de persistencia.
- Testes end-to-end.

### Build frontend

Foi executada a verificacao `npm run build` no frontend.

Resultado: compilacao concluida com sucesso. A aplicacao gera os artefatos otimizados em `frontend/build/`.

O build confirmou que o frontend possui sua propria configuracao atraves de `frontend/package.json`.

### Estado do Git observado

No momento da avaliacao:

- Branch atual: `main`.
- `frontend/package-lock.json` aparece como arquivo nao rastreado.
- Os outros arquivos observados nao apresentaram alteracoes pendentes.

## 11. Pontos fortes

- MVP coerente com uma proposta de valor clara.
- Separacao simples entre frontend, backend e cliente API.
- Interface visual completa para as principais modulos.
- Prompts bem delimitados por tipo de artefato.
- Respostas estruturadas em JSON facilitam renderizacao.
- Historico de chat limitado no frontend reduz o tamanho de chamadas.
- Formularios usam estados locais simples e consistentes.
- Paleta e componentes visuais sao centralizados em variaveis CSS.
- O backend expõe documentacao OpenAPI automaticamente.

## 12. Limites e problemas conhecidos

1. Dados nao persistem.
2. Um unico backend em memoria nao escala nem suporta reinicios.
3. Ausencia de banco, autenticacao e isolamento por usuario.
4. Projetos nao possuem fluxo completo de selecao ou gerenciamento.
5. A Story Bible nao analisa lore em profundidade.
6. O motor de consistencia e apenas verificacao de nomes duplicados.
7. Chat nao persiste conversas no servidor.
8. Plot gerado nao persiste.
9. Botoes de busca e configuracao nao funcionam.
10. A API nao valida a existencia de projetos em personagens, mundos e magia.
11. Nenhum endpoint oferece atualizacao ou exclusao.
12. O frontend permite chamadas simultaneas sem controle global de erros.
13. Alguns estados de erro silenciosamente usam dados ficticios, como a inspiracao alternativa do dashboard.
14. CORS amplo e sem limitacao de taxa nao sao adequados para producao.
15. A chamada de Claude pode falhar sem uma resposta amigavel ou retry.
16. Nenhuma dependência de teste ou infraestrutura de qualidade esta configurada.

## 13. Evolucao recomendada

### Prioridade alta

1. Adicionar PostgreSQL ou outro banco persistente.
2. Definir entidades persistentes para projetos, personagens, mundos, magia e plots.
3. Implementar autenticacao e escopo dos dados por usuario.
4. Centralizar tratamento de erros da API Anthropic.
5. Validar projeto, personagem e payload antes das operacoes.
6. Restringir CORS a origens conhecidas.
7. Implementar rate limit e controle de custos.
8. Tratar respostas Claude nao JSON com retry e erros claros.
9. Manter o build frontend validado em CI.
10. Adicionar testes backend basicos e testes frontend essenciais.

### Prioridade media

1. Implementar atualizacao e exclusao de todas as entidades.
2. Persistir historico de chat por personagem e projeto.
3. Salvar plots na Story Bible.
4. Tornar busca e filtros funcionais.
5. Implementar selecao real de projetos.
6. Conectar React Router a URLs reais.
7. Persistir progresso e status do projeto.
8. Criar timeline real a partir de eventos.
9. Criar glossario estruturado com tipos e referencias.
10. Construir motor de consistencia por nomes, locais, fatos e cronologia.

### Prioridade baixa

1. Geracao de imagens.
2. Exportacao PDF e Word.
3. Colaboracao em tempo real.
4. Gerador de dialogos por cena.
5. Visualizacao de graficos de relacionamento.
6. Aplicacao desktop ou mobile.
7. Internacionalizacao.
8. Temas alternativos.

## 14. Recomendacao arquitetural

O projeto deve migrar gradualmente de um backend monolitico em memoria para modulos e uma persistencia real.

Uma estrutura futura recomendada seria:

```text
backend/
|-- app/
|   |-- api/
|   |-- core/
|   |-- models/
|   |-- schemas/
|   |-- services/
|   `-- tests/
`-- migrations/

frontend/
`-- src/
    |-- components/
    |-- pages/
    |-- services/
    `-- tests/
```

O dominio deveria conter:

- Usuarios e contas.
- Projetos e membros.
- Personagens e relacionamentos.
- Mundos e regioes.
- Sistemas de magia.
- Plot e cenas.
- Entradas da Story Bible.
- Eventos de timeline.
- Alertas de consistencia.
- Historico de IA e metadados de uso.

Uma base relacional ou PostgreSQL seria adequada para relacionamentos narrativos, UUIDs e integridade referencial.
