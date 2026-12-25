# Pokédex ⚡

![Lista da Pokédex na versão Angular, com busca e cards dos Pokémon](docs/screenshot.png)

[![CI](https://github.com/Godoy94/web-pokedex/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/web-pokedex/actions/workflows/ci.yml)

Uma Pokédex feita **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades, o mesmo visual e rotas nos dois apps. A ideia é mostrar, lado a lado, como resolvo o mesmo problema nos dois frameworks.

## O que o app faz

- **Lista paginada** em grade, com imagem oficial, número, nome e tipos (com cores por tipo e nomes em português).
- Botão **"Carregar mais"** que busca a próxima página da API.
- **Busca por nome ou número** (aceita `pikachu`, `25`, `025` ou `#025`).
- **Página de detalhes** (`/pokemon/:id`) com atributos base em barras, altura (m), peso (kg), habilidades, tipos e navegação para o anterior/próximo.
- Estados de carregamento, não encontrado, lista vazia e erro de API (com botão para tentar de novo).
- Layout responsivo e acessível (labels, `aria-live`, `role="alert"`, barras com `role="progressbar"`).

## API utilizada

[PokeAPI](https://pokeapi.co/), gratuita e sem necessidade de chave:

- Lista: `https://pokeapi.co/api/v2/pokemon?offset=0&limit=24`
- Detalhe: `https://pokeapi.co/api/v2/pokemon/{nome-ou-numero}`

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, `input()`, zoneless), Angular Router com `withComponentInputBinding`, HttpClient + RxJS (`forkJoin`, `switchMap`, `catchError`), Tailwind CSS 4, testes com Vitest e `HttpTestingController` |
| [`react/`](react) | React 19, Vite, TypeScript, React Router, `fetch` tipado com `Promise.all`, Tailwind CSS 4, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22.22+ ou 24.15+ (o CI roda no Node 22).

### Angular

```bash
cd angular
npm install
npm start          # abre em http://localhost:4200
npm run lint       # roda o lint com oxlint
npm run test:ci    # roda os testes uma vez
npm run build      # gera a versão de produção
```

### React

```bash
cd react
npm install
npm run dev        # abre em http://localhost:5173
npm test           # roda os testes uma vez
npm run lint
npm run build
```

## Estrutura do projeto

```
web-pokedex/
├── angular/
│   └── src/app/
│       ├── app.ts / app.routes.ts       # layout e rotas (lista e detalhes)
│       ├── pages/                       # pokemon-list e pokemon-detail
│       ├── components/                  # pokemon-card e type-badge
│       └── pokemon/
│           ├── pokemon.service.ts       # chamadas HTTP à PokeAPI
│           ├── pokemon.models.ts        # tipos da API e conversão
│           └── pokemon-labels.ts        # tipos/atributos em português e formatação
├── react/
│   └── src/
│       ├── App.tsx                      # rotas
│       ├── api/                         # pokeapi.ts (fetch) e types.ts
│       ├── pages/                       # PokemonListPage e PokemonDetailPage
│       ├── components/                  # Layout, PokemonCard, TypeBadge, StatBar...
│       └── lib/labels.ts                # tipos/atributos em português e formatação
└── .github/workflows/ci.yml             # lint, testes e build dos dois apps
```

## Testes

Os testes não dependem da internet: a API é sempre mockada.

- **Angular**: serviço testado com `HttpTestingController` (paginação com detalhes, conversão de unidades, busca por número, 404 e erro 500) e as duas páginas testadas com o serviço falso (lista, carregar mais, busca, não encontrado, erro e detalhes com as barras de atributos).
- **React**: módulo da API testado com `fetch` mockado e as páginas com React Testing Library, `user-event` e `MemoryRouter`, cobrindo os mesmos cenários.

## O que pratiquei

- **Consumo de API REST**: paginação, requisições em paralelo para os detalhes e conversão da resposta para um modelo próprio.
- **Tratamento de erros**: 404 tratado como "não encontrado", outras falhas com mensagem e opção de tentar novamente.
- **Testes com mocks**: `HttpTestingController` no Angular e `vi.mock`/`vi.stubGlobal` no React.
- **Componentização e rotas**: páginas, cards e badges reutilizáveis, rota de detalhes com parâmetro nos dois frameworks.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
