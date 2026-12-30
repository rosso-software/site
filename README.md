# Rosso Software · site institucional

> **In English:** the production website of **Rosso Software**, a web development company, designed and built by [Renzo Soares Silva](https://www.linkedin.com/in/renzoo-dev), fullstack developer.
> It is a React 19 + TypeScript (strict) app built with Vite, prerendered to static HTML by a custom script and hydrated on the client.
> A Cloudflare Worker handles the contact form, with Turnstile, rate limiting, Zod validation and email through Resend.
> Scroll animations use GSAP and Lenis and respect `prefers-reduced-motion`.
> It is tested with Vitest, Playwright and axe-core, and ships a strict Content Security Policy.
> The docs, in Portuguese, record each architectural decision as an ADR. Live at [rossosoftware.com](https://rossosoftware.com).

Site da **Rosso Software**, empresa de desenvolvimento web: portfólio, serviços com preços transparentes e contato por WhatsApp ou formulário. O próprio site é a peça principal do portfólio, com intro de marca e animações de scroll feitas com GSAP e Lenis.

- **Produção:** [https://rossosoftware.com](https://rossosoftware.com) (no ar desde 2026-11-12; runbook do domínio em [`docs/launch-domain.md`](docs/launch-domain.md)).
- **Ambiente técnico:** `https://rosso-site.rosso-software.workers.dev` e as previews por branch, fora do Google (`noindex`).

![Hero do site no desktop: título "Do primeiro clique ao pedido fechado: sites e sistemas feitos para vender." sobre a grade com traços em carmim](docs/sprints/sprint-5/screens/depois/1440-01-hero-viewport.webp)

## Destaques

- **Pré-renderizado sem framework de SSR:** Vite gera os HTMLs e um script pós-build renderiza cada página com `renderToString`; o cliente só hidrata. O h1 (elemento de LCP) aparece no primeiro paint.
- **Animação sem custo de acessibilidade:** um "gate" de movimento esconde os estados iniciais só por CSS e só com JS e movimento permitido; `prefers-reduced-motion` desliga Lenis, intro, pin e reveals. Só `transform` e `opacity` são animados.
- **Segurança de site estático levada a sério:** CSP sem `'unsafe-inline'` em scripts (hashes calculados no build), formulário com Turnstile validado no servidor, honeypot, limite por IP, checagem de `Origin`, logs sem dados pessoais e verificação de segredos no fim de todo build.
- **Testado de ponta a ponta:** Vitest (schema, Worker, e-mail, SEO, fontes) e Playwright + axe-core (WCAG 2.2 AA, teclado, alvos de toque, movimento reduzido e CSP sem violações).
- **Performance:** Lighthouse mobile ≥ 90 nas quatro categorias; fontes recortadas ao que o design usa (ADR-018), imagens AVIF/WebP responsivas e cache imutável para os assets com hash.

## Stack

| Camada           | Escolha                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| Build e UI       | Vite 8.3 · React 19.3 · TypeScript 6.0 (`strict`)                                                  |
| Estilo           | Tailwind CSS 4.3 (tokens em `@theme`) · componentes shadcn sobre Radix (Dialog, Accordion)         |
| Animação         | GSAP 3.15 + ScrollTrigger via `@gsap/react` · Lenis 1.3                                            |
| Formulário       | Zod 4.6 (cliente e servidor) · Resend 6 · Cloudflare Turnstile                                     |
| Backend e deploy | Cloudflare Workers (static assets + Worker em `/api/*`) via `@cloudflare/vite-plugin` e Wrangler 4 |
| Imagens e fontes | vite-imagetools 12 (AVIF/WebP) · Inter 4.1 recortado com `subset-font` · Outfit (Fontsource)       |
| Qualidade        | Vitest 5 · Playwright 1.64 + axe-core 4.14 · ESLint 10 + typescript-eslint · Prettier              |

Versões exatas e regras de trabalho em [`CLAUDE.md`](CLAUDE.md).

## Arquitetura

```
Navegador ──► Cloudflare (CDN) ──► static assets (dist/client: HTML pré-renderizado, JS, CSS, imagens, _headers)
                     │
                     └─ /api/* ──► Worker (worker/) ──► Turnstile siteverify
                                                    └─► Resend ──► contato@rossosoftware.com
```

- **Duas páginas, dois entries do Vite** (`index.html` e `privacidade.html`), sem router (ADR-005).
- **Pré-render próprio** (`scripts/prerender.ts`, ADR-004): também gera o `<head>` de SEO, o JSON-LD, o `sitemap.xml` e o `robots.txt` a partir de `src/data/seo.ts`, com toda URL absoluta saindo de `site.url` (ADR-022).
- **Cabeçalhos** (`scripts/security-headers.ts`, ADR-019): CSP com hashes dos scripts inline, HSTS, `nosniff`, Referrer-Policy, Permissions-Policy, `noindex` fora do domínio oficial e cache imutável em `/assets/*`.
- **Worker** (`worker/`): só `/api/*` passa por ele; o resto sai direto da CDN.
- **Conteúdo fora dos componentes:** textos, projetos, preços e FAQ em `src/data/*.ts`, tipados.

Decisões completas (contexto, alternativas e consequências) em [`docs/decisions.md`](docs/decisions.md).

## Estrutura

```
├─ index.html  privacidade.html      # entries do Vite (o <head> de SEO é gerado no build)
├─ worker/                           # API: /api/health, /api/contact, cabeçalhos, logs
├─ scripts/                          # pós-build (prerender, security-headers, check-secrets) e subset de fontes
├─ public/                           # favicons, imagem OG, logo do JSON-LD, manifest, 404
├─ src/
│  ├─ components/<seção>/            # hero, services, portfolio, process, pricing, faq, contact, intro, layout, ui
│  ├─ data/                          # conteúdo editável e metadados de SEO
│  ├─ lib/                           # animação, contato, SEO, utilitários
│  ├─ assets/                        # marca, artes do portfólio, fontes recortadas
│  └─ styles/global.css              # Tailwind + tokens
├─ tests/                            # Vitest
├─ e2e/                              # Playwright + axe (roda contra o build)
└─ docs/                             # briefing, decisões, sprints, lançamento do domínio
```

## Como rodar

Requisitos: **Node 24** (`.nvmrc`) e **npm 11** (`packageManager` no `package.json`).

```bash
npm ci
cp .env.example .env              # variáveis públicas, com a site key de TESTE do Turnstile
cp .dev.vars.example .dev.vars    # secrets locais: secret de TESTE do Turnstile e chave do Resend inválida
npm run dev
```

Os exemplos já vêm com as chaves de teste do Turnstile (sempre passam e funcionam em localhost) e com uma chave do Resend **inválida de propósito**: o formulário funciona de ponta a ponta, mas nenhum e-mail sai. Para testar o envio real, troque a chave no seu `.dev.vars` sabendo que o dev e o preview passam a mandar e-mails de verdade.

| Comando                 | O que faz                                                                                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`           | Vite + Worker no workerd (via `@cloudflare/vite-plugin`)                                                                                             |
| `npm run build`         | typecheck, build (client + Worker), pré-render, `_headers` e `check:secrets`                                                                         |
| `npm run preview`       | serve o build no workerd, com os cabeçalhos reais                                                                                                    |
| `npm test`              | testes unitários (Vitest)                                                                                                                            |
| `npm run test:e2e`      | acessibilidade, teclado, SEO e CSP (Playwright + axe) contra o build; rode `npm run build` antes. Na primeira vez: `npx playwright install chromium` |
| `npm run lint`          | ESLint + `tsc` + Prettier                                                                                                                            |
| `npm run fonts`         | regenera as fontes recortadas em `src/assets/fonts/`                                                                                                 |
| `npm run check:secrets` | procura segredos em `dist/` (também roda no fim do build)                                                                                            |

## Variáveis de ambiente

| Variável                                                    | Tipo                       | Local                         | Produção e previews                                                                                                 |
| ----------------------------------------------------------- | -------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_TURNSTILE_SITE_KEY`                                 | pública, lida **no build** | `.env` (chave de teste)       | variável de build do Workers Builds (Settings → Build → Variables and secrets)                                      |
| `PUBLIC_WHATSAPP_NUMBER`                                    | pública, lida **no build** | `.env`                        | variável de build do Workers Builds                                                                                 |
| `RESEND_API_KEY`                                            | **secret** do Worker       | `.dev.vars`                   | `npx wrangler secret put RESEND_API_KEY` e `npx wrangler preview base-config secret put RESEND_API_KEY`             |
| `TURNSTILE_SECRET_KEY`                                      | **secret** do Worker       | `.dev.vars` (secret de teste) | `npx wrangler secret put TURNSTILE_SECRET_KEY` e `npx wrangler preview base-config secret put TURNSTILE_SECRET_KEY` |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `ALLOWED_ORIGINS` | públicas, de runtime       | `vars` no `wrangler.jsonc`    | `vars` e `previews.vars` no `wrangler.jsonc`                                                                        |

- As `PUBLIC_*` são embutidas no JavaScript no build: cadastradas só como variável de runtime, não chegam ao site. Sem a site key, o build avisa em destaque e o formulário fica desativado.
- Secrets nunca vão para o repositório nem para o build. As Worker Previews não herdam os secrets de produção (por isso o segundo comando).

## Deploy

Cloudflare **Workers Builds** conectado a este repositório:

- push na `main` → deploy em produção;
- push em qualquer outra branch → **preview** com URL própria (`<preview>-rosso-site.rosso-software.workers.dev`), com `noindex`.

| Configuração    | Valor                                     |
| --------------- | ----------------------------------------- |
| Build command   | `npm run build`                           |
| Deploy command  | `npx wrangler deploy`                     |
| Preview command | `npx wrangler preview`                    |
| Node / npm      | `.nvmrc` (24) / `packageManager` (npm 11) |

Os testes e2e **não** rodam no Workers Builds: são locais, antes de abrir o PR. Passo a passo da conexão em [`docs/sprints/sprint-4.md`](docs/sprints/sprint-4.md#deploy-inicial-workers-builds-pendente-desde-o-sprint-1); domínio em [`docs/launch-domain.md`](docs/launch-domain.md).

## Fluxo de trabalho

- Trabalho organizado em **sprints**, cada uma com plano, checklist e Registro de execução em [`docs/sprints/`](docs/sprints).
- Uma branch por sprint ou fase (`sprint-N/<tema>`) e um Pull Request para a `main`, mergeado com **"Rebase and merge"** (histórico linear); a branch é apagada depois (ADR-015).
- Commits curtos, tipo em inglês e descrição em português: `feat: adiciona seção de preços`.
- Dependências atualizadas pelo **Dependabot** toda semana; versão com menos de ~7 dias só entra pelo PR dele.

## Editar conteúdo

- **Textos, preços, FAQ, links:** `src/data/*.ts`. Nenhum componente precisa mudar.
- **SEO (títulos, descrições, imagem de compartilhamento, perfis do `sameAs`):** `src/data/seo.ts`. URL do site: `src/data/site.ts`.
- **Imagem de compartilhamento e logo do JSON-LD:** `public/og-image.png` (1200×630) e `public/logo-light.png` (512×512, para fundo branco). O build falha se o tamanho estiver errado.

### Artes do portfólio

Cada projeto de `src/data/projects.ts` tem uma imagem em `src/assets/projects/<slug>.png`. O build gera AVIF e WebP em 480, 800, 1200, 1600 e 2000 px de largura (`imagetools.config.ts`), e o navegador escolhe a menor que serve: no celular, no máximo a de 1200.

| Item                     | Recomendação                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Dimensões                | **2000 × 1250 px** (16:10). Menor que isso, a versão de 2000 sai ampliada.                                                 |
| Formato do arquivo-fonte | PNG, ou JPEG/WebP de alta qualidade, em sRGB                                                                               |
| Peso do arquivo-fonte    | até **2 MB** (o que vai para o site é o AVIF/WebP gerado no build)                                                         |
| Margem de segurança      | **5% em cada borda, obrigatória em cima e embaixo**: no desktop o card fixado mostra a imagem em 16:9 e corta essas faixas |
| Texto dentro da arte     | evitar texto pequeno: no celular a arte aparece com ~350 px de largura                                                     |
| Nome do arquivo          | o `slug` do projeto (ex.: `mp-kicks.png`)                                                                                  |

**Tamanho dos textos de cada projeto:** nome até ~25 caracteres, categoria até ~30 (vai numa pílula) e descrição de uma frase, até ~90 caracteres (no desktop o card fixado mostra uma linha; o texto completo continua na página para leitores de tela). Para conferir um caso extremo: `npm run dev` e abra `/dev/worst-case.html` (página só de desenvolvimento, fora do build).

### Fontes

O Inter servido pelo site é recortado por `scripts/subset-fonts.ts` (`npm run fonts`): caracteres latinos (inclusive Latin Extended-A), pesos 400–500 e o itálico só no tamanho de título. **Outro peso, itálico em texto corrido ou uma feature OpenType nova exigem rodar o script de novo**, senão o navegador sintetiza o estilo (ADR-018).

## Segurança

Resumo do modelo de ameaças (ADR-019 em [`docs/decisions.md`](docs/decisions.md)):

- **Formulário:** checagem de `Origin`, limite de envios por IP, Turnstile validado no servidor, honeypot, validação com Zod no cliente e no Worker, escape de HTML no corpo do e-mail e assunto sem quebras de linha.
- **Cabeçalhos em todas as respostas:** CSP sem `'unsafe-inline'` em scripts, HSTS, `nosniff`, Referrer-Policy e Permissions-Policy; `noindex` fora de `rossosoftware.com`.
- **Logs:** sem dados pessoais (só rota, status, motivo e código técnico). Os invocation logs automáticos da plataforma ficam desligados, porque gravariam IP e cabeçalhos de cada requisição.
- **Segredos:** só como secrets do Worker; o `check:secrets` falha o build se algum aparecer em `dist/`.
- **Dependências:** Dependabot semanal e `npm audit` registrado a cada sprint.

Encontrou um problema de segurança? Escreva para `contato@rossosoftware.com` em vez de abrir uma issue pública.

## Como a IA foi usada

Usei o Claude Code como par de programação no planejamento e na implementação. Revisei, aprovei e commitei cada mudança, e as decisões estão documentadas em ADRs ([`docs/decisions.md`](docs/decisions.md)).

**How AI was used:** I used Claude Code as a pair programmer for planning and implementation. I reviewed, approved and committed every change, and the decisions are documented in ADRs ([`docs/decisions.md`](docs/decisions.md)).

## Autor

**Renzo Soares Silva**, Desenvolvedor Fullstack

- LinkedIn: [linkedin.com/in/renzoo-dev](https://www.linkedin.com/in/renzoo-dev)
- GitHub: [github.com/renzoo-silva](https://github.com/renzoo-silva)
- Site: [rossosoftware.com](https://rossosoftware.com)

## Licença

© Renzo Soares Silva. All rights reserved. This code is published for portfolio purposes only.

A marca Rosso Software, o logo, os textos e as artes do site são de uso exclusivo e não podem ser reutilizados (ADR-006).

## Créditos

- [React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [Zod](https://zod.dev), [Lenis](https://lenis.darkroom.engineering) e [Radix UI](https://www.radix-ui.com): licença MIT.
- [shadcn/ui](https://ui.shadcn.com) (MIT): base dos componentes `dialog` e `accordion`, adaptados aos tokens do projeto.
- [GSAP](https://gsap.com): licença padrão "no charge" da GreenSock/Webflow, que permite uso comercial.
- Fontes [Inter](https://rsms.me/inter/) (arquivos do pacote `inter-ui`) e [Outfit](https://fonts.google.com/specimen/Outfit) (via [Fontsource](https://fontsource.org)): SIL Open Font License 1.1. O texto da licença do Inter, cujos arquivos recortados estão neste repositório, fica em [`src/assets/fonts/OFL.txt`](src/assets/fonts/OFL.txt).
- Só em desenvolvimento: [Playwright](https://playwright.dev) (Apache-2.0), [axe-core](https://github.com/dequelabs/axe-core) (MPL-2.0), [subset-font](https://github.com/papandreou/subset-font) e fontverter (BSD-3-Clause) e [harfbuzzjs](https://github.com/harfbuzz/harfbuzzjs) (MIT).
