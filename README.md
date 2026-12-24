# XPList 🎮

Aplicativo mobile moderno estilo **Letterboxd para jogos**, desenvolvido em **React Native (Expo)** com arquitetura **MVVM**, **TypeScript**, **TailwindCSS (NativeWind v4)**, **Zustand**, integração com a **API pública da Steam** (sem necessidade de API Key) e banco de dados local **offline-first** usando **SQLite + Drizzle ORM**.

## Principais Funcionalidades

- **Catálogo real da Steam em PT-BR (sem API Key)**:
  - Feeds de destaques, Em Alta, Ofertas, Novos Lançamentos e filtro por categorias/gêneros (`Ação`, `RPG`, `Shooter`, `Aventura`, `Indie`, `Terror`, `Estratégia`).
  - Busca ao vivo com debounce + cancelamento automático de requisições antigas e fallback no cache local SQLite quando offline.
  - Página completa do jogo com descrição sanitizada, Metacritic, curtidas Steam, galeria de screenshots em tela cheia e **player nativo de trailers da Steam (`expo-video`)** com suporte a streams **HLS (`.m3u8`)** e **MP4**.
- **Diário Gamer estilo Letterboxd**:
  - Avaliação com precisão de **meia estrela (`0.5` a `5.0`)**.
  - Status (`Jogando`, `Zerado`, `Quero Jogar`, `Pausado`, `Dropado`), plataforma, horas jogadas, favorito e review escrita.
  - **Listas Personalizadas** com cores de destaque.
- **Perfil & Vitrine Personalizável**:
  - Escolha jogos para **colocar à mostra na Vitrine do seu Perfil** (até 6 destaques fixados).
  - Defina a arte hero de qualquer jogo como **banner do seu perfil**.
  - Foto de perfil da **galeria ou câmera** salva localmente em disco + Drizzle ORM, `@username`, bio, localização, pílulas coloridas e estatísticas automáticas (`Jogos`, `Zerados`, `Reviews`, média de notas e horas).
  - Navegação em **Tab Bar flutuante estilo Liquid Glass (iOS 26)** com foto do perfil integrada na aba **Você**.
- **Offline-First com Drizzle ORM + SQLite**:
  - Todo catálogo visitado/buscado fica salvo em `games_cache` e todos os registros/listas/perfil funcionam 100% sem internet.

## Arquitetura (MVVM + Clean Services)

```text
XPList/
├── drizzle/                    # Migrações SQL geradas via drizzle-kit
└── src/
    ├── app/                    # Views (Expo Router: onboarding, tabs, game/[id])
    ├── components/             # Componentes UI reutilizáveis (NativeWind + Glassmorphism)
    ├── viewmodels/             # ViewModels MVVM (estado de tela + comandos)
    ├── stores/                 # Zustand Stores sincronizados com SQLite
    ├── repositories/           # Camada Offline-First (Cache-First / SWR via Drizzle ORM)
    ├── services/               # HttpClient, SteamApiService, SteamMapper, AvatarStorage, NetInfo
    ├── database/               # Schema Drizzle, SQLite client, DatabaseProvider e Seed inicial
    ├── models/                 # Entidades de domínio e DTOs Steam
    ├── config/                 # Constantes, categorias, status e design tokens
    └── utils/                  # Sanitizador HTML Steam, formatadores e helper cn()
```

## Como Rodar

```bash
cd XPList
npm install
npx expo start
```

### Scripts Úteis

- `npm run typecheck` — Verificação estrita TypeScript (`tsc --noEmit`)
- `npm run test` — Executa testes unitários com Vitest
- `npm run db:generate` — Gera novas migrações SQL do Drizzle ORM
- `npm run ios` / `npm run android` — Abre no simulador iOS ou emulador Android

---

## Autora

Desenvolvido por **Mariana Lara**

<p>
  <a href="https://www.instagram.com/lar4ds" target="_blank">
    <img src="https://img.shields.io/badge/Instagram-E4405F?style=flat-square&logo=instagram&logoColor=white" height="28" alt="Instagram @lar4ds" />
  </a>
  <a href="https://github.com/larads" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white" height="28" alt="GitHub @larads" />
  </a>
</p>
