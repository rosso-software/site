# Briefing — site da Rosso Software

> Versão limpa e atualizada do briefing original (o original fica fora do git). Stack revisada em 2026-10-20: **React + Vite + TypeScript** no lugar de Astro (ver ADR-001). As decisões técnicas estão em `docs/decisions.md`, e as regras de trabalho, em `CLAUDE.md`.

## 1. Contexto e objetivos

Site institucional da **Rosso Software**, empresa de desenvolvimento web, no domínio `rossosoftware.com`. Objetivos, nesta ordem:

1. **Mostrar o portfólio** e provar a entrega de sites bonitos e com animações de qualidade. O próprio site é a principal peça do portfólio, já que um dos produtos vendidos são landing pages com animação de scroll.
2. **Mostrar os serviços e os preços** de forma transparente, em cards.
3. **Converter o visitante em contato** pelo WhatsApp (canal principal) ou por um formulário que envia e-mail automaticamente.

O código também é portfólio (o titular busca vagas como dev fullstack): precisa ser limpo, organizado, tipado e bem documentado.

**Referência de estilo:** https://lecdt.com, pela estrutura em seções numeradas ("01 · Cases"), pelo tom direto e pelo visual escuro e sofisticado. **Não copiar** textos, layout nem elementos visuais. É referência de nível de qualidade e de organização.

## 2. Stack

| Camada | Escolha |
|---|---|
| Build / UI | **Vite + React** (estável mais recente) + **TypeScript strict** |
| Estilo | **Tailwind CSS v4** (plugin oficial do Vite, tokens em `@theme`) |
| Componentes | shadcn / Radix e 21st.dev quando fizer sentido; licença conferida e registrada no README |
| Animação | **GSAP + ScrollTrigger** via **@gsap/react** (`useGSAP`, com cleanup) + **Lenis** |
| Fontes | **Inter** variável com eixo `opsz` (texto e títulos em "Inter Display", com itálico verdadeiro) e **Outfit** (só o logo), self-hosted via `@fontsource`, com preload (ADR-018) |
| Formulário | **Zod** (cliente e servidor) + Worker `POST /api/contact` + **Resend** + **Cloudflare Turnstile** + honeypot |
| Deploy | **Cloudflare Workers** com static assets, Worker e app no mesmo projeto via **@cloudflare/vite-plugin** |
| Pré-render | script próprio pós-build (`scripts/prerender.ts` + `renderToString`), resultado do spike do Sprint 1 (ADR-004) |

Versões exatas e justificativas: `CLAUDE.md` (tabela de stack) e `docs/decisions.md`.

## 3. Identidade visual

**Cores (tokens no `@theme`):**

| Token | Valor | Uso |
|---|---|---|
| `bg` | `#000000` | fundo |
| `surface` | `#0A0A0A` | cards, header com blur |
| `surface-2` | `#111111` | cards elevados, inputs |
| `border` | `#1F1F1F` | bordas |
| `fg` | `#FFFFFF` | texto principal |
| `muted` | `#A3A3A3` | texto secundário (8,3:1 sobre preto) |
| `brand` | `#9B111E` | símbolo, bordas de destaque, botões (texto branco por cima), elementos grandes |
| `brand-light` | `#E05561` | **só texto pequeno** em carmim (números de seção, links, etiquetas) e anel de foco |

- Carmim é **acento**, nunca fundo inteiro. A marca é preto + carmim.
- Tom: minimalista, muito espaço negativo, sem gradientes chamativos, sem 3D, sem sombras pesadas.

**Logo:** símbolo **vazado (contorno)** + "rosso software" em **Outfit Regular**, minúsculo, mesmo peso nas duas palavras. O símbolo é um componente inline (`RossoSymbol`) com `stroke="currentColor"`, para controlar a cor por CSS.

**Arquivos do símbolo** (movidos para `src/assets/brand/` no Sprint 1):
- `rosso-symbol-outline.svg`: contorno, `stroke` 12, dois `<path>` (`rs-r`, `rs-s`), cada um com dois subpaths. Base do componente e da animação de desenho.
- `rosso-symbol-solid.svg`: preenchido, para o favicon e tamanhos muito pequenos.
- `rosso-symbol-outline-carmine.svg`: contorno já em carmim (uso avulso).

**Tipografia:** títulos em **Inter Display** (o corte de tamanho óptico do Inter variável) com tracking negativo, e destaque em itálico carmim claro no h1. Texto corrido em Inter. A Outfit fica só no logo (ADR-018).

## 4. Estrutura do site

Página única (`/`) + página de privacidade (`/privacidade`). Seções com âncoras em pt-BR: `#servicos`, `#portfolio`, `#como-funciona`, `#precos`, `#faq`, `#contato`. Numeração e âncoras centralizadas em `src/data/sections.ts`.

### Header (fixo)
- Logo à esquerda.
- Links: Serviços · Portfólio · Preços · Contato, com scroll suave (Lenis) até a seção, descontando a altura do header (via `scroll-margin-top`).
- Botão **"Começar projeto"**, que abre o WhatsApp.
- Mobile: menu hambúrguer animado (Radix Dialog: foco preso, Esc fecha, foco volta ao botão).
- Ao rolar, o header ganha fundo `surface` translúcido com leve `backdrop-blur`.

### 00 · Hero
Hero **tipográfico** (ADR-018), sem imagem e sem o símbolo (o logo fica no header).
- **Eyebrow:** "Rosso Software — sites & sistemas", em caixa alta com tracking largo (sem "automações" desde o ADR-020).
- **Título (escolhido):** "Do primeiro clique ao pedido fechado: sites e sistemas feitos para vender."
  - No desktop, quebra em 4 linhas (`Do primeiro clique / ao pedido fechado: / sites e sistemas / feitos para vender.`);
  - "pedido fechado" em itálico, na cor `brand-light`;
  - tamanho fluido (`clamp(3rem, 8vw, 7.5rem)`).
- **Subtítulo:** "Landing pages com animação, sistemas sob medida e suporte contínuo, do briefing à manutenção."
- **CTAs:** "Chamar no WhatsApp" (principal, carmim) e "Ver portfólio" (secundário, outline, âncora `#portfolio`).
- **Fundo:** grade de linhas finas com máscara radial e opacidade discreta, com parallax leve no scroll e reação ao mouse no desktop. Traços em carmim ("cobras") percorrem as linhas da grade como trilhas de circuito, pelas faixas livres em volta do texto (ADR-018).
- **Intro de marca** (primeira visita da sessão): tela preta com o símbolo vazado **desenhado** (`getTotalLength()` + `stroke-dasharray`/`stroke-dashoffset`), desfeito e levantado como cortina, em até 2,5s.
  - Pulável por clique, toque ou tecla.
  - Não roda com reduced motion, sem JS ou com link direto para uma seção.
- **Animação do hero:** eyebrow, subtítulo, CTAs e o indicador entram em sequência (depois da intro, quando ela roda). O h1 aparece desde o primeiro paint, por ser o elemento de LCP (ADR-009).
- Indicador "Role para explorar" no rodapé do hero.

### 01 · Serviços
Dois serviços em lista editorial (Sprint 5), com entrada em cascata:
1. **Landing pages animadas:** páginas de alta conversão com animações de scroll.
2. **Sistemas web:** financeiro, agendamento, e-commerce e sistemas sob medida.

> **Automações saíram do escopo** por enquanto (ADR-020); podem voltar no futuro.

### 02 · Portfólio
Dados em `src/data/projects.ts` (tipado, para adicionar projetos sem mexer em componente).

| Projeto | Categoria | Real/conceito | Link |
|---|---|---|---|
| **M&P Kicks** | E-commerce de tênis | real | ainda sem URL pública (`url` opcional, sem "Ver projeto") |
| **FinControl** | Sistema de controle financeiro: React, Node.js/Express, PostgreSQL, Prisma | real | `https://app.renzodev.com.br` |
| **Academia** | Landing page demonstrativa | **conceito** | — |
| **Doceria** | Landing page demonstrativa | **conceito** | — |

Regras:
- Os conceitos mostram a etiqueta **"Projeto conceito"**. Nunca apresentar conceito como cliente real.
- **Card (Sprint 5):** um bloco com borda e cantos de 6px; imagem full-bleed no topo, com o número ("01") no canto superior esquerdo e "Projeto conceito" no direito; faixa de informação dentro do card com nome + categoria em pílula, uma frase curta e um botão circular com seta **só quando houver destino** (`href`, senão `url`). As tags de stack ficam no data para as futuras páginas de case (ADR-021), mas não aparecem no card.
- **Imagens:** 2000×1250 (16:10), fundo escuro com detalhes em carmim, mockups do projeto, sem texto pequeno. **A margem de segurança de 5% em cima e embaixo é obrigatória:** no pin do desktop a imagem aparece em 16:9 e essas faixas são cortadas (no mobile a arte aparece inteira). Placeholders na proporção final até chegarem as artes.
- **Animação:** rolagem horizontal fixada (pin + scrub) no desktop, com contador "01 / 04" e barra fina de progresso; lista vertical simples no mobile e grade de 2 colunas no desktop com reduced motion. Sem pin quando os cards cabem na tela.

### 03 · Como funciona
Linha do tempo com quatro etapas: 1. Conversa e briefing · 2. Design e aprovação · 3. Desenvolvimento · 4. Entrega e manutenção. A linha é "desenhada" conforme o scroll (scrub, via `scaleY`), e o número de cada etapa ganha fundo carmim quando a linha passa.

### 04 · Preços
- Selo no topo: **"Preços de lançamento: válidos para os primeiros clientes."**
- Dados em `src/data/pricing.ts` (os valores vão ser reajustados com o tempo).

| Card | Valor | Mensalidade | Inclui (texto a refinar no Sprint 2) |
|---|---|---|---|
| **Landing Page** | a partir de **R$ 600** | + a partir de R$ 59/mês | página única com animações, responsiva, botão de WhatsApp, SEO básico, hospedagem e domínio configurados, ajustes mensais |
| **Sistema Padrão** (agendamento / financeiro) | **R$ 300** de implantação | + a partir de R$ 149/mês | sistema pronto adaptado à marca, painel administrativo, hospedagem, backups e suporte |
| **Sistema Sob Medida** (e-commerce e afins) | a partir de **R$ 3.000** | manutenção opcional | projeto personalizado, painel de gestão, integração de pagamento, deploy |

- **Landing Page** em destaque: borda carmim + etiqueta "Mais procurado".
- **Três planos** (Sprint 5, depois do ADR-020): uma linha de 3 colunas no desktop, com o destaque no meio; 1 coluna abaixo de `lg`.
- Botão **"Quero esse"** em cada card: abre o WhatsApp com a mensagem "Olá! Vim pelo site e tenho interesse no plano {nome do plano}."
- **Sistema Padrão** (produto ainda em preparação): botão "Consultar disponibilidade", com a mensagem "Olá! Vim pelo site e quero saber sobre o Sistema Padrão (agendamento/financeiro)." Configurável por plano em `pricing.ts` (`ctaLabel`, `ctaMessage`); sem esses campos, volta ao padrão.

> **Seção Stack removida** no Sprint 2 (ADR-016): o público do site são clientes, que não conhecem as ferramentas. A stack aparece no README e no GitHub.

### 05 · Perguntas frequentes
Accordion acessível (shadcn/Radix). Perguntas (respostas propostas no Sprint 2 para revisão):
- O domínio e a hospedagem estão inclusos?
- O que a mensalidade cobre?
- Em quanto tempo o site fica pronto?
- Posso pedir alterações depois?
- O site funciona bem no celular?
- Como funciona o pagamento? (Pix, boleto ou cartão, pelo Asaas)

### 06 · Contato
- **Título (escolhido):** "Tem um projeto em mente? Bora conversar."
- Dois caminhos lado a lado:
  1. **WhatsApp:** botão grande e destacado (canal principal).
  2. **Formulário:**
     - Campos: nome, e-mail, WhatsApp (opcional), tipo de projeto (select: Landing page / Sistema / Outro; "Automação" saiu no ADR-020), mensagem.
     - Validação com **Zod** no cliente e no servidor (mesmo schema).
     - `POST /api/contact` (Worker) → Resend:
       - from: `Site Rosso <site@rossosoftware.com>`
       - to: `contato@rossosoftware.com`
       - reply_to: e-mail do visitante
       - assunto e corpo organizados, com todos os campos.
     - Anti-spam: Turnstile (validado no servidor) + honeypot.
     - Feedback: carregando, sucesso e erro. No erro, oferecer o WhatsApp como alternativa.
- Abaixo do formulário: `contato@rossosoftware.com`.

### Footer
- Logo, frase curta, e-mail e links para Instagram, LinkedIn e GitHub (URLs em `src/data/site.ts`; redes sem URL não aparecem).
- Link para **Política de Privacidade** (`/privacidade`).
- © 2026 Rosso Software.
- **Sem CNPJ.**

### Página `/privacidade`
Política simples, adequada à LGPD: quais dados o formulário coleta, finalidade (responder ao contato), não compartilhamento (exceto os operadores técnicos necessários, como o provedor de e-mail) e como pedir a exclusão (`contato@rossosoftware.com`). Texto proposto no Sprint 4 e revisado pelo titular com base na LGPD em 2026-11-03 (ADR-025).

## 5. Animações: regras gerais

- **Inicialização centralizada:** `src/lib/animation/gsap.ts` registra `ScrollTrigger` e `useGSAP`; `src/lib/animation/lenis.ts` (`createLenis`) cria o Lenis e o sincroniza com o ScrollTrigger, e o `SmoothScrollProvider` controla o ciclo de vida (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`).
- **Por seção:** `useGSAP(() => { const mm = gsap.matchMedia(); … }, { scope: ref })`. O contexto reverte tudo no unmount.
- **Acessibilidade:** com `prefers-reduced-motion: reduce`, sem Lenis e sem animações de scroll; tudo visível direto.
- **Sem flash no pré-render:** um script inline no `<head>` adiciona `.js-motion` ao `<html>` só quando há JS e o movimento é permitido. O CSS esconde o estado inicial (ex.: itens do hero, cards) apenas sob essa classe; a intro de marca só aparece sob `.js-intro`, adicionada pelo mesmo script na primeira visita da sessão (ADR-018). Rede de segurança: se o app não sinalizar que rodou em 4s, as classes saem e o conteúdo aparece sem animação (`lib/animation/motionGate.ts`, ADR-009).
- **Performance:** só `transform` e `opacity` (exceção: `stroke-dashoffset` do símbolo na intro de marca, ADR-009/ADR-018).
- **Elegância:** reveals sutis (fade + leve translate), entre 0,6 e 1s. Movimento a serviço do conteúdo.
- **Mobile:** `gsap.matchMedia` simplifica as animações em telas pequenas (sem pin no portfólio).

## 6. Arquitetura

- **Entries do Vite:** `index.html` (home) e `privacidade.html` (ADR-005). Meta tags, OG, Twitter Card, JSON-LD, `sitemap.xml` e `robots.txt` gerados no pré-render a partir de `src/data/seo.ts` e `site.url` (ADR-022).
- **Pré-render** pós-build (`scripts/prerender.ts`) + `hydrateRoot` no cliente via `src/lib/mount.tsx` (ADR-004).
- **Code splitting:** `ContactForm` (Zod + Turnstile) via `React.lazy`, carregado quando a seção de contato se aproxima. O pré-render entrega um esqueleto com a mesma altura (sem CLS). O script do Turnstile só é injetado quando o form monta.
- **Worker** (`worker/index.ts`): roteia `POST /api/contact`; o resto é servido pelos static assets. `run_worker_first: ["/api/*"]`, `not_found_handling: "404-page"` (ADR-003).
- **Tipagem:** TS project references (`tsconfig.app.json`, `tsconfig.worker.json`, `tsconfig.node.json`); tipos do `Env` via `wrangler types`; schema Zod compartilhado em `src/lib/contact/schema.ts`.

Árvore de pastas planejada:

```
├─ CLAUDE.md  README.md
├─ docs/ brief.md  decisions.md  sprints/sprint-1..5.md
├─ index.html  privacidade.html
├─ vite.config.ts  imagetools.config.ts  wrangler.jsonc  worker-configuration.d.ts
├─ tsconfig.json  tsconfig.app.json  tsconfig.worker.json  tsconfig.node.json
├─ eslint.config.js  .prettierrc  .prettierignore  components.json  vitest.config.ts
├─ scripts/ prerender.ts
├─ .env.example  .gitignore  .nvmrc
├─ public/ favicon-32.png  apple-touch-icon.png  icon-512.png  og-image.png
│          logo-light.png  site.webmanifest  404.html   (robots.txt e sitemap.xml: gerados no build)
├─ worker/ index.ts  contact.ts  turnstile.ts  email.ts
├─ src/
│  ├─ main.tsx  prerender.tsx  App.tsx
│  ├─ privacy/ main.tsx  PrivacyPage.tsx
│  ├─ components/
│  │  ├─ layout/ PageShell  Header  MobileMenu  Footer  SkipLink
│  │  ├─ brand/ RossoSymbol  Logo  symbolPaths
│  │  ├─ ui/ Button  Badge  Tag  SectionHeading  Container  accordion  dialog
│  │  ├─ intro/ hero/ services/ portfolio/ process/ pricing/ faq/ contact/
│  ├─ hooks/ usePrefersReducedMotion  useScrolled  useReveal  useSmoothScroll
│  ├─ providers/ SmoothScrollProvider.tsx  smoothScrollContext.ts
│  ├─ data/ site  sections  hero  services  projects  process  pricing  faq  contact
│  ├─ lib/ animation/{gsap,lenis,presets,motionGate}  contact/schema  whatsapp  format  env  cn  mount
│  ├─ assets/ brand/  projects/
│  └─ styles/global.css
└─ tests/ whatsapp  format  contact-schema  contact-email
```

## 7. Qualidade, SEO e acessibilidade

- **Lighthouse mobile ≥ 90** em Performance, Acessibilidade, Boas Práticas e SEO.
- **SEO:** `<title>` e `description` em pt-BR; Open Graph + Twitter Card com imagem 1200×630; `sitemap.xml` e `robots.txt`; JSON-LD `Organization`; `lang="pt-BR"`; URL canônica.
- **Favicon e OG:** **exportados do Figma** pelo titular e colocados em `public/` (ADR-012). Arquivos: `favicon-32.png`, `apple-touch-icon.png` (180), `icon-512.png` (símbolo na área segura maskable), `og-image.png` (1200×630, fundo preto, símbolo e nome) e `logo-light.png` (512, JSON-LD). Finais entregues em 2026-11-03; o `favicon.svg` provisório saiu (ADR-012).
- **Acessibilidade:** HTML semântico, skip link, foco visível (`brand-light`), contraste AA, `alt` em todas as imagens, teclado no menu e no accordion.
- **Imagens:** `vite-imagetools` → `<picture>` AVIF/WebP com `srcset`, `loading="lazy"` e `decoding="async"` (exceto acima da dobra), `width`/`height` explícitos.
- **Fontes:** Inter recortado (`scripts/subset-fonts.ts`, ADR-018: Latin, Latin-1, Latin Extended-A, pesos 400–500, itálico só no título), `font-display: swap`, preload das fontes críticas por página.
- **Testes de acessibilidade:** Playwright + axe (`e2e/`, ADR-023), locais.

## 8. Variáveis de ambiente

`.env.example` (só nomes e comentários):

```
RESEND_API_KEY=            # chave do Resend com permissão "Sending access" (criar uma só para o site)
CONTACT_TO_EMAIL=contato@rossosoftware.com
CONTACT_FROM_EMAIL=site@rossosoftware.com
TURNSTILE_SECRET_KEY=
PUBLIC_TURNSTILE_SITE_KEY=
PUBLIC_WHATSAPP_NUMBER=55XXXXXXXXXXX   # só números, com DDI 55 + DDD
```

| Variável | Onde vive | Quando é lida |
|---|---|---|
| `PUBLIC_WHATSAPP_NUMBER`, `PUBLIC_TURNSTILE_SITE_KEY` | `.env` local; **variáveis de build** no Workers Builds | no build (embutidas no JS/HTML via `envPrefix`) |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `ALLOWED_ORIGINS` | `vars` e `previews.vars` no `wrangler.jsonc` | runtime do Worker |
| `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY` | `.dev.vars` local; `wrangler secret put` em produção; `wrangler preview base-config secret put` nas previews (não herdam os de produção) | runtime do Worker |

## 9. Deploy

- Repositório **público** `rosso-software/site` (já existe; `origin` configurado). Primeiro push: `git push -u origin main`.
- Cloudflare **Workers Builds** conectado ao GitHub: cada push na `main` publica. Build: `npm run build`; deploy: `npx wrangler deploy`.
- Domínio `rossosoftware.com` como Custom Domain do Worker + redirect 301 de `www.rossosoftware.com` para o apex (Redirect Rule). Passo a passo em `docs/launch-domain.md` (ADR-024).
- **Atenção:** o domínio tem registros de **Email Routing** (MX/SPF) e do **Resend** (`send`, DKIM, `_dmarc`). **Não remover nem alterar.** Só adicionar.

## 10. Sprints

1. **Base:** setup, tokens, fontes, layout, header/footer, logo, favicons provisórios, GSAP + Lenis, Worker stub, spike de pré-render, deploy inicial.
2. **Conteúdo:** todas as seções com conteúdo e responsividade, sem animações complexas.
3. **Animações:** intro de marca com o desenho do símbolo, hero tipográfico, reveals, portfólio horizontal fixado, timeline.
4. **Contato:** formulário, Worker `/api/contact`, Resend, Turnstile, feedback, privacidade, 404.
5. **Polimento:** SEO, OG/favicons finais, Lighthouse, mobile, acessibilidade, README, domínio.

Detalhes em `docs/sprints/sprint-N.md`.
