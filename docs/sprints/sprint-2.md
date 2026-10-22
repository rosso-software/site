# Sprint 2 — Conteúdo

## Objetivo
Construir **todas as seções** da home com o conteúdo final (ou proposto para revisão), estrutura semântica e **responsividade completa**, ainda **sem animações complexas** (só hover/transições CSS simples). Todo o conteúdo vem de `src/data/*`, tipado.

## Pré-requisitos
- [x] Sprint 1 concluído e aprovado (ler o Registro de execução dele).
- [x] Criar a branch do sprint (ADR-015): o titular roda `git switch main && git pull && git switch -c sprint-2/conteudo`.
- [x] Headline do hero escolhida: "Do primeiro clique ao pedido fechado: sites e sistemas feitos para vender."
- [x] Título do contato escolhido: "Tem um projeto em mente? Bora conversar."
- [x] M&P Kicks sem URL pública: `url` opcional e sem botão "Ver projeto".
- WhatsApp: placeholder `55XXXXXXXXXXX` (número real antes do Sprint 4).
- Prints reais dos projetos: **não** necessários (placeholders 16:10).

## Checklist

> **Ajuste aprovado no início do sprint (2026-10-22):** a seção **Stack foi removida** (ADR-016). Seções: 01 Serviços, 02 Portfólio, 03 Como funciona, 04 Preços, 05 Perguntas frequentes, 06 Contato.

### Dados (`src/data/`)
- [x] `sections.ts` (novo): número, rótulo, âncora, título e intro de cada seção numerada, num lugar só.
- [x] `services.ts`: `Service { id; title; description; items }`, com os 3 serviços (sem ícone: o card mostra "01/02/03").
- [x] `projects.ts`: `Project { slug; name; category; description; stack; image; imageAlt; url?; isConcept }`, com M&P Kicks, FinControl (`https://app.renzodev.com.br`), Academia (conceito) e Doceria (conceito).
- [x] `process.ts`: as 4 etapas, com título + descrição curta.
- [x] `pricing.ts`: `PricingPlan` com os 4 planos (`price`, `monthly` ou nota "Manutenção opcional", `features`, `featured`, `badge`, `ctaLabel?`, `ctaMessage?`); textos de "inclui" refinados.
- [x] ~~`stack.ts`~~: removido (ADR-016).
- [x] `faq.ts`: as 6 perguntas, com respostas propostas (ver "Textos para revisão").
- [x] Textos do hero e do contato: `hero.ts` (já existia) e `contact.ts` (novo), em vez de `site.ts`.

### Utilitários
- [x] `lib/format.ts`: `formatBRL(amount)`.
- [x] `lib/whatsapp.ts`: `buildPlanMessage(planName)`.

### Componentes de UI
- [x] `ui/SectionHeading` + `ui/Section` (wrapper com `id`, `aria-labelledby`, `Container` e espaçamento).
- [x] `ui/Badge` e `ui/Tag`.
- [x] `ui/accordion` (shadcn/Radix, sem animação de altura).

### Seções (`src/components/<seção>/`)
- [x] `hero/Hero`: `h1`, subtítulo, CTAs ("Ver portfólio" com `useSectionLinkHandler`), `RossoSymbol` grande e estático (`data-hero-symbol`), "Role para explorar".
- [x] `services/Services` + `ServiceCard` (grid 1 → 3 colunas).
- [x] `portfolio/Portfolio` + `ProjectCard` + `ProjectImage`: "Projeto conceito" quando `isConcept`, "Ver projeto" só com `url`. Mobile: 1 coluna (2 a partir de 640px); desktop (≥1024px): trilho horizontal com `overflow-x-auto` + snap. DOM pronto para o pin: `[data-portfolio-pin]` > `[data-portfolio-track]`.
- [x] Placeholders 16:10 em `src/assets/projects/` + `vite-imagetools` (AVIF/WebP, `srcset`, `width`/`height`, `loading="lazy"`).
- [x] `process/Process`: timeline vertical com a linha como elemento próprio (`[data-timeline-line]`, `origin-top`).
- [x] `pricing/Pricing` + `PricingCard`: selo de lançamento, Landing Page com borda `brand` + "Mais procurado", botão por plano → WhatsApp; Sistema Padrão com "Consultar disponibilidade".
- [x] ~~`stack/StackMarquee`~~: removido (ADR-016).
- [x] `faq/Faq`: accordion `single` + `collapsible`.
- [x] `contact/Contact` + `ContactFormSkeleton`.
- [x] `App.tsx`: Hero → 01 Serviços → 02 Portfólio → 03 Como funciona → 04 Preços → 05 FAQ → 06 Contato.

### Responsividade e a11y
- [x] Breakpoints testados: 360, 390, 768, 1024, 1280, 1440.
- [x] Hierarquia de headings correta (um `h1`, um `h2` por seção, `h3` nos cards e nas perguntas).
- [x] Todos os links/botões com nome acessível; links externos sinalizados ("abre em nova aba" em `sr-only`).
- [x] 21st.dev avaliado e não usado (ADR-010).

### Fechamento
- [x] `npm run build` + `npm run lint` sem erros.
- [x] Registro de execução, verificação de segredos, lista de commits.

## Arquivos
**Criar:** `imagetools.config.ts`, `src/data/{sections,services,projects,process,pricing,faq,contact}.ts`, `src/lib/format.ts`, `src/components/ui/{Section,SectionHeading,Badge,Tag,accordion}.tsx`, `src/components/{hero,services,portfolio,process,pricing,faq,contact}/*`, `src/assets/projects/*`.
**Atualizar:** `src/App.tsx`, `src/data/{site,hero}.ts`, `src/lib/whatsapp.ts`, `src/vite-env.d.ts`, `vite.config.ts`, `scripts/prerender.ts`, `tsconfig.node.json`, `package.json`, `package-lock.json`, `CLAUDE.md`, `docs/brief.md`, `docs/decisions.md`, `docs/sprints/sprint-3.md`, `docs/sprints/sprint-5.md`, este arquivo.

## Critérios de aceite
- [x] Todas as seções (hero + 6 numeradas) aparecem com o conteúdo do brief, na ordem e com a numeração corretas.
- [x] Mudar um preço em `pricing.ts` ou adicionar um projeto em `projects.ts` reflete no site sem tocar em componente (testado: 600 → 650 apareceu no HTML pré-renderizado; revertido).
- [x] Conceitos com "Projeto conceito" visível; M&P Kicks sem "Ver projeto"; FinControl com link externo.
- [x] "Quero esse" abre `wa.me` com a mensagem correta do plano (e o Sistema Padrão, com a mensagem de disponibilidade).
- [x] Sem scroll horizontal acidental em 360px; layout coerente em todos os breakpoints.
- [x] Accordion navegável por teclado (Tab, Enter/Espaço, setas).
- [x] Imagens servidas em AVIF/WebP com dimensões explícitas (sem CLS).
- [x] Build e lint sem erros.

## Commits previstos
Na branch `sprint-2/conteudo` (ADR-015). A lista final, conferida contra o `git status`, está no fim da sessão do sprint (e reproduzida abaixo).

```bash
git add src/lib/format.ts src/lib/whatsapp.ts
git commit -m "feat: adiciona utilitários de preço e whatsapp"

git add src/components/ui/Badge.tsx src/components/ui/Section.tsx src/components/ui/SectionHeading.tsx src/components/ui/Tag.tsx src/components/ui/accordion.tsx src/data/sections.ts src/data/site.ts
git commit -m "feat: adiciona componentes de ui das seções"

git add src/components/hero/ src/data/hero.ts
git commit -m "feat: adiciona seção hero"

git add src/components/services/ src/data/services.ts
git commit -m "feat: adiciona seção de serviços"

git add src/components/portfolio/ src/data/projects.ts src/assets/projects/ imagetools.config.ts vite.config.ts tsconfig.node.json scripts/prerender.ts src/vite-env.d.ts package.json package-lock.json
git commit -m "feat: adiciona seção de portfólio"

git add src/components/process/ src/data/process.ts
git commit -m "feat: adiciona seção como funciona"

git add src/components/pricing/ src/data/pricing.ts
git commit -m "feat: adiciona seção de preços"

git add src/components/faq/ src/data/faq.ts
git commit -m "feat: adiciona perguntas frequentes"

git add src/components/contact/ src/data/contact.ts src/App.tsx
git commit -m "feat: adiciona seção de contato e monta a página"

git add CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-2.md docs/sprints/sprint-3.md docs/sprints/sprint-5.md
git commit -m "docs: registra execução do sprint 2"

git push -u origin sprint-2/conteudo
# depois: abrir o PR sprint-2/conteudo → main no GitHub (descrição com o contexto do sprint)
```

## Registro de execução

- **Data:** 2026-10-22
- **Feito:**
  - Hero + 6 seções numeradas, com todo o conteúdo em `src/data/*` tipado. `sections.ts` centraliza número, rótulo, âncora, título e intro; o menu do header lê as âncoras dele.
  - `Section`/`SectionHeading` (section com `aria-labelledby` → `h2`), `Badge`, `Tag` e o `accordion` (shadcn/Radix).
  - Portfólio com `<picture>` AVIF/WebP (480/800/1200w) via `vite-imagetools`, configurado uma vez em `imagetools.config.ts` e usado também pelo pré-render; o pré-render agora falha se alguma URL `/assets/…` do HTML não existir no build do cliente (ADR-013).
  - Preços em grade 2×2 com **subgrid**: título, preço, lista e botão alinhados entre os cards lado a lado. Botão e mensagem configuráveis por plano (`ctaLabel`/`ctaMessage`): o Sistema Padrão usa "Consultar disponibilidade".
  - CTA "Ver portfólio" do hero com `useSectionLinkHandler` (pendência do Sprint 1).
  - DOM preparado para o Sprint 3: `data-hero-symbol`, `data-portfolio-pin`/`data-portfolio-track`, `data-timeline-line`.
- **Textos para revisão do titular:**
  - **Título do portfólio (3 opções):** (a) "Do layout ao código, cada detalhe pensado." **← em uso, provisório**; (b) "Ideias que viraram sites e sistemas."; (c) "Feito para funcionar, pensado para vender."
  - **Títulos das seções:** 01 "Do site ao sistema, feito sob medida." · 03 "Do briefing à entrega, sem surpresa." · 04 "Preços claros, sem letra miúda." · 05 "Dúvidas comuns, respostas diretas." (o rótulo já diz "Perguntas frequentes", então o título não repete) · 06 "Tem um projeto em mente? Bora conversar." (escolhido). Intros de cada seção em `sections.ts`.
  - **FAQ** (`faq.ts`): prazo e pagamento seguem o que foi definido (landing page 7–15 dias úteis; sistemas com prazo no orçamento; 50% na aprovação + 50% na entrega pelo Asaas; mensalidade a partir da entrega). Revisar as demais: domínio no nome do cliente (≈ R$ 40/ano no Registro.br), o que a mensalidade cobre, alterações depois, celular.
  - **"Inclui" dos planos** (`pricing.ts`), **descrições dos serviços** (`services.ts`), **descrições dos projetos** (`projects.ts`, inclusive a stack do M&P Kicks: React, Node.js, PostgreSQL, a confirmar) e **etapas** (`process.ts`).
  - **Contato** (`contact.ts`): a intro promete "a resposta vem no mesmo dia útil". Confirmar se dá para cumprir.
- **Componentes de terceiros usados:** shadcn/ui Accordion (MIT, https://ui.shadcn.com/docs/components/accordion) sobre Radix Accordion (MIT, pacote `radix-ui`). 21st.dev: nenhum.
- **Desvios do plano:**
  - **Seção Stack removida** a pedido do titular (ADR-016): sem `simple-icons`, `stack.ts` e marquee; seções renumeradas; Sprint 3, Sprint 5, brief e `CLAUDE.md` atualizados.
  - Textos do hero e do contato em `hero.ts` e `contact.ts` (um arquivo por seção, como os outros), não em `site.ts`.
  - `sections.ts` e `ui/Section.tsx` não estavam no plano original (evitam repetir número/âncora/estrutura em 6 seções).
  - Preços em **2×2** (não 4 colunas): a 1280–1440px cada card teria ~256px, o título "Sistema Sob Medida" quebrava e o botão "Consultar disponibilidade" alargava o card.
  - Accordion sem a animação de altura do shadcn (anima `height`); só `fade-in` (ADR-010).
  - `formatPrice` não foi criado: a composição ("a partir de", "/mês") ficou no `PricingCard`, perto de quem mostra; `lib/format.ts` só tem o `formatBRL`.
- **Pendências para o próximo sprint:**
  - **Print real do FinControl:** `src/assets/projects/fincontrol.png` ainda é o placeholder (o arquivo não existia quando cheguei ao portfólio). Basta substituir o arquivo (1600×1000, mesmo nome); os outros três continuam placeholders.
  - O trilho do portfólio no desktop rola nativamente (com o corte no limite do container) até o pin do Sprint 3.
  - O card do WhatsApp no contato fica com espaço vazio no desktop, porque o esqueleto do form é mais alto. Reavaliar com o formulário real no Sprint 4.
  - Bundle JS inicial sem mudança relevante: ~435 KB (146 KB gzip). Continua para o Lighthouse do Sprint 5.
  - O domínio `rossosoftware.com` continua só no Sprint 5: até lá, o "Formulário em breve" aparece só no `*.workers.dev` e nas URLs de preview.
- **Verificação:**
  - Chromium headless (Playwright, fora do repo) contra o `npm run preview`: em 360/390/768/1024/1280/1440, `scrollWidth == clientWidth` (sem scroll horizontal), 1 `h1`, 6 `h2`, console sem erros/avisos (sem erro de hidratação), imagens AVIF carregadas.
  - Botões dos planos: `wa.me` com a mensagem certa de cada plano, inclusive a do Sistema Padrão; "Ver projeto" só no FinControl; "Projeto conceito" em Academia e Doceria.
  - "Ver portfólio" rola (Lenis) e a seção para logo abaixo do header (72px).
  - Accordion: Enter abre, setas movem o foco, Espaço alterna, abrir outro fecha o anterior.
  - Sem JS: hero e as 6 seções no HTML pré-renderizado.
- **Build / lint:**
  - `npm run build`: OK. Client: CSS 29,3 KB (6,6 KB gzip), JS `mount` 434,8 KB (146,3 KB gzip) + `main` 34,9 KB (11,3 KB gzip); 24 variantes de imagem (AVIF/WebP, 1,2–6,2 KB cada com os placeholders); `prerender: index.html`, `prerender: privacidade.html` (checagem de assets OK).
  - `npm run lint`: ESLint sem erros/avisos, `tsc -b` OK, Prettier OK.
- **URL de preview:** gerada pelo Workers Builds depois do push da branch.
