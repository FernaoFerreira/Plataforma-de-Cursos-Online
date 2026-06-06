# EduPlataforma - React

EduPlataforma é uma aplicação de gestão de cursos online construída com React, Vite, Bootstrap e uma API simulada usando JSON Server.

## O que cada parte faz

- `src/main.jsx`
  - Ponto de entrada da aplicação.
  - Renderiza o aplicativo React e conecta o `BrowserRouter` para o roteamento.

- `src/App.jsx`
  - Define as rotas da aplicação.
  - Conecta URLs como `/dashboard`, `/cursos`, `/categorias`, `/usuarios`, `/modulos`, `/matriculas` e `/financeiro` a componentes de página.

- `src/components/`
  - Contém componentes reutilizáveis comuns ao app.
  - Exemplo: barra de navegação, cartões de painel e cabeçalhos de seção.

- `src/pages/`
  - Contém cada tela principal da aplicação.
  - Exemplo: dashboard, categorias, cursos, usuários, módulos/aulas, matrículas e financeiro.

- `src/services/api.js`
  - Cria uma instância do Axios para consumo da API.
  - Facilita chamadas HTTP para o JSON Server com a base `http://localhost:4000`.

- `db.json`
  - Banco de dados simulado do JSON Server.
  - Guarda categorias, cursos, usuários, módulos, aulas, matrículas, planos, assinaturas e pagamentos.

## Instalação

```bash
npm install
```

## Como executar

### Opção 1: servidor separado

1. Execute a API simulada:

```bash
npm run json-server
```

2. Em outro terminal, execute o frontend:

```bash
npm run dev
```

3. Acesse o app em `http://localhost:5173`.

### Opção 2: tudo junto

```bash
npm run start:all
```

Isso inicia o JSON Server e o Vite juntos.

## Scripts npm

- `npm run dev`
  - Inicia o servidor de desenvolvimento do Vite.

- `npm run build`
  - Gera a versão de produção em `dist/`.

- `npm run preview`
  - Abre uma pré-visualização local da build de produção.

- `npm run json-server`
  - Inicia o JSON Server no `http://localhost:4000` usando `db.json`.

- `npm run start:all`
  - Executa o JSON Server e o Vite ao mesmo tempo, encerrando ambos se um falhar.

## Funcionalidades implementadas

- Dashboard com métricas de cursos, usuários, matrículas e categorias.
- CRUD completo de categorias.
- CRUD completo de cursos com seleção de categoria e professor.
- CRUD de usuários.
- Gestão de módulos e aulas em hierarquia por curso.
- Matrículas de alunos, marcação de conclusão e emissão de certificados.
- Gestão de planos, assinaturas e pagamentos simples.

## Páginas disponíveis

- `/dashboard` — visão geral e métricas.
- `/categorias` — cadastro e edição de categorias de curso.
- `/cursos` — criação e gestão de cursos.
- `/usuarios` — cadastro e edição de usuários.
- `/modulos` — gestão de módulos e aulas relacionadas aos cursos.
- `/matriculas` — matrículas de alunos e conclusão de cursos.
- `/financeiro` — planos, assinaturas e pagamentos.

## Como o app funciona

- O frontend consome o backend simulado via `axios`.
- Cada página faz requisições CRUD ao JSON Server.
- O `db.json` é atualizado automaticamente pelo JSON Server quando novos registros são criados, editados ou removidos.

## Observações

- O projeto é um protótipo e usa `JSON Server` como backend simulado.
- Para ver qualquer alteração persistida, mantenha o servidor JSON Server ativo.
- Para produção, o conteúdo em `dist/` pode ser publicado em um servidor estático.
