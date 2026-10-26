# Registro de decisões (ADRs)

Formato curto: **Contexto → Decisão → Alternativas → Consequências**. Status: *Aceita*, *A validar* (depende de teste) ou *Substituída*. Nova decisão = novo ADR no fim do arquivo. Se uma decisão mudar, marque a antiga como *Substituída por ADR-NNN* em vez de apagá-la.

| # | Decisão | Status |
|---|---|---|
| 001 | Stack: React + Vite + TypeScript | Aceita |
| 002 | Política de versões: estável mais recente | Aceita |
| 003 | Backend: Worker no mesmo projeto via @cloudflare/vite-plugin | Aceita |
| 004 | Pré-renderização no build (plano B: script próprio) | Aceita |
| 005 | `/privacidade` como segundo entry HTML | Aceita |
| 006 | Repositório público, sem LICENSE | Aceita |
| 007 | Hospedagem: Cloudflare Workers | Aceita |
| 008 | Formulário: Resend + Turnstile + honeypot | Aceita |
| 009 | Animações: GSAP/useGSAP + Lenis, marquee em CSS | Aceita (marquee removido, ADR-016) |
| 010 | Componentes: shadcn/Radix e 21st.dev caso a caso | Aceita |
| 011 | Contraste: carmim claro para texto pequeno | Aceita |
| 012 | Favicons e OG exportados do Figma | Aceita |
| 013 | Imagens com vite-imagetools | Aceita |
| 014 | Variáveis de ambiente com prefixo `PUBLIC_` | Aceita |
| 015 | Fluxo Git: commits pelo usuário, sprints em branch + PR | Aceita |
| 016 | Seção Stack removida | Aceita |
| 017 | three.js fora do site por enquanto | Aceita |

---

## ADR-001 — Stack: React + Vite + TypeScript
**Data:** 2026-10-20 · **Status:** Aceita

**Contexto.** O primeiro plano usava Astro com ilhas React. O titular já usa React + Vite + TypeScript em outros projetos (FinControl) e quer consolidar **uma única stack** para estudo e carreira. O site é uma página única + uma página de privacidade, sem área logada nem dados dinâmicos (fora o formulário).

**Decisão.** Vite + React + TypeScript strict, com Tailwind v4, pré-renderização no build (ADR-004) e um Worker da Cloudflare para o backend do formulário (ADR-003).

**Alternativas.**
- **Astro:** tecnicamente ótimo para sites de conteúdo (HTML estático, arquitetura de ilhas), mas adiciona um framework novo à curva de estudo. Para uma página única, o ganho de SEO/performance sobre React + Vite bem otimizado é pequeno.
- **Next.js:** React com SSR/SSG e muito pedido no mercado. É o próximo passo natural de estudo, mas adiciona conceitos (App Router, server components), e o deploy fora da Vercel tem mais atrito. Fica para um projeto futuro.
- **HTML/CSS/JS puro:** máximo desempenho e ótimo para fundamentos, mas impede usar os componentes React do 21st.dev e dificulta reaproveitar componentes nas landing pages dos clientes.

**Consequências.** O SEO e a performance que o Astro daria "de graça" precisam ser garantidos à mão: meta tags estáticas, pré-render, code splitting, imagens otimizadas e preload de fontes. Todo o app é React, então o bundle base inclui React (~60 KB gz). A meta de 90+ no Lighthouse mobile exige atenção ao JS do hero.

## ADR-002 — Política de versões: estável mais recente
**Data:** 2026-10-20 · **Status:** Aceita

**Contexto.** O briefing original citava versões específicas (ex.: Astro 5). Na data do planejamento, várias já tinham versões major mais novas.

**Decisão.** Sempre que um documento citar uma versão, usar a **estável mais recente compatível entre si**. As versões ficam na tabela do `CLAUDE.md`, e as diferenças de API em relação ao briefing são registradas abaixo.

**Versões-alvo (npm, 2026-10-20):** vite 8.3 · react 19.3 · @vitejs/plugin-react 6.1 · tailwindcss 4.3 · @cloudflare/vite-plugin 1.64 · wrangler 4.151 · gsap 3.15 · @gsap/react 2.1 · lenis 1.3 · zod 4.6 · resend 6.x · vite-prerender-plugin 0.5 · vite-imagetools 12 · vitest 5 · simple-icons 16 (não instalado: a seção Stack foi removida, ADR-016).

**Diferenças de API conhecidas (confirmar na instalação):**
- **Tailwind v4:** configuração em CSS (`@import "tailwindcss"` + `@theme`), sem `tailwind.config.js`. Integração pelo `@tailwindcss/vite`.
- **Lenis:** o pacote agora se chama `lenis` (o antigo era `@studio-freight/lenis`).
- **GSAP:** desde a 3.13, todos os plugins são gratuitos, inclusive o `DrawSVGPlugin`. Mesmo assim, o desenho do símbolo usa `getTotalLength()` + `stroke-dasharray/dashoffset` manualmente, como pede o briefing (mostra o entendimento da técnica e evita um plugin a mais). O `DrawSVGPlugin` fica como alternativa.
- **Vite 8:** bundler baseado em Rolldown. A opção é `build.rollupOptions` (conferir se mudou de nome).
- **Zod 4:** validadores de formato no topo (`z.email()`), e as mensagens customizadas usam `error` em vez de `message`. Conferir.
- **Resend 6:** o campo é `replyTo` (camelCase) no SDK.
- **@cloudflare/vite-plugin:** o diretório de assets é definido pelo plugin (não declarar `assets.directory` no `wrangler.jsonc`), e o `vite build` gera um `wrangler.json` de saída usado pelo `wrangler deploy`.

**Versões instaladas no Sprint 1 (2026-10-21) e desvios da regra:**
- **TypeScript 6.0.3**, não 7.0.2 (`latest`): o `typescript-eslint` 8.72 declara `typescript <6.1.0`. Reavaliar quando o typescript-eslint suportar o 7.
- **ESLint 10.13 + `eslint-plugin-jsx-a11y-x` 0.2** (fork mantido pelo es-tooling, mesmas regras): o `eslint-plugin-jsx-a11y` original não é publicado desde 2024 e só declara peer até o ESLint 9, que já está fora de suporte. Alternativa descartada: ESLint 9 (deprecated) ou `--legacy-peer-deps`.
- **`vite-prerender-plugin` não instalado** (ver ADR-004).
- **`compatibility_date` do Worker = `2026-10-12`**: o `@cloudflare/vite-plugin` 1.64.0 traz o workerd `2026-10-12`, e uma data mais nova que o runtime faz o `vite dev`/`preview` falhar (`The Workers runtime failed to start`). Regra: a data nunca pode passar a versão do workerd que o plugin usa (`npm ls workerd`).
- **npm 11 `allowScripts`:** o `package.json` libera os scripts de instalação só de `esbuild` e `workerd` (download/validação do binário).

**Diferenças de API encontradas:**
- **Vite 8:** `build.rollupOptions` virou `build.rolldownOptions` (o antigo é alias *deprecated*). Com o Cloudflare plugin, o `input` dos HTMLs precisa ficar em `environments.client.build.rolldownOptions`: no nível de topo ele vale também para o environment do Worker e quebra o build (`UNRESOLVED_ENTRY`).
- **Vite 8:** existe `resolve.tsconfigPaths`, mas o alias `@` ficou explícito em `resolve.alias` (mais previsível com project references).
- **shadcn 4:** o CLI lê os `paths` só do `tsconfig.json` raiz. Sem eles, gerou o arquivo numa pasta literal `@/` e instalou um pacote npm chamado `cn` (removido). Por isso o `tsconfig.json` raiz repete o `paths`. O `components.json` usa `cssVariables: false` e `utils: @/lib/cn`; o `dialog` gerado foi reestilizado com os tokens do projeto.
- **shadcn 4 / Radix:** os componentes importam do pacote único `radix-ui` (`import { Dialog } from 'radix-ui'`), não de `@radix-ui/react-*`. As animações de abrir/fechar usam `@keyframes` próprios no `@theme` (sem `tw-animate-css`).
- **React 19:** `ref` é prop comum (sem `forwardRef`) e o contexto é renderizado direto (`<Context value>`).
- **Lenis 1.3:** `autoRaf: false` + `gsap.ticker` para dirigir o rAF; `lenis.on()` devolve a função de remoção do listener; o `scrollTo(elemento)` já desconta `scroll-margin-top` (por isso não há `offset` manual).
- **@cloudflare/vite-plugin:** confirmado que o `vite build` gera `dist/client` (assets) e `dist/rosso_site/wrangler.json` (Worker), usado pelo `wrangler deploy`.

## ADR-003 — Backend: Worker no mesmo projeto via @cloudflare/vite-plugin
**Data:** 2026-10-20 · **Status:** Aceita

**Contexto.** O formulário precisa de um endpoint server-side para guardar segredos (Resend, Turnstile) e validar com Zod. O front é estático.

**Decisão.** Um único projeto com `wrangler.jsonc` contendo `main: worker/index.ts` + static assets do build do Vite, integrados pelo `@cloudflare/vite-plugin`. `assets.run_worker_first: ["/api/*"]` faz só a API passar pelo Worker; o resto sai direto da CDN. `assets.not_found_handling: "404-page"`.

**Alternativas.**
- **Cloudflare Pages Functions:** a Cloudflare direciona projetos novos para Workers com static assets.
- **Worker separado em outro repositório:** duas pipelines, CORS e duplicação do schema, sem ganho.
- **Formspree / Web3Forms:** mais rápido, mas cria dependência de terceiro e não mostra backend no portfólio.

**Consequências.** O `vite dev` roda o Worker no **workerd** (mesmo runtime de produção), com HMR do front. O schema Zod é importado pelo front e pelo Worker. Tipos do `Env` via `wrangler types`.

## ADR-004 — Pré-renderização no build
**Data:** 2026-10-20 · **Status:** Aceita (spike concluído em 2026-10-21: plano B)

**Contexto.** As meta tags (title, description, OG, Twitter, JSON-LD, `lang`) ficam estáticas no HTML de qualquer jeito, então o preview em redes sociais não depende disso. O problema é o conteúdo: numa SPA, o hero só aparece depois de baixar e executar React + GSAP, o que piora o LCP no mobile. Além disso, alguns buscadores e crawlers de IA não executam JS.

**Decisão (original, plano A — não adotado, ver resultado abaixo).** Pré-renderizar `/` e `/privacidade` no build com **`vite-prerender-plugin`** (MIT, mantido pelo time do Preact, suporta Vite 8): `src/prerender.tsx` exporta `prerender()` com `renderToString`, e o cliente usa `hydrateRoot`.

**Plano de contingência (timebox, sem travar o Sprint 1):**
1. **Plano A:** `vite-prerender-plugin` + `@cloudflare/vite-plugin` + 2 entries. Se não funcionar rápido, ir para o B.
2. **Plano B:** script pós-build próprio (`scripts/prerender.ts`): `vite build --ssr src/prerender.tsx` + `renderToString` + injeção no `#root` dos HTMLs de `dist/client`.
3. **Plano C:** se o B também complicar, seguir **sem pré-render** (`createRoot`) no Sprint 1, registrar aqui e reavaliar no Sprint 5 com o Lighthouse em mãos.

**Consequências.** Nenhum acesso a `window`/`document` durante o render. Estados iniciais de animação são aplicados só no cliente (`.js-motion` no `<html>` + `useGSAP`), para não haver flash nem divergência de hidratação.

**Resultado do spike (2026-10-21): plano B.**
- **Plano A descartado** após ler o código do `vite-prerender-plugin` 0.5.14: ele usa **um único template HTML** (o primeiro `.html` do input) para todas as rotas e emite as rotas extras como `rota/index.html`. Não atende dois entries com `<title>`, meta e script próprios (ADR-005). Usá-lo exigiria juntar as duas páginas num bundle só e mover as meta tags para o JS.
- **Plano B adotado:** `scripts/prerender.ts`, executado depois do `vite build` (Node 24 roda `.ts` direto, com *type stripping*). Ele compila `src/prerender.tsx` para Node com uma config Vite mínima (sem o Cloudflare plugin), chama `renderToString` para cada página listada em `pages` e injeta o HTML no `<div id="root">` de `dist/client/index.html` e `dist/client/privacidade.html`. O cliente usa `hydrateRoot` quando o `#root` já tem conteúdo (`src/lib/mount.tsx`); no dev, `createRoot`.
- **Preload das fontes:** `src/prerender.tsx` importa as woff2 críticas (Inter latin e Outfit 400 latin) com `?url`. Como o nome do arquivo usa hash de conteúdo, a URL é a mesma que o CSS do cliente referencia. O script confere que o arquivo existe em `dist/client` (falha o build se não existir) e injeta `<link rel="preload" as="font" crossorigin>` no `<head>`.
- **Verificado:** `view-source` de `/` e `/privacidade` traz header, conteúdo e footer; sem avisos de hidratação no console (Chromium headless); sem JS, o conteúdo aparece.

## ADR-005 — `/privacidade` como segundo entry HTML
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** `privacidade.html` na raiz como segundo input do build (`build.rollupOptions.input`), com `src/privacy/main.tsx` reutilizando Header e Footer. O Workers static assets serve `/privacidade` a partir de `privacidade.html` (`html_handling` padrão `auto-trailing-slash`).

**Alternativas.** **React Router** (ou outro router): pesa no bundle e exige SPA fallback, só para duas páginas. **Roteamento manual por `location.pathname`**: mistura duas páginas no mesmo bundle e complica o pré-render.

**Consequências.** Zero dependência, cada página com o seu `<title>`/meta, ambas pré-renderizáveis. Os links do header usam sempre `/#secao`: na home, `useSectionLinkHandler` intercepta e rola suavemente; na privacidade, o navegador navega para a home. O spike (ADR-004) confirmou o segundo entry: o `vite-prerender-plugin` não suporta templates por página. O input fica em `environments.client` (ADR-002).

## ADR-006 — Repositório público, sem LICENSE
**Data:** 2026-10-20 · **Status:** Aceita

**Contexto.** O código faz parte do portfólio para vagas de dev fullstack.

**Decisão.** Repositório `rosso-software/site` **público desde o início**. **Sem arquivo LICENSE** (o padrão legal é todos os direitos reservados). O README tem uma seção "Licença": o código é público para fins de portfólio; a marca Rosso Software, o logo e os textos são de uso exclusivo.

**Consequências.** As regras de segurança do `CLAUDE.md` (seção "Segurança") são obrigatórias: `.env`/`.dev.vars` ignorados desde o primeiro commit, segredos só como secrets do Worker, `.env.example` sem valores e verificação de segredos antes de cada commit.

## ADR-007 — Hospedagem: Cloudflare Workers
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** Cloudflare Workers com static assets, deploy contínuo pelo **Workers Builds** a partir da `main`.

**Alternativas.** **Vercel:** o plano Hobby não permite uso comercial. **Netlify / outros:** o domínio e o DNS já estão na Cloudflare.

**Consequências.** O plano grátis permite uso comercial, a CDN tem pontos no Brasil e o domínio fica no mesmo painel. O DNS tem registros de e-mail sensíveis (Email Routing, Resend), que **não podem ser alterados**: só adicionar o que o Worker precisar.

## ADR-008 — Formulário: Resend + Turnstile + honeypot
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** Resend (domínio `rossosoftware.com` já verificado) com from `Site Rosso <site@rossosoftware.com>`, to `contato@rossosoftware.com` e `replyTo` = visitante. Anti-spam com Turnstile validado no servidor (`siteverify` + `CF-Connecting-IP`) e um campo honeypot (preenchido → 200 silencioso, sem envio). Respostas: 422 (Zod, erros por campo), 403 (Turnstile), 500 genérico.

**Consequências.** Chave do Resend nova e exclusiva do site, com permissão "Sending access". Em dev, chaves de teste do Turnstile.

## ADR-009 — Animações: GSAP/useGSAP + Lenis, marquee em CSS
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** GSAP + ScrollTrigger via `@gsap/react` (`useGSAP` com `scope`, cleanup automático, seguro no StrictMode) e `gsap.matchMedia` para desktop/mobile/reduced motion. Lenis num `SmoothScrollProvider`, sincronizado com o ScrollTrigger. Marquee da stack em CSS (`@keyframes` com `translateX`), sem JS. *(Sem efeito desde o ADR-016: a seção Stack foi removida.)*

**Alternativas.** **Motion (Framer Motion):** ótimo para microinterações, mas limitado em scrollytelling (pin, scrub, timelines). Pode ficar só dentro de um componente do 21st.dev que dependa dele. **ScrollSmoother (GSAP):** exige uma estrutura de wrapper mais invasiva.

**Exceção à regra "só transform/opacity":** o desenho do símbolo do hero anima `stroke-dashoffset`. É exigência do briefing, roda uma vez no carregamento e é barato (dois paths).

**Sprint 3a (2026-10-23).**
- **Duração do desenho acima de 1s:** 1,2s por letra, com o `s` começando na metade do `r` (≈ 1,8s no total). É a animação de assinatura da marca, roda uma vez no carregamento e não bloqueia nada: o h1 já está visível e os CTAs entram aos 0,3s, em paralelo. Com 1s no total, o traço ficava apressado.
- **h1 do hero sem reveal (decisão do titular):** o h1 é o elemento de LCP. Escondê-lo até o JS hidratar atrasaria o LCP para depois do download do bundle (~147 KB gzip), contra a meta de Lighthouse mobile 90+. Só subtítulo, CTAs e "Role para explorar" (`data-hero-reveal`) entram em sequência. Verificado: LCP = `h1#hero-titulo`.
- **Gate de movimento (`lib/animation/motionGate.ts`):**
  - **Estado inicial:** o script inline do `<head>` põe `.js-motion` no `<html>`, e o `global.css` esconde `[data-reveal]`, `[data-hero-reveal]` e os paths do símbolo só sob essa classe **e** `prefers-reduced-motion: no-preference`. Ativar o reduced motion depois do load mostra tudo só pelo CSS.
  - **Entradas com `fromTo`:** um `from` leria o `opacity: 0` do CSS como valor final.
- **Rede de segurança:**
  - O mesmo script remove `.js-motion` após 4s se o app não marcou `data-motion-ready` (`markMotionReady()` no `mountPage`, antes de hidratar). Se o JS falhar ou demorar demais, o conteúdo aparece sem animação.
  - Hero e `useReveal` consultam `isMotionGateActive()` antes de animar entradas: com a classe já removida, o conteúdo está visível, e animar a partir de `opacity: 0` faria piscar (some e reaparece).
- **Condições do `gsap.matchMedia`:** a intro do hero e os reveals dependem só de `MEDIA.motionOk`, porque o `matchMedia` reverte e repete uma animação quando qualquer query da condição muda (cruzar 1024px faria tudo sumir e entrar de novo). O parallax tem a sua condição (`motionOk and desktop`). `MEDIA.desktop` passou de 768px para 1024px (o `lg`, onde o hero e o portfólio mudam de layout).
- **Header:** o fundo é uma camada própria (`surface/80` + `backdrop-blur-md` + borda) que só transiciona `opacity`, em CSS, porque depende de estado (`useScrolled`) e não de scrub. **Alternativa já combinada** se o teste no Android travar: tirar o `backdrop-blur` no mobile e usar fundo sólido com opacidade (`bg-surface/95`, blur só a partir de `lg`).
- **Menu mobile em CSS, não em `useGSAP`:** o Radix Dialog espera o `animationend` para desmontar o conteúdo, então painel, itens (stagger por `animation-delay`) e o ícone ≡ ↔ X (`translate`/`rotate` das linhas, `MenuIcon`) usam `@keyframes`/transições do `@theme`, todos com `motion-reduce`. O GSAP fica com o que depende do scroll.

## ADR-010 — Componentes: shadcn/Radix e 21st.dev caso a caso
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** shadcn (código copiado para `src/components/ui/`, MIT) com Radix **Accordion** (FAQ) e **Dialog** (menu mobile), pela acessibilidade pronta (teclado, ARIA, foco). Componentes do 21st.dev só quando trazem ganho real, com a licença conferida antes. Todo componente de terceiro entra na seção "Créditos" do README, com origem, autor e licença.

**Sprint 2 (2026-10-22).**
- `accordion.tsx` escrito à mão a partir do código do shadcn (o CLI teve problemas no Sprint 1, ADR-002), com ícone inline (sem lucide). A animação de abrir/fechar do shadcn foi **retirada** porque anima `height` (regra: só `transform`/`opacity`); o conteúdo só faz `fade-in`.
- **21st.dev avaliado e não usado:** cards, timeline e accordion são simples com Tailwind + Radix, e vários componentes de lá dependem do Motion, que seria uma segunda biblioteca de animação ao lado do GSAP.

## ADR-011 — Contraste: carmim claro para texto pequeno
**Data:** 2026-10-20 · **Status:** Aceita

**Contexto.** `#9B111E` sobre `#000` tem contraste de **2,49:1** (2,24:1 sobre `#111`), abaixo do AA para texto (4,5:1) e para componentes de UI (3:1). Texto branco sobre `#9B111E` tem 8,42:1.

**Decisão.**
- `brand` `#9B111E`: símbolo, bordas, botões (texto branco por cima) e elementos grandes/decorativos.
- `brand-light` `#E05561` (mesma família de matiz, mais clara): **só texto pequeno** em carmim (números de seção, links, etiquetas, hover de texto) e anel de foco. Contraste de 5,64:1 sobre `#000` e 5,07:1 sobre `#111`.
- Bordas carmim que transmitem informação (ex.: card em destaque) vêm sempre acompanhadas de texto (etiqueta "Mais procurado"), então a cor não é o único indicador.

## ADR-012 — Favicons e OG exportados do Figma
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** Sem script gerador no repositório (satori/resvg descartados). O titular exporta do Figma: `favicon-32.png`, `apple-touch-icon.png` (180), `icon-512.png` e `og-image.png` (1200×630, fundo preto, símbolo e nome). O `favicon.svg` é derivado diretamente do `rosso-symbol-solid.svg` (carmim sobre fundo preto). Até a entrega, o `public/` tem placeholders com os nomes finais.

**Consequências.** Menos dependências e menos código para manter. A troca é só substituir os arquivos no `public/`. Pré-requisito do Sprint 5.

## ADR-013 — Imagens com vite-imagetools
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** `vite-imagetools` gera AVIF/WebP em múltiplas larguras no build (`?w=…&format=avif;webp&as=picture`). Um componente `ProjectImage` renderiza `<picture>` com `srcset`, `width`/`height`, `loading="lazy"` e `decoding="async"`.

**Alternativas.** Converter manualmente com sharp (passo extra e fácil de esquecer); CDN de imagens (dependência externa desnecessária).

**Implementação (Sprint 2, 2026-10-22).**
- `imagetools.config.ts` (raiz) exporta `projectImagetools()`, com `defaultDirectives`: um import com `?project` vira `w=480;800;1200&format=avif;webp&as=picture`. Larguras e formatos ficam num lugar só; `src/vite-env.d.ts` tipa `*?project` como `Picture`.
- O mesmo plugin entra no `vite.config.ts` **e** no build SSR do `scripts/prerender.ts`, que também importa as imagens. Com opções idênticas, os nomes com hash são os mesmos nos dois builds.
- O pré-render passou a conferir que **toda** URL `/assets/…` do HTML renderizado (imagens e preloads de fonte) existe em `dist/client`; se o hash divergir, o build falha em vez de publicar imagem quebrada.
- `ProjectImage` monta o `<picture>` (AVIF e WebP em `<source>`, `<img>` WebP 1200w com `width`/`height`, `loading="lazy"`, `decoding="async"`).
- O sharp já vinha instalado pelo `miniflare` (wrangler), então o `allowScripts` do npm 11 não precisou de mudança.

## ADR-014 — Variáveis de ambiente com prefixo `PUBLIC_`
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** Manter os nomes do briefing (`PUBLIC_WHATSAPP_NUMBER`, `PUBLIC_TURNSTILE_SITE_KEY`) com `envPrefix: ['VITE_', 'PUBLIC_']` no `vite.config.ts`. Acesso tipado e validado em `src/lib/env.ts`.

**Consequências.** As `PUBLIC_*` são embutidas no build, então precisam estar nas **variáveis de build** do Workers Builds, não só no runtime. Os segredos do Worker nunca usam o prefixo `PUBLIC_`.

## ADR-015 — Fluxo Git
**Data:** 2026-10-20 · **Status:** Aceita (fluxo de branch aprovado em 2026-10-21)

**Decisão.**
- O **usuário executa** os commits. O Claude mostra os comandos `git add` (arquivos explícitos) e `git commit` por grupo. Mensagens curtas (`feat: adiciona seção de preços`), sem trailer `Co-Authored-By`.
- **Sprint 1:** commits direto na `main` (bootstrap do repositório e primeiro deploy). Primeiro push: `git push -u origin main`.
- **Sprints 2–5:** uma branch por sprint (`sprint-2/conteudo`, …) e um Pull Request para a `main`, com o contexto longo na descrição do PR. O Workers Builds gera uma URL de preview por branch, e o merge publica em produção.

## ADR-016 — Seção Stack removida
**Data:** 2026-10-22 · **Status:** Aceita

**Contexto.** O briefing previa uma seção "05 · Stack" com uma faixa de logos das tecnologias (React, Node.js, PostgreSQL…) em marquee. O público do site são **clientes**, pequenas empresas que não conhecem essas ferramentas. Para recrutadores, a stack já aparece no README e no próprio repositório do GitHub.

**Decisão.** Remover a seção Stack inteira: sem `simple-icons`, sem `stack.ts` e sem marquee. A home fica com seis seções numeradas: 01 Serviços, 02 Portfólio, 03 Como funciona, 04 Preços, 05 Perguntas frequentes, 06 Contato (numeração e âncoras em `src/data/sections.ts`).

**Alternativas.** **Manter a faixa de logos como prova técnica:** descartada porque não comunica valor ao cliente final (logos que ele não reconhece) e alonga a página antes do contato.

**Consequências.** Uma dependência a menos e um bloco a menos para animar no Sprint 3 (tarefa do marquee removida). As tecnologias de cada projeto continuam visíveis nas tags dos cards do portfólio.

## ADR-017 — three.js fora do site por enquanto
**Data:** 2026-10-23 · **Status:** Aceita

**Contexto.** Surgiu a ideia de usar three.js (WebGL) para um efeito 3D no site, como reforço da prova de qualidade visual.

**Decisão.** **Não usar three.js agora.** Motivos:
- **Peso:** a biblioteca soma ~150 KB gzip, o que dobraria o JS inicial (hoje ~147 KB gzip) e é incompatível com a meta de Lighthouse mobile 90+.
- **Identidade:** a marca é minimalista e 2D (preto + carmim, sem 3D, brief §3).
- **Destaque do hero:** o desenho do símbolo já cumpre esse papel (ADR-009).

**Alternativa considerada para o futuro.** Um **Sprint 6 opcional, pós-lançamento**, com o símbolo RS em 3D (contorno), com estas condições:
- **lazy-load** só no desktop e só quando o elemento estiver visível;
- **orçamento de performance** definido antes (peso máximo de JS, impacto no LCP/TBT medido no Lighthouse);
- fallback para o símbolo 2D atual.

**Consequências.** Nenhuma dependência nova. A ideia fica registrada em "Ideias futuras" no `CLAUDE.md`.
