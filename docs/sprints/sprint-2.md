# Sprint 2 — Conteúdo

## Objetivo
Construir **todas as seções** da home com o conteúdo final (ou proposto para revisão), estrutura semântica e **responsividade completa**, ainda **sem animações complexas** (só hover/transições CSS simples). Todo o conteúdo vem de `src/data/*`, tipado.

## Pré-requisitos
- [ ] Sprint 1 concluído e aprovado (ler o Registro de execução dele).
- [ ] Criar a branch do sprint (ADR-015): o titular roda `git switch main && git pull && git switch -c sprint-2/conteudo`.
- [x] Headline do hero escolhida: "Do primeiro clique ao pedido fechado: sites e sistemas feitos para vender."
- [x] Título do contato escolhido: "Tem um projeto em mente? Bora conversar."
- [x] M&P Kicks sem URL pública: `url` opcional e sem botão "Ver projeto".
- WhatsApp: placeholder `55XXXXXXXXXXX` (número real antes do Sprint 4).
- Prints reais dos projetos: **não** necessários (placeholders 16:10).

## Checklist

### Dados (`src/data/`)
- [ ] `services.ts`: `Service { id; title; description; items?: string[]; icon? }`, com os 3 serviços de `docs/brief.md` §4.
- [ ] `projects.ts`: `Project { slug; name; category; description; stack: string[]; image; imageAlt; url?; isConcept }`, com M&P Kicks, FinControl (`https://app.renzodev.com.br`), Academia (conceito) e Doceria (conceito).
- [ ] `process.ts`: as 4 etapas, com título + descrição curta.
- [ ] `pricing.ts`: `PricingPlan` com os 4 planos do brief §4 (`setup`, `monthly` ou rótulo "manutenção opcional", `features`, `featured`, `badge`); textos de "inclui" refinados.
- [ ] `stack.ts`: as 11 tecnologias, com o slug do `simple-icons` (verificar se todos existem; os faltantes usam SVG do press kit oficial, com a fonte registrada).
- [ ] `faq.ts`: as 6 perguntas, com **respostas propostas** (marcar no Registro de execução que precisam de revisão do titular).
- [ ] `site.ts`: textos do hero (headline, subtítulo, CTAs) e do contato.

### Utilitários
- [ ] `lib/format.ts`: `formatBRL(amount)` com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })`.
- [ ] `lib/whatsapp.ts`: `buildPlanMessage(planName)` → "Olá! Vim pelo site e tenho interesse no plano {planName}."

### Componentes de UI
- [ ] `ui/SectionHeading`: número ("01") em `brand-light` + rótulo ("Serviços") + título; `h2` semântico; `id` do título ligado via `aria-labelledby` na `<section>`.
- [ ] `ui/Badge` (ex.: "Projeto conceito", "Mais procurado", selo de preços de lançamento) e `ui/Tag` (stack).
- [ ] `ui/accordion` (shadcn/Radix).

### Seções (`src/components/<seção>/`)
- [ ] `hero/Hero`: headline (`h1`), subtítulo, CTAs (WhatsApp primary, "Ver portfólio" outline → `#portfolio`), `RossoSymbol` grande e estático, indicador "Role para explorar".
- [ ] `services/Services` + `ServiceCard` (grid 1 → 3 colunas).
- [ ] `portfolio/Portfolio` + `ProjectCard` + `ProjectImage`: etiqueta "Projeto conceito" quando `isConcept`, "Ver projeto" (`target="_blank" rel="noopener noreferrer"`) só com `url`. Layout estático por enquanto: lista vertical no mobile e trilho horizontal com overflow no desktop (o pin vem no Sprint 3). A estrutura DOM precisa já servir ao pin (container + trilho).
- [ ] Placeholders 16:10 em `src/assets/projects/` + `vite-imagetools` configurado (AVIF/WebP, `srcset`, `width`/`height`, `loading="lazy"`).
- [ ] `process/Process`: timeline vertical com a linha como elemento próprio (para o `scaleY` no Sprint 3).
- [ ] `pricing/Pricing` + `PricingCard`: selo de lançamento, destaque do Landing Page (borda `brand` + "Mais procurado"), "Quero esse" → WhatsApp com a mensagem do plano; valores via `formatBRL`.
- [ ] `stack/StackMarquee`: ícones SVG inline (`fill="currentColor"`, `muted` → `brand` no hover, `title`/`aria-label`); lista estática por enquanto, com a estrutura pronta para a duplicação do marquee.
- [ ] `faq/Faq`: accordion com as perguntas de `faq.ts`.
- [ ] `contact/Contact`: título escolhido, botão grande do WhatsApp, área do formulário com `ContactFormSkeleton` (o form real vem no Sprint 4), e-mail `contato@rossosoftware.com`.
- [ ] `App.tsx`: ordem 00 Hero → 01 Serviços → 02 Portfólio → 03 Como funciona → 04 Preços → 05 Stack → 06 FAQ → 07 Contato.

### Responsividade e a11y
- [ ] Breakpoints testados: 360, 390, 768, 1024, 1280, 1440.
- [ ] Hierarquia de headings correta (um `h1`, `h2` por seção, `h3` nos cards).
- [ ] Todos os links/botões com nome acessível; links externos sinalizados.
- [ ] Avaliar componentes do 21st.dev para cards/marquee. Se usar algum: licença conferida, registro no ADR-010 e nota para os Créditos do README.

### Fechamento
- [ ] `npm run build` + `npm run lint` sem erros.
- [ ] Registro de execução, verificação de segredos, lista de commits.

## Arquivos
**Criar:** `src/data/{services,projects,process,pricing,stack,faq}.ts`, `src/lib/format.ts`, `src/components/ui/{SectionHeading,Badge,Tag,accordion}.tsx`, `src/components/{hero,services,portfolio,process,pricing,stack,faq,contact}/*`, `src/assets/projects/*`.
**Atualizar:** `src/App.tsx`, `src/data/site.ts`, `src/lib/whatsapp.ts`, `vite.config.ts` (imagetools), `package.json`, `CLAUDE.md` (se necessário), este arquivo.

## Critérios de aceite
- [ ] Todas as 8 seções aparecem com o conteúdo do brief, na ordem e com a numeração corretas.
- [ ] Mudar um preço em `pricing.ts` ou adicionar um projeto em `projects.ts` reflete no site sem tocar em componente.
- [ ] Conceitos com "Projeto conceito" visível; M&P Kicks sem "Ver projeto"; FinControl com link externo.
- [ ] "Quero esse" abre `wa.me` com a mensagem correta do plano.
- [ ] Sem scroll horizontal acidental em 360px; layout coerente em todos os breakpoints.
- [ ] Accordion navegável por teclado (Tab, Enter/Espaço).
- [ ] Imagens servidas em AVIF/WebP com dimensões explícitas (sem CLS).
- [ ] Build e lint sem erros.

## Commits previstos
Na branch `sprint-2/conteudo` (ADR-015). Arquivos revisados contra o `git status` no fim.

```bash
git switch -c sprint-2/conteudo

git add src/lib/format.ts src/lib/whatsapp.ts
git commit -m "feat: adiciona utilitários de preço e whatsapp"

git add src/components/ui/
git commit -m "feat: adiciona componentes de ui das seções"

git add src/components/hero/ src/data/site.ts
git commit -m "feat: adiciona seção hero"

git add src/components/services/ src/data/services.ts
git commit -m "feat: adiciona seção de serviços"

git add src/components/portfolio/ src/data/projects.ts src/assets/projects/ vite.config.ts package.json package-lock.json
git commit -m "feat: adiciona seção de portfólio"

git add src/components/process/ src/data/process.ts
git commit -m "feat: adiciona seção como funciona"

git add src/components/pricing/ src/data/pricing.ts
git commit -m "feat: adiciona seção de preços"

git add src/components/stack/ src/data/stack.ts
git commit -m "feat: adiciona faixa de tecnologias"

git add src/components/faq/ src/data/faq.ts
git commit -m "feat: adiciona perguntas frequentes"

git add src/components/contact/ src/App.tsx
git commit -m "feat: adiciona seção de contato e monta a página"

git add docs/sprints/sprint-2.md docs/decisions.md
git commit -m "docs: registra execução do sprint 2"

git push -u origin sprint-2/conteudo
# depois: abrir o PR sprint-2/conteudo → main no GitHub (descrição com o contexto do sprint)
```

## Registro de execução
> Preenchido ao fim do sprint.

- **Data:**
- **Feito:**
- **Textos para revisão do titular** (FAQ, "inclui" dos planos, descrições):
- **Componentes de terceiros usados** (origem + licença):
- **Desvios do plano:**
- **Pendências para o próximo sprint:**
- **Build / lint:**
- **URL de preview:**
