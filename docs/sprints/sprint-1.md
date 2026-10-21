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
- [ ] Criar o projeto Vite (template `react-ts`) na pasta atual sem apagar `CLAUDE.md`, `docs/` e os SVGs. Gerar num diretório temporário e mover, se for preciso.
- [ ] Confirmar as versões no npm e atualizar a tabela do `CLAUDE.md` + ADR-002.
- [ ] `tsconfig.json` com references → `tsconfig.app.json` (src, `strict`, alias `@/`), `tsconfig.node.json` (configs), `tsconfig.worker.json` (worker).
- [ ] `.gitignore`: `node_modules`, `dist`, `.env`, `.env.*` (exceto `.env.example`), `.dev.vars`, `.wrangler/`, `PROMPT-CLAUDE-CODE-site-rosso.md`, `coverage`.
- [ ] `.nvmrc` com `24`.
- [ ] `.env.example` exatamente como em `docs/brief.md` §8.

### 2. Tooling
- [ ] ESLint flat config (typescript-eslint, react-hooks, react-refresh, jsx-a11y).
- [ ] Prettier + `prettier-plugin-tailwindcss` + `.prettierignore`.
- [ ] Scripts no `package.json`: `dev`, `build`, `preview`, `lint`, `format`, `test` (placeholder até o Sprint 4), `cf-typegen`, `deploy`.

### 3. Cloudflare Worker
- [ ] `@cloudflare/vite-plugin` + `wrangler` (dev dependency).
- [ ] `wrangler.jsonc`: `name: "rosso-site"`, `main: "worker/index.ts"`, `compatibility_date` atual, `assets: { not_found_handling: "404-page", run_worker_first: ["/api/*"] }`, `vars` com `CONTACT_TO_EMAIL`/`CONTACT_FROM_EMAIL`, `observability.enabled: true`.
- [ ] `worker/index.ts` com `GET /api/health` → `{ ok: true }` e 404 JSON para outras rotas `/api/*`.
- [ ] `npm run cf-typegen` → `worker-configuration.d.ts`.

### 4. Spike de pré-render (timebox, ADR-004)
- [ ] **Plano A:** `vite-prerender-plugin` + cloudflare plugin + entries `index.html` e `privacidade.html`. `src/prerender.tsx` com `renderToString`; `main.tsx` com `hydrateRoot`.
- [ ] Não funcionou rápido → **Plano B:** `scripts/prerender.ts` pós-build (`vite build --ssr` + injeção no HTML de `dist/client`).
- [ ] Plano B também complicou → **Plano C:** sem pré-render (`createRoot`), seguir o sprint.
- [ ] Registrar o resultado no ADR-004 (plano adotado e motivo).
- [ ] `privacidade.html` + `src/privacy/main.tsx` + `PrivacyPage.tsx` com conteúdo provisório ("Em breve"); o texto real vem no Sprint 4.

### 5. Estilos, fontes e marca
- [ ] `src/styles/global.css`: `@import "tailwindcss"`, `@theme` com os tokens de `docs/brief.md` §3 (incluindo `brand-light` `#E05561`), fontes (`--font-display`, `--font-sans`), base (fundo, cor de texto, `::selection`, `:focus-visible` com `brand-light`), `scroll-behavior` só sem Lenis.
- [ ] Fontes: `@fontsource/outfit` (400, 500, subset latin) e `@fontsource-variable/inter` (latin). Preload das fontes críticas no `<head>` (validar como o Vite resolve a URL; documentar a solução).
- [ ] Mover os SVGs para `src/assets/brand/`.
- [ ] `RossoSymbol.tsx`: paths do `rosso-symbol-outline.svg` inline, `stroke="currentColor"`, `fill="none"`, props `className`, `title` (ou `aria-hidden` quando decorativo); `ref` encaminhado para os paths (necessário no Sprint 3).
- [ ] `Logo.tsx`: símbolo + "rosso software" (Outfit 400, minúsculo), link para `/`, com `aria-label`.

### 6. Layout
- [ ] `src/data/site.ts`: nome, URL, e-mail, frase do footer, redes (`instagram`, `linkedin`, `github` opcionais, vazias por enquanto), itens de navegação (`{ label, href }`).
- [ ] `src/lib/whatsapp.ts`: `buildWhatsAppUrl(message?)` usando `PUBLIC_WHATSAPP_NUMBER` (`src/lib/env.ts` com validação/tipagem).
- [ ] `src/lib/cn.ts` (clsx + tailwind-merge), shadcn init (`components.json`) e `dialog`.
- [ ] `ui/Container`, `ui/Button` (variantes `primary`/`outline`, como `<a>` ou `<button>`), `layout/SkipLink`.
- [ ] `layout/Header`: logo, navegação (Serviços · Portfólio · Preços · Contato), botão "Começar projeto" (WhatsApp). O estado "rolado" (fundo + blur) usa `useScrolled`; a animação vem no Sprint 3.
- [ ] `layout/MobileMenu`: Radix Dialog (foco preso, Esc, retorno do foco), botão hambúrguer com `aria-label`/`aria-expanded`.
- [ ] `layout/Footer`: logo, frase, e-mail, redes (só as que têm URL), link `/privacidade`, "© 2026 Rosso Software". Sem CNPJ.
- [ ] `App.tsx`: Header + `<main id="conteudo">` com seções-esqueleto (âncoras `#servicos`, `#portfolio`, `#precos`, `#contato`) + Footer.

### 7. Animação (setup)
- [ ] `src/lib/animation/gsap.ts`: `gsap.registerPlugin(ScrollTrigger, useGSAP)` uma única vez; reexporta `gsap`, `ScrollTrigger`, `useGSAP`.
- [ ] `src/lib/animation/presets.ts`: durações (0,6–1s), eases e o reveal padrão.
- [ ] `hooks/usePrefersReducedMotion` (SSR-safe).
- [ ] `providers/SmoothScrollProvider.tsx`: cria o Lenis só sem reduced motion; sincroniza com o ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add`, `lagSmoothing(0)`); destrói no cleanup; contexto com `scrollTo(target)` com offset da altura do header.
- [ ] `hooks/useSmoothScroll`: usado pelos links do header/menu (fallback para `scrollIntoView` com reduced motion).
- [ ] Script inline no `<head>` dos HTMLs: adiciona `.js-motion` ao `<html>` quando `matchMedia('(prefers-reduced-motion: no-preference)')`.

### 8. HTML base e favicons provisórios
- [ ] `index.html`: `lang="pt-BR"`, charset, viewport, `theme-color` `#000000`, title/description provisórios em pt-BR, canonical `https://rossosoftware.com/`, links de favicon e manifest. OG/Twitter/JSON-LD completos ficam para o Sprint 5.
- [ ] `public/favicon.svg`: derivado do `rosso-symbol-solid.svg` (fill `#9B111E` sobre retângulo `#000`).
- [ ] Placeholders com os nomes finais: `favicon-32.png`, `apple-touch-icon.png`, `icon-512.png` (gerados uma vez a partir do `favicon.svg` com uma ferramenta local, ex. ImageMagick ou sharp one-off, **sem script no repo**) e `site.webmanifest`.
- [ ] `public/404.html` provisório (estilo mínimo + link para `/`).

### 9. Deploy inicial
- [ ] `npm run build` e `npm run preview`: checar a home, `/privacidade`, `/api/health` e uma rota inexistente (404).
- [ ] O titular faz os commits do sprint (abaixo) e o `git push -u origin main`.
- [ ] O titular conecta o repo no painel: **Workers & Pages → Create → Import a repository → rosso-software/site**. Build command `npm run build`, deploy command `npx wrangler deploy`, variável de build `PUBLIC_WHATSAPP_NUMBER=55XXXXXXXXXXX` (placeholder). Opcional: definir `NODE_VERSION=24`.
- [ ] Confirmar a URL `https://rosso-site.<conta>.workers.dev` no ar.

### 10. Fechamento
- [ ] `npm run build` + `npm run lint` sem erros.
- [ ] Preencher o Registro de execução; atualizar o ADR-002 (diferenças de API) e o ADR-004 (resultado do spike).
- [ ] Verificação de segredos (ver `CLAUDE.md` → Segurança).

## Arquivos
**Criar:** `package.json`, `package-lock.json`, `index.html`, `privacidade.html`, `vite.config.ts`, `wrangler.jsonc`, `worker-configuration.d.ts`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `components.json`, `.gitignore`, `.nvmrc`, `.env.example`, `worker/index.ts`, `src/main.tsx`, `src/prerender.tsx` (se plano A/B), `src/App.tsx`, `src/vite-env.d.ts`, `src/privacy/*`, `src/styles/global.css`, `src/components/{brand,layout,ui}/*`, `src/data/site.ts`, `src/lib/{cn,env,whatsapp}.ts`, `src/lib/animation/*`, `src/hooks/*`, `src/providers/SmoothScrollProvider.tsx`, `public/*`.
**Mover:** `rosso-symbol-*.svg` → `src/assets/brand/`.
**Atualizar:** `CLAUDE.md` (versões, comandos), `docs/decisions.md` (ADR-002, ADR-004), este arquivo.

## Critérios de aceite
- [ ] `npm run dev` abre a home com header, footer e logo nas fontes e cores corretas; `/api/health` responde pelo Worker em dev.
- [ ] `npm run build` e `npm run lint` passam sem erros nem warnings relevantes.
- [ ] Com o plano A ou B, o `view-source` de `/` mostra o header/footer já no HTML, e não há erro de hidratação no console.
- [ ] Menu mobile: abre/fecha pelo teclado, Esc fecha, o foco volta ao botão.
- [ ] Links do header rolam suavemente até as âncoras (Lenis); com reduced motion emulado, sem Lenis e rolagem nativa.
- [ ] Favicon SVG aparece na aba; nenhum 404 de favicon/manifest.
- [ ] Nenhum segredo nos arquivos versionados; `.env`, `.dev.vars` e o briefing original ignorados.
- [ ] Site no ar no `*.workers.dev`, publicado automaticamente pelo push na `main`.

## Commits previstos
Direto na `main` (ADR-015). Os arquivos exatos são revisados contra o `git status` no fim do sprint; esta é a previsão.

```bash
git add CLAUDE.md docs/
git commit -m "docs: adiciona documentação do projeto"

git add .gitignore .nvmrc package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json src/main.tsx src/App.tsx src/vite-env.d.ts
git commit -m "chore: configura projeto vite com react e typescript"

git add eslint.config.js .prettierrc .prettierignore
git commit -m "chore: configura lint e formatação"

git add wrangler.jsonc worker-configuration.d.ts tsconfig.worker.json .env.example worker/
git commit -m "chore: configura worker da cloudflare"

git add privacidade.html src/prerender.tsx src/privacy/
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

git add docs/sprints/sprint-1.md docs/decisions.md CLAUDE.md
git commit -m "docs: registra execução do sprint 1"

git push -u origin main
```

## Registro de execução
> Preenchido ao fim do sprint.

- **Data:**
- **Feito:**
- **Pré-render:** plano adotado (A/B/C) e motivo
- **Desvios do plano:**
- **Pendências para o próximo sprint:**
- **Build / lint:**
- **URL de deploy:**
