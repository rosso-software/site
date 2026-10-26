# Sprint 3 — Animações

## Objetivo
> A seção Stack (e o marquee) foi removida no Sprint 2 (ADR-016).

Dar vida ao site com as animações de scroll, que são o argumento de venda da Rosso:
- desenho do símbolo no hero;
- reveals em cascata;
- portfólio horizontal fixado;
- timeline desenhada pelo scroll;
- header com blur e menu mobile animado.

Tudo elegante, performático, acessível (reduced motion) e com cleanup correto.

**Dividido em duas sessões** (decisão do titular em 2026-10-23, para caber no contexto), **na mesma branch `sprint-3/animacoes`** e num **único PR** no fim da 3b:
- **3a:** base de animação, reveals, hero, header e menu mobile.
- **3b:** portfólio fixado e timeline do "Como funciona".

## Pré-requisitos
- [x] Sprint 2 concluído e aprovado (mergeado na `main`). Registro de execução lido.
- [x] `git switch main && git pull && git switch -c sprint-3/animacoes` (rodado pelo titular).
- [x] Ler as regras de animação em `CLAUDE.md` e `docs/brief.md` §5, e o ADR-009.
- [x] Decisão do titular: o **h1 do hero fica visível desde o primeiro paint** (elemento de LCP); só subtítulo, CTAs e hint entram em sequência (ADR-009).

## Regras transversais (valem para 3a e 3b)
- Toda animação de scroll dentro de `useGSAP(() => {…}, { scope: ref })` com `gsap.matchMedia()`.
  - Condições de `lib/animation/presets.ts`: `MEDIA.motionOk` / `MEDIA.desktop`, ou `MOTION_CONDITIONS` (`isDesktop`, `reduceMotion`).
  - Animações que **não** dependem do tamanho da tela usam só a condição de movimento, para o resize não reverter e repetir a animação.
- Com reduced motion: nenhum tween de scroll, tudo visível.
- Só `transform`/`opacity` (exceção: `stroke-dashoffset` do hero).
- Estado inicial escondido só no cliente, pelo **gate de movimento** (`.js-motion` + CSS em `global.css` + `lib/animation/motionGate.ts`). O HTML pré-renderizado continua visível sem JS. Entradas usam `gsap.fromTo` (o CSS já esconde, então um `from` leria `opacity: 0` como valor final).
- Antes de animar a entrada, conferir `isMotionGateActive()`: se a rede de segurança já mostrou o conteúdo, não animar (evita piscar).
- Durações entre 0,6 e 1s, com as eases de `presets.ts`. Exceção justificada: o desenho do símbolo (ADR-009).

---

## Sprint 3a — Base, reveals, hero, header e menu

### Checklist

#### Base de animação
- [x] `presets.ts`:
  - `MEDIA.desktop` = `(min-width: 1024px)` (o `lg` do Tailwind);
  - `MOTION_CONDITIONS`;
  - `DURATION.draw`;
  - `REVEAL_FROM`/`REVEAL_TO` para `fromTo`.
- [x] Gate CSS em `global.css`: `.js-motion` esconde `[data-reveal]`, `[data-hero-reveal]` e os paths de `[data-hero-symbol]`, só sob `prefers-reduced-motion: no-preference`.
- [x] Rede de segurança: o script inline do `<head>` (`index.html`, `privacidade.html`) remove `.js-motion` após 4s se o app não marcou `data-motion-ready` (`markMotionReady()` em `lib/mount.tsx`).
- [x] `isMotionGateActive()` (`lib/animation/motionGate.ts`), usado pelo hero e pelo `useReveal`.
- [x] `ScrollTrigger.refresh()` em `document.fonts.ready` e no `window` `load` (imagens) — `SmoothScrollProvider`.
- [x] Conferido: todas as `<img>` do portfólio têm `width`/`height` explícitos (o pin da 3b depende disso).

#### Reveals
- [x] `hooks/useReveal.ts`: `ScrollTrigger.batch` nos `[data-reveal]` do escopo (cascata automática para itens que entram juntos), `once`, `fromTo`. Pula com reduced motion ou com o gate desligado.
- [x] `ui/Section` chama `useReveal` → todas as seções numeradas.
- [x] `data-reveal` em:
  - `SectionHeading` (rótulo, h2, intro);
  - cards de Serviços, Preços (+ selo) e Portfólio;
  - itens do FAQ;
  - colunas do Contato;
  - etapas do Como funciona.

#### Hero
- [x] Desenho dos dois paths de `RossoSymbol` (`pathRefs`): `getTotalLength()` → `strokeDasharray`/`strokeDashoffset` → 0. O `s` começa na metade do `r`, total ≈ 1,8s (`power2.inOut`); justificado no ADR-009.
- [x] Sem flash: paths com `opacity: 0` pelo gate até o JS medir.
- [x] Subtítulo, CTAs e hint (`data-hero-reveal`) em sequência; **h1 sem animação** (LCP).
- [x] Parallax `yPercent` com scrub só no desktop.
- [x] "Role para explorar":
  - pulso sutil no traço (`scaleX` + `opacity`, `yoyo`);
  - some nos primeiros 120px de rolagem;
  - três camadas, para os tweens não disputarem a mesma propriedade.

#### Header e menu
- [x] Header: camada de fundo própria (`surface/80` + `backdrop-blur-md` + borda) com transição só de `opacity`.
- [x] Menu mobile em CSS (o Radix espera o `animationend`):
  - painel com fade + `translateY`;
  - itens e CTA em stagger (`animation-delay`);
  - `MenuIcon` ≡ ↔ X animando `translate`/`rotate` das linhas;
  - botão Fechar na mesma posição do gatilho.

#### Verificação de qualidade
- [x] StrictMode (dev): contagem de ScrollTriggers estável (42 no desktop, 41 no mobile, sem parallax) depois de resize 1440 → 390 → 1440 → 768 → 1440.
- [x] Sem erros de hidratação nem avisos no console.
- [x] Sem long tasks no carregamento (Chromium headless, desktop).
- [ ] **Teste em dispositivo real (titular, Android):** abrir a URL de preview da branch no celular antes do merge e checar:
  - fluidez do `backdrop-blur` do header ao rolar;
  - fluidez do Lenis;
  - desenho do símbolo.
  
  Se travar, a alternativa documentada (ADR-009) é desligar o `backdrop-blur` no mobile (fundo sólido com opacidade, ex.: `bg-surface/95 lg:backdrop-blur-md`).

#### Fechamento
- [x] `npm run build` + `npm run lint` sem erros.
- [x] Registro de execução, verificação de segredos, lista de commits.

### Critérios de aceite (3a)
- [x] O símbolo é desenhado ao carregar, sem flash do símbolo completo antes.
- [x] O h1 aparece no primeiro paint (é o LCP); subtítulo, CTAs e hint entram em sequência.
- [x] Os cards entram em cascata ao entrar na tela.
- [x] Header ganha fundo com blur ao rolar; menu mobile com painel, itens em stagger e ícone animado; Esc fecha e o foco volta ao botão.
- [x] Com reduced motion emulado: sem Lenis, sem animações de scroll, todo o conteúdo visível.
- [x] Sem JS: todo o conteúdo visível. Com o bundle bloqueado: o conteúdo aparece em 4s (rede de segurança).
- [x] Build e lint sem erros.

### Commits (3a)
Na branch `sprint-3/animacoes`, em **duas levas** (decisão do titular em 2026-10-25). A 3a original é commitada primeiro, como ponto de restauração, e a revisão do hero (intro de marca + hero tipográfico, ADR-018) entra por cima.

**Leva 1: 3a original (ponto de restauração).** Conferida contra o `git status` antes da revisão; `npm run build` e `npm run lint` OK nesse estado.

```bash
git add src/lib/animation/ src/lib/mount.tsx src/styles/global.css index.html privacidade.html src/providers/SmoothScrollProvider.tsx
git commit -m "feat: adiciona base das animações de entrada"

git add src/hooks/useReveal.ts src/components/ui/Section.tsx src/components/ui/SectionHeading.tsx src/components/services/ src/components/pricing/ src/components/portfolio/Portfolio.tsx src/components/process/Process.tsx src/components/faq/ src/components/contact/
git commit -m "feat: adiciona reveal reutilizável nas seções"

git add src/components/brand/RossoSymbol.tsx src/components/hero/
git commit -m "feat: anima símbolo no hero (versão inicial)"

git add src/components/layout/
git commit -m "feat: anima header e menu mobile"

git add CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-3.md
git commit -m "docs: registra execução do sprint 3a"

git push -u origin sprint-3/animacoes
```

**Leva 2: revisão do hero (prevista).** A lista final é conferida contra o `git status` no fim da revisão.

```bash
git add src/components/intro/ src/lib/animation/ src/providers/SmoothScrollProvider.tsx index.html src/styles/global.css src/components/brand/RossoSymbol.tsx src/components/layout/PageShell.tsx src/App.tsx
git commit -m "feat: adiciona intro de marca"

git add src/prerender.tsx src/components/brand/Logo.tsx
git commit -m "feat: troca títulos para Inter Display"

git add src/components/hero/ src/data/hero.ts
git commit -m "feat: refaz hero tipográfico com grade de fundo"

git add CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-3.md
git commit -m "docs: registra revisão do hero no sprint 3a"

git push
# PR só no fim da 3b (a URL de preview da branch já serve para o teste no celular)
```

### Registro de execução (3a)

- **Data:** 2026-10-23
- **Feito:**
  - **Gate de movimento completo:**
    - CSS sob `.js-motion` + `prefers-reduced-motion: no-preference`;
    - rede de segurança de 4s no `<head>`;
    - `markMotionReady()` no `mountPage`;
    - `isMotionGateActive()` centralizado e usado pelo hero e pelo `useReveal`.
  - **`useReveal`** com `ScrollTrigger.batch`: 40 elementos `[data-reveal]` na home; cascata nos cards sem marcação extra. Ligado em `Section`, então toda seção numerada (e as futuras) ganha o reveal.
  - **Hero:**
    - desenho do símbolo por `getTotalLength()` + dash;
    - subtítulo/CTAs/hint em sequência;
    - parallax só no desktop;
    - hint com pulso e saída no scroll.
  - **Header** com camada de fundo animada só por `opacity`. **Menu mobile** com itens em stagger e `MenuIcon` (≡ ↔ X), tudo em CSS e com `motion-reduce`.
  - `ScrollTrigger.refresh()` em `document.fonts.ready` e no `load`.
- **Ajustes de timing/ease decididos:**
  - **Desenho:** 1,2s por letra, o `s` começa em 0,6s, total 1,8s, `power2.inOut`.
  - **Sequência do hero:** começa em 0,3s, stagger de 0,12s, 0,8s cada, `power3.out`.
  - **Reveals:** `y: 24`, 0,8s, stagger 0,08s, `start: 'top 85%'`.
  - **Menu:** itens com 500ms, atraso de 120ms + 60ms por item.
  - **Pulso do hint:** 1s, `sine.inOut`.
- **Problemas encontrados:**
  - **Resize repetia as animações:** `gsap.matchMedia` reverte as animações de uma condição quando qualquer query dela muda. Com `isDesktop` nas condições do reveal e da intro do hero, cruzar 1024px repetiria tudo. Por isso essas animações dependem só de `MEDIA.motionOk`, e o parallax tem a sua própria condição (`motionOk and desktop`).
  - **Subpaths em paralelo:** cada path do símbolo tem 2 subpaths, e o Chromium reinicia o tracejado em cada um. Os subpaths de cada letra são desenhados em paralelo (contorno externo e contraforma juntos), o que ficou bom visualmente. Sem mudança.
  - **2 ScrollTriggers do Contato continuam registrados no fim da página:** o `once` só remove o trigger quando o `end` é atingido, e o `end` fica depois do fim da página. Os elementos aparecem normalmente.
- **Desvios do plano:**
  - **Split 3a/3b** (pedido do titular).
  - **h1 sem reveal** (LCP; ADR-009).
  - **Menu mobile em CSS, não em `useGSAP`** (Radix + `animationend`; ADR-009).
  - **Pulso do hint em `scaleX` + `opacity`**, não `y`: o indicador é um traço horizontal.
  - **Commits:** a lista prevista separava "reveal" de "aplica reveals". Virou um commit de base (gate + presets) e um de reveal + seções, porque `Section` e os `data-reveal` só fazem sentido juntos.
  - **Fora do plano:** `MOTION_CONDITIONS` e `MotionConditions` ficam prontos em `presets.ts` para o pin e a timeline da 3b (ainda sem uso).
  - **Process:** recebeu só os `data-reveal` nas etapas; a linha e o destaque ficam para a 3b.
- **Verificação (Chromium headless via Playwright, fora do repo, contra `npm run preview`):**
  - **Desktop 1440:**
    - screenshots em 250ms/900ms/2,6s mostram o desenho progressivo, sem flash do símbolo completo;
    - depois da intro, paths com `stroke-dashoffset: 0` e itens do hero com `opacity: 1`.
  - **LCP:** `H1#hero-titulo` em 128ms; nenhuma long task.
  - **Reveals:** 40 `[data-reveal]` escondidos no topo; 0 escondidos depois de rolar até o fim com a roda (Lenis).
  - **Header:** camada `opacity` 0 no topo, 1 rolado; hint com `opacity` 0 depois de rolar.
  - **Reduced motion:** sem `js-motion` e sem `lenis` no `<html>`, 0 elementos escondidos, paths sem `stroke-dasharray` inline.
  - **Sem JS:** 0 elementos escondidos, 6 `h2`.
  - **Bundle JS bloqueado:**
    - em 1s, 45 elementos escondidos e `js-motion` presente;
    - em 5s, 0 escondidos e a classe removida (a rede de segurança funciona).
  - **Mobile 390:**
    - itens do menu em 150ms com `opacity` 0,73/0,42/0/0 (stagger), em 850ms todos 1;
    - botão "Fechar menu" com o X;
    - Esc fecha e devolve o foco a "Abrir menu";
    - link "Preços" fecha e rola até a seção (topo a 72px).
  - **Dev/StrictMode:** 42 ScrollTriggers no desktop e 41 no mobile, estáveis em vários resizes; nada escondido depois dos resizes; console sem erros nem avisos.
  - **Imagens do portfólio:** 4 de 4 `<img>` com `width`/`height` (o `ProjectImage` usa `picture.img.w/h` do vite-imagetools). Sem CLS, condição para o pin da 3b.
- **Pendências para a 3b:**
  - Portfólio fixado (pin + `x` com scrub, foco por teclado, grade com reduce no desktop).
  - Linha da timeline com `scaleY` + destaque das etapas.
  - `scrollTo(top)` no `SmoothScrollApi` (para o foco do portfólio).
  - Conferir a ordem dos triggers depois do pin.
  - Teste do titular no Android (pode ser feito já com a URL de preview desta branch).
- **Build / lint:**
  - `npm run build`: OK. Client: CSS 31,6 KB (6,8 KB gzip), JS `mount` 436,1 KB (147,0 KB gzip; +0,7 KB gzip) + `main` 36,9 KB (12,1 KB gzip); `prerender: index.html`, `prerender: privacidade.html`.
  - `npm run lint`: ESLint sem erros/avisos, `tsc -b` OK, Prettier OK.
- **URL de preview:** gerada pelo Workers Builds depois do push da branch.

---

## Sprint 3b — Portfólio fixado e timeline
Sessão nova, mesma branch `sprint-3/animacoes`. Ler antes o Registro de execução da 3a (acima).

### Checklist

#### Portfólio (`portfolio/Portfolio.tsx`)
- [ ] Trilho horizontal só com movimento permitido: classes `lg:motion-safe:` (flex, `w-[34rem]`, snap, `overflow-x-auto`). Com reduce no desktop, vira a grade de 2 colunas; sem JS no desktop, mantém o scroll nativo do Sprint 2.
- [ ] `isDesktop && !reduceMotion`:
  - o JS marca `data-pinned` no `[data-portfolio-pin]`, e o CSS troca `overflow-x-auto` por `visible`; o cleanup do `mm.add` remove a marca;
  - pin + `x` de 0 a `-(track.scrollWidth - track.clientWidth)` com scrub, `ease: 'none'`;
  - `end` proporcional à distância, `invalidateOnRefresh: true`;
  - `start` ajustado no navegador para não ficar sob o header.
- [ ] Mobile/reduce: lista sem pin (só os reveals da 3a).
- [ ] "Ver projeto" acessível por teclado durante o pin:
  - `focusin` no trilho → `scrollTo(st.start + progresso × (st.end − st.start))`;
  - novo `scrollTo(top)` imediato no `SmoothScrollApi` (Lenis `immediate` ou `window.scrollTo`).
- [ ] Conferir as posições dos triggers das seções depois do pin (Process, Preços, …). Se preciso, `refreshPriority`/`ScrollTrigger.sort()`.

#### Como funciona (`process/Process.tsx`)
- [ ] `[data-timeline-line]`: `scaleY` 0 → 1 (`transform-origin: top`) com scrub ao longo da lista (`top 60%` → `bottom 60%`).
- [ ] Destaque da etapa quando a linha passa, sem baixar o contraste do texto:
  - camada `bg-brand` dentro do círculo do número, com `opacity` 0 → 1 (`toggleActions: 'play none none reverse'`);
  - número em `text-fg`, com bom contraste nos dois estados (21:1 sobre preto, 8,4:1 sobre carmim).
- [ ] Reduce/sem JS: linha completa, sem preenchimento.

#### Verificação de qualidade
- [ ] StrictMode: `ScrollTrigger.getAll().length` estável ao navegar/redimensionar.
- [ ] Redimensionar entre desktop e mobile alterna pin ↔ lista sem quebrar.
- [ ] Performance: gravação no DevTools sem layout thrashing evidente; scroll do pin sem long tasks recorrentes.
- [ ] Sem erros de hidratação.
- [ ] **Teste em dispositivo real (titular, Android)**, se ainda não foi feito na 3a: header com blur, Lenis, desenho do símbolo; agora também o portfólio (lista) e a timeline no celular.

#### Fechamento
- [ ] `npm run build` + `npm run lint` sem erros.
- [ ] Atualizar ADR-009 (pin/timeline), Registro de execução, verificação de segredos, lista de commits e PR.

### Critérios de aceite (3b)
- [ ] Portfólio: rolagem horizontal fixada no desktop; lista vertical no mobile e com reduced motion.
- [ ] Tab até "Ver projeto" durante o pin deixa o link visível na tela.
- [ ] A linha da timeline acompanha o scroll; as etapas ganham destaque quando a linha passa.
- [ ] Com reduced motion emulado e sem JS: todo o conteúdo visível, sem pin.
- [ ] Build e lint sem erros.

### Commits previstos (3b)
```bash
git add src/components/portfolio/ src/providers/ src/hooks/useSmoothScroll.ts
git commit -m "feat: adiciona rolagem horizontal no portfólio"

git add src/components/process/
git commit -m "feat: anima linha do tempo com o scroll"

git add docs/sprints/sprint-3.md docs/decisions.md
git commit -m "docs: registra execução do sprint 3b"

git push
# depois: abrir o PR sprint-3/animacoes → main (descrição com o contexto de 3a + 3b)
```

### Registro de execução (3b)
> Preenchido ao fim da 3b.

- **Data:**
- **Feito:**
- **Ajustes de timing/ease decididos:**
- **Problemas encontrados** (pin, StrictMode, foco):
- **Desvios do plano:**
- **Pendências para o próximo sprint:**
- **Build / lint:**
- **URL de preview:**
