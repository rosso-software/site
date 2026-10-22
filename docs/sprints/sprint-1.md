# Sprint 1 — Base

## Objetivo
Deixar o projeto de pé, com a fundação técnica completa: Vite + React + TS strict, Tailwind v4 com tokens, fontes, layout base (header, footer, logo), Worker da Cloudflare integrado, setup de GSAP + Lenis com reduced motion, pré-render (ou contingência) e o **primeiro deploy** no `*.workers.dev`.

## Pré-requisitos
- [x] Documentação do projeto (`CLAUDE.md`, `docs/brief.md`, `docs/decisions.md`, `docs/sprints/*`), criada na sessão de planejamento de 2026-10-20.
- [x] Repositório `rosso-software/site` criado no GitHub (vazio), clonado, `origin` configurado.
- [x] Os 3 SVGs do símbolo na raiz do projeto.
- [ ] Conta Cloudflare com acesso à zona `rossosoftware.com` (o titular tem acesso total).
- [ ] Para o deploy (passo 8): `wrangler login` feito pelo titular, ou o repo conectado ao Workers Builds pelo painel.
- Favicons PNG e OG **não** são necessários agora: entram como placeholders (os reais vêm do Figma no Sprint 5).

## Checklist

### 1. Scaffold
- [x] Criar o projeto Vite (template `react-ts`) na pasta atual sem apagar `CLAUDE.md`, `docs/` e os SVGs. Gerar num diretório temporário e mover, se for preciso.
- [x] Confirmar as versões no npm e atualizar a tabela do `CLAUDE.md` + ADR-002.
- [x] `tsconfig.json` com references → `tsconfig.app.json` (src, `strict`, alias `@/`), `tsconfig.node.json` (configs), `tsconfig.worker.json` (worker).
- [x] `.gitignore`: `node_modules`, `dist`, `.env`, `.env.*` (exceto `.env.example`), `.dev.vars`, `.wrangler/`, `PROMPT-CLAUDE-CODE-site-rosso.md`, `coverage`.
- [x] `.nvmrc` com `24`.
- [x] `.env.example` exatamente como em `docs/brief.md` §8.

### 2. Tooling
- [x] ESLint flat config (typescript-eslint, react-hooks, react-refresh, jsx-a11y).
- [x] Prettier + `prettier-plugin-tailwindcss` + `.prettierignore`.
- [x] Scripts no `package.json`: `dev`, `build`, `preview`, `lint`, `format`, `test` (placeholder até o Sprint 4), `cf-typegen`, `deploy`.

### 3. Cloudflare Worker
- [x] `@cloudflare/vite-plugin` + `wrangler` (dev dependency).
- [x] `wrangler.jsonc`: `name: "rosso-site"`, `main: "worker/index.ts"`, `compatibility_date` atual, `assets: { not_found_handling: "404-page", run_worker_first: ["/api/*"] }`, `vars` com `CONTACT_TO_EMAIL`/`CONTACT_FROM_EMAIL`, `observability.enabled: true`.
- [x] `worker/index.ts` com `GET /api/health` → `{ ok: true }` e 404 JSON para outras rotas `/api/*`.
- [x] `npm run cf-typegen` → `worker-configuration.d.ts`.

### 4. Spike de pré-render (timebox, ADR-004)
- [x] **Plano A:** `vite-prerender-plugin` + cloudflare plugin + entries `index.html` e `privacidade.html`. → **Descartado**: o plugin usa um único template HTML para todas as rotas (ver ADR-004).
- [x] **Plano B adotado:** `scripts/prerender.ts` pós-build (build SSR de `src/prerender.tsx` + injeção no HTML de `dist/client`); `hydrateRoot` em `src/lib/mount.tsx`.
- [x] ~~Plano C~~: não foi necessário.
- [x] Registrar o resultado no ADR-004 (plano adotado e motivo).
- [x] `privacidade.html` + `src/privacy/main.tsx` + `PrivacyPage.tsx` com conteúdo provisório ("Em breve"); o texto real vem no Sprint 4.

### 5. Estilos, fontes e marca
- [x] `src/styles/global.css`: `@import "tailwindcss"`, `@theme` com os tokens de `docs/brief.md` §3 (incluindo `brand-light` `#E05561`), fontes (`--font-display`, `--font-sans`), base (fundo, cor de texto, `::selection`, `:focus-visible` com `brand-light`), `scroll-behavior` só sem Lenis.
- [x] Fontes: `@fontsource/outfit` (400, 500, subset latin) e `@fontsource-variable/inter` (latin). Preload das fontes críticas no `<head>` (validar como o Vite resolve a URL; documentar a solução).
- [x] Mover os SVGs para `src/assets/brand/`.
- [x] `RossoSymbol.tsx`: paths do `rosso-symbol-outline.svg` inline, `stroke="currentColor"`, `fill="none"`, props `className`, `title` (ou `aria-hidden` quando decorativo); `ref` encaminhado para os paths (necessário no Sprint 3).
- [x] `Logo.tsx`: símbolo + "rosso software" (Outfit 400, minúsculo), link para `/`, com `aria-label`.

### 6. Layout
- [x] `src/data/site.ts`: nome, URL, e-mail, frase do footer, redes (`instagram`, `linkedin`, `github` opcionais, vazias por enquanto), itens de navegação (`{ label, href }`).
- [x] `src/lib/whatsapp.ts`: `buildWhatsAppUrl(message?)` usando `PUBLIC_WHATSAPP_NUMBER` (`src/lib/env.ts` com validação/tipagem).
- [x] `src/lib/cn.ts` (clsx + tailwind-merge), shadcn init (`components.json`) e `dialog`.
- [x] `ui/Container`, `ui/Button` (variantes `primary`/`outline`, como `<a>` ou `<button>`), `layout/SkipLink`.
- [x] `layout/Header`: logo, navegação (Serviços · Portfólio · Preços · Contato), botão "Começar projeto" (WhatsApp). O estado "rolado" (fundo + blur) usa `useScrolled`; a animação vem no Sprint 3.
- [x] `layout/MobileMenu`: Radix Dialog (foco preso, Esc, retorno do foco), botão hambúrguer com `aria-label`/`aria-expanded`.
- [x] `layout/Footer`: logo, frase, e-mail, redes (só as que têm URL), link `/privacidade`, "© 2026 Rosso Software". Sem CNPJ.
- [x] `App.tsx`: Header + `<main id="conteudo">` com seções-esqueleto (âncoras `#servicos`, `#portfolio`, `#precos`, `#contato`) + Footer.

### 7. Animação (setup)
- [x] `src/lib/animation/gsap.ts`: `gsap.registerPlugin(ScrollTrigger, useGSAP)` uma única vez; reexporta `gsap`, `ScrollTrigger`, `useGSAP`.
- [x] `src/lib/animation/presets.ts`: durações (0,6–1s), eases e o reveal padrão.
- [x] `hooks/usePrefersReducedMotion` (SSR-safe).
- [x] `providers/SmoothScrollProvider.tsx`: cria o Lenis só sem reduced motion; sincroniza com o ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add`, `lagSmoothing(0)`); destrói no cleanup; contexto com `scrollTo(target)` com offset da altura do header.
- [x] `hooks/useSmoothScroll`: usado pelos links do header/menu (fallback para `scrollIntoView` com reduced motion).
- [x] Script inline no `<head>` dos HTMLs: adiciona `.js-motion` ao `<html>` quando `matchMedia('(prefers-reduced-motion: no-preference)')`.

### 8. HTML base e favicons provisórios
- [x] `index.html`: `lang="pt-BR"`, charset, viewport, `theme-color` `#000000`, title/description provisórios em pt-BR, canonical `https://rossosoftware.com/`, links de favicon e manifest. OG/Twitter/JSON-LD completos ficam para o Sprint 5.
- [x] `public/favicon.svg`: derivado do `rosso-symbol-solid.svg` (fill `#9B111E` sobre retângulo `#000`).
- [x] Placeholders com os nomes finais: `favicon-32.png`, `apple-touch-icon.png`, `icon-512.png` (gerados uma vez a partir do `favicon.svg` com uma ferramenta local, ex. ImageMagick ou sharp one-off, **sem script no repo**) e `site.webmanifest`.
- [x] `public/404.html` provisório (estilo mínimo + link para `/`).

### 9. Deploy inicial
- [x] `npm run build` e `npm run preview`: checar a home, `/privacidade`, `/api/health` e uma rota inexistente (404).
- [ ] O titular faz os commits do sprint (abaixo) e o `git push -u origin main`.
- [ ] O titular conecta o repo no painel: **Workers & Pages → Create → Import a repository → rosso-software/site**. Build command `npm run build`, deploy command `npx wrangler deploy`, variável de build `PUBLIC_WHATSAPP_NUMBER=55XXXXXXXXXXX` (placeholder). **Definir também `NODE_VERSION=24`** (o build roda `scripts/prerender.ts` direto no Node, que precisa do *type stripping*).
- [ ] Confirmar a URL `https://rosso-site.<conta>.workers.dev` no ar.

### 10. Fechamento
- [x] `npm run build` + `npm run lint` sem erros.
- [x] Preencher o Registro de execução; atualizar o ADR-002 (diferenças de API) e o ADR-004 (resultado do spike).
- [x] Verificação de segredos (ver `CLAUDE.md` → Segurança).

## Arquivos
**Criar:** `package.json`, `package-lock.json`, `index.html`, `privacidade.html`, `vite.config.ts`, `wrangler.jsonc`, `worker-configuration.d.ts`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `components.json`, `.gitignore`, `.nvmrc`, `.env.example`, `worker/index.ts`, `src/main.tsx`, `src/prerender.tsx` (se plano A/B), `src/App.tsx`, `src/vite-env.d.ts`, `src/privacy/*`, `src/styles/global.css`, `src/components/{brand,layout,ui}/*`, `src/data/site.ts`, `src/lib/{cn,env,whatsapp}.ts`, `src/lib/animation/*`, `src/hooks/*`, `src/providers/SmoothScrollProvider.tsx`, `public/*`.
**Mover:** `rosso-symbol-*.svg` → `src/assets/brand/`.
**Atualizar:** `CLAUDE.md` (versões, comandos), `docs/decisions.md` (ADR-002, ADR-004), este arquivo.

## Critérios de aceite
- [x] `npm run dev` abre a home com header, footer e logo nas fontes e cores corretas; `/api/health` responde pelo Worker em dev.
- [x] `npm run build` e `npm run lint` passam sem erros nem warnings relevantes.
- [x] Com o plano A ou B, o `view-source` de `/` mostra o header/footer já no HTML, e não há erro de hidratação no console.
- [x] Menu mobile: abre/fecha pelo teclado, Esc fecha, o foco volta ao botão.
- [x] Links do header rolam suavemente até as âncoras (Lenis); com reduced motion emulado, sem Lenis e rolagem nativa.
- [x] Favicon SVG aparece na aba; nenhum 404 de favicon/manifest.
- [x] Nenhum segredo nos arquivos versionados; `.env`, `.dev.vars` e o briefing original ignorados.
- [ ] Site no ar no `*.workers.dev`, publicado automaticamente pelo push na `main`.

## Commits previstos
Direto na `main` (ADR-015). Revisado contra o `git status` no fim do sprint. O commit de documentação (`docs: adiciona documentação do projeto`) já foi feito na sessão de planejamento.

```bash
git add .gitignore .nvmrc package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json src/main.tsx src/App.tsx src/vite-env.d.ts src/lib/mount.tsx src/data/hero.ts
git commit -m "chore: configura projeto vite com react e typescript"

git add eslint.config.js .prettierrc .prettierignore
git commit -m "chore: configura lint e formatação"

git add wrangler.jsonc worker-configuration.d.ts tsconfig.worker.json .env.example worker/
git commit -m "chore: configura worker da cloudflare"

git add privacidade.html scripts/prerender.ts src/prerender.tsx src/privacy/
git commit -m "feat: adiciona pré-renderização e página de privacidade"

git add src/styles/
git commit -m "feat: adiciona tokens de cor e fontes"

git add src/assets/brand/ src/components/brand/
git commit -m "feat: adiciona símbolo e logo da marca"

git add components.json src/lib/cn.ts src/lib/env.ts src/lib/whatsapp.ts src/data/site.ts src/components/ui/ src/components/layout/
git commit -m "feat: adiciona header, menu mobile e footer"

git add src/lib/animation/ src/hooks/ src/providers/
git commit -m "feat: configura gsap e lenis"

git add public/
git commit -m "feat: adiciona favicons provisórios e página 404"

git add CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-1.md
git commit -m "docs: registra execução do sprint 1"

git push -u origin main
```

## Registro de execução

- **Data:** 2026-10-21
- **Feito:**
  - Projeto Vite 8 + React 19 + TS strict montado à mão (equivalente ao template `react-ts`), com project references (`app`, `worker`, `node`) e alias `@/`.
  - ESLint 10 (typescript-eslint, react-hooks, react-refresh, jsx-a11y-x) + Prettier com plugin Tailwind; scripts do `CLAUDE.md`.
  - Worker (`worker/index.ts`): `GET /api/health` → `{ ok: true }`, 404 JSON para o resto de `/api/*`, erro genérico com detalhe só no log. `wrangler.jsonc` com `404-page` e `run_worker_first: ["/api/*"]`.
  - Pré-render pós-build (plano B) das duas páginas, com preload das fontes críticas.
  - Tokens no `@theme` (incluindo `brand-light`), Outfit 400/500 e Inter Variable só no subset latin, foco visível, `scroll-margin-top` do header.
  - `RossoSymbol` (paths inline, `currentColor`, `ref` e `pathRefs` para o Sprint 3) e `Logo`.
  - `PageShell` (provider + skip link + header + `<main id="conteudo">` + footer), `Header` com estado rolado, `MobileMenu` em tela cheia (Radix Dialog), `Footer` (redes só com URL), `Button` polimórfico, `Container`.
  - `site.ts`, `hero.ts`, `env.ts` (valida o número do WhatsApp), `whatsapp.ts` (`buildWhatsAppUrl`).
  - GSAP registrado num só módulo, presets de animação, `createLenis` (ticker do GSAP + ScrollTrigger), `SmoothScrollProvider` (Lenis só sem reduced motion, pausa com o menu aberto), `usePrefersReducedMotion`, `useScrolled`, `useSectionLinkHandler`. Script inline `.js-motion` nos dois HTMLs.
  - `public/`: `favicon.svg` (símbolo sólido carmim sobre preto), PNGs 32/180/512 provisórios (gerados uma vez com sharp fora do repo), `site.webmanifest`, `404.html`.
- **Pré-render:** plano **B** (`scripts/prerender.ts`). O plano A foi descartado porque o `vite-prerender-plugin` usa um único template HTML para todas as rotas e não atende dois entries com meta própria (ADR-004/005).
- **Desvios do plano:**
  - TypeScript 6.0 (não 7.0) e ESLint 10 com `eslint-plugin-jsx-a11y-x` no lugar do `eslint-plugin-jsx-a11y` (compatibilidade; ADR-002).
  - `compatibility_date` `2026-10-12`, não a data do dia: precisa ser ≤ versão do workerd do plugin (ADR-002).
  - `build.rolldownOptions` (Vite 8) dentro de `environments.client` (ADR-002).
  - Scroll até as seções sem `offset` manual: o Lenis já respeita `scroll-margin-top` (o offset somava duas vezes a altura do header; achado no teste).
  - Animação do menu mobile em CSS (`@keyframes` no `@theme`), sem `tw-animate-css`.
  - Extras pequenos: `PageShell`, `lib/mount.tsx`, `data/hero.ts` (h1 real na home) e `symbolPaths.ts`.
- **Verificação:**
  - `npm run preview` (workerd): `/` 200, `/privacidade` 200 (`/privacidade.html` → 307), `/api/health` 200 `{"ok":true}`, `/api/x` 404 JSON, `POST /api/health` 404 JSON, `/nao-existe` 404 com o `404.html`, favicons e manifest 200.
  - `npm run dev`: home e privacidade renderizam; `/api/health` responde pelo workerd.
  - Chromium headless (Playwright, fora do repo): sem erros/avisos no console nem requisições com falha; `html.lenis` com movimento e sem Lenis com reduced motion; clique em "Preços" rola suavemente e a seção para logo abaixo do header (72px); menu mobile abre pelo teclado, mantém o foco preso, fecha com Esc e devolve o foco ao botão; link do menu fecha e rola até a seção; na privacidade, o link "Serviços" leva para `/#servicos`; sem JS, o h1 e o footer aparecem.
- **Pendências para o próximo sprint:**
  - Criar o `.env` local com `PUBLIC_WHATSAPP_NUMBER` (hoje o build avisa e os links abrem o seletor de contatos do WhatsApp).
  - Bundle JS inicial: ~434 KB (146 KB gzip), dominado por React DOM + GSAP/ScrollTrigger + Radix. Medir no Lighthouse do Sprint 5 e, se preciso, carregar GSAP/Lenis de forma adiada.
  - O CTA "Ver portfólio" do hero ainda é um link nativo (`/#portfolio`) sem `useSectionLinkHandler`: o hero de verdade entra no Sprint 2.
  - `.js-motion` ainda não esconde nada (os estados iniciais entram no Sprint 3).
  - Deploy: commits + push e conexão do Workers Builds pelo titular (passo 9), com `PUBLIC_WHATSAPP_NUMBER` e `NODE_VERSION=24` como variáveis de build.
- **Build / lint:**
  - `npm run build`: OK. Worker `dist/rosso_site/index.js` 0,82 KB; client: CSS 23,1 KB (5,5 KB gzip), JS 434 KB (146 KB gzip), fontes woff2 Inter 48 KB + Outfit 400/500 14 KB cada; `prerender: index.html`, `prerender: privacidade.html`.
  - `npm run lint`: ESLint sem erros/avisos, `tsc -b` OK, Prettier OK.
- **URL de deploy:** pendente (depende do push e da conexão no painel pelo titular).
