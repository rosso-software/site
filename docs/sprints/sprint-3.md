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
> **Revisão de 2026-10-25 (ADR-018):** o símbolo saiu do hero e virou uma intro de marca; o hero passou a ser tipográfico. O desenho e o parallax do símbolo no hero, feitos na primeira versão da 3a, ficam no commit `feat: anima símbolo no hero (versão inicial)` e foram desfeitos na revisão.

- [x] Eyebrow, subtítulo, CTAs e hint (`data-hero-reveal`) em sequência; **h1 sem animação** (LCP).
- [x] "Role para explorar":
  - pulso sutil no traço (`scaleX` + `opacity`, `yoyo`);
  - some nos primeiros 120px de rolagem;
  - três camadas, para os tweens não disputarem a mesma propriedade.
- [x] Símbolo e parallax removidos do hero (o logo continua só no header).

#### Intro de marca (`intro/IntroOverlay.tsx`)
- [x] Overlay fixo `bg-bg` com o `RossoSymbol` centralizado, pré-renderizado e `aria-hidden`, sem elementos focáveis.
- [x] Timeline (≤ 2,5s):
  - desenho (`getTotalLength()`, 1,2s, o `s` começa antes do fim do `r`);
  - pausa de 0,2s;
  - desfazer o desenho (0,5s);
  - cortina `yPercent: -100` (0,6s, `power3.inOut`);
  - a entrada do hero começa enquanto a cortina sobe.
- [x] O site fica renderizado por baixo desde o primeiro paint (h1 continua sendo o LCP).
- [x] Só na primeira visita da sessão (`sessionStorage`, classe `js-intro` no `<head>`) e sem hash na URL.
- [x] Pulável: clique, toque, roda do mouse ou qualquer tecla → `timeline.progress(1)`.
- [x] Reduced motion e sem JS: sem intro. A rede de segurança de 4s também remove `js-intro`.
- [x] Hidratação tardia (> 2s): pula direto para a cortina.
- [x] Durante a intro: `lenis.stop()` (o provider lembra o `stop()` pedido antes de o Lenis existir) e `overflow: hidden`. No fim: `lenis.start()` + `ScrollTrigger.refresh()`. `scrollbar-gutter: stable` evita salto no layout.
- [x] Cleanup correto no `useGSAP` (StrictMode).

#### Tipografia
- [x] Inter com eixo `opsz` (normal + itálico verdadeiro) em todos os títulos, via `--font-display`; Outfit só no logo (`--font-logo`, só o peso 400).
- [x] h1 fluido (`clamp(3rem, 8vw, 7.5rem)`, `leading` 0,95, tracking −0,04em), quebrado em linhas no desktop; "pedido fechado" em itálico `brand-light`.
- [x] Eyebrow "Rosso Software — sites, sistemas & automações", em caixa alta com tracking largo.
- [x] Preload só das fontes acima da dobra (Inter opsz normal + italic, Outfit 400).

#### Grade de fundo do hero (`hero/HeroGrid.tsx`)
- [x] Linhas finas (1px, `border`, a cada 4rem), com máscara radial e opacidade discreta. Sem bitmap.
- [x] Parallax leve no scroll; reação ao mouse só no desktop com ponteiro fino. Só `transform`; desligado com reduced motion.
- [x] **Ajuste de 2026-10-26:** grade um pouco mais visível (`--color-grid-line` #262626, máscara `65% 60%`).
- [x] Traços em "cobra" (carmim, 4 células, 8 células/s) percorrendo as linhas da grade, pelas faixas livres em volta do texto (desktop 3 caminhos, mobile 2). Só `transform`/`opacity`; começam depois da intro; pausam fora da tela; invisíveis sem JS e com reduced motion.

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
- [x] **Verificação da intro (Playwright, Chromium e, se possível, WebKit com perfil de iPhone):**
  - sem flash do conteúdo antes do overlay no primeiro paint;
  - a intro não roda na segunda visita da sessão;
  - tecla e clique/toque pulam a intro e liberam o scroll;
  - reduced motion e JS desligado mostram o site direto.
- [ ] **Lighthouse mobile com a intro ativa** (medido; a decisão sobre o preload do italic está pendente, ver Registro): o LCP não pode piorar significativamente contra o baseline. Se piorar, tentar nesta ordem e registrar os números de cada tentativa (Registro de execução e ADR-018):
  1. tirar o Inter italic do preload (mantendo `font-display: swap`);
  2. só então pular o desenho no mobile.
- [ ] **Teste em dispositivo real (titular, Android):** abrir a URL de preview da branch no celular antes do merge e checar:
  - fluidez do `backdrop-blur` do header ao rolar;
  - fluidez do Lenis;
  - intro: desenho do símbolo, cortina, scroll liberado no final e pular por toque.
  
  Se o header travar, a alternativa documentada (ADR-009) é desligar o `backdrop-blur` no mobile (fundo sólido com opacidade, ex.: `bg-surface/95 lg:backdrop-blur-md`).

#### Fechamento
- [x] `npm run build` + `npm run lint` sem erros.
- [x] Registro de execução, verificação de segredos, lista de commits.

### Critérios de aceite (3a)
- [x] Na primeira visita da sessão, a intro desenha o símbolo, desfaz o desenho e levanta a cortina em até 2,5s, sem flash do conteúdo antes; na segunda visita, o site aparece direto.
- [x] A intro é pulável por clique, toque ou tecla, e o scroll fica liberado no fim.
- [ ] O h1 está renderizado desde o primeiro paint (continua sendo o LCP, sem piora significativa no Lighthouse mobile; **pendente**, ver Registro); eyebrow, subtítulo, CTAs e hint entram em sequência.
- [x] Títulos em Inter Display; "pedido fechado" em itálico carmim claro; Outfit só no logo.
- [x] A grade do fundo do hero é percebida, mas não compete com o h1.
- [x] Os cards entram em cascata ao entrar na tela.
- [x] Header ganha fundo com blur ao rolar; menu mobile com painel, itens em stagger e ícone animado; Esc fecha e o foco volta ao botão.
- [x] Com reduced motion emulado: sem intro, sem Lenis, sem animações de scroll, todo o conteúdo visível.
- [x] Sem JS: sem intro, todo o conteúdo visível. Com o bundle bloqueado: o conteúdo (e a saída do overlay) aparece em 4s (rede de segurança).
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

**Leva 2: revisão do hero.** Conferida contra o `git status` no fim da revisão.

```bash
git add src/components/intro/ src/lib/animation/ src/providers/ index.html src/styles/global.css src/components/brand/RossoSymbol.tsx src/components/layout/PageShell.tsx src/components/layout/MobileMenu.tsx src/App.tsx
git commit -m "feat: adiciona intro de marca"

git add src/prerender.tsx src/components/brand/Logo.tsx
git commit -m "feat: troca títulos para Inter Display"

git add src/components/hero/ src/data/hero.ts
git commit -m "feat: refaz hero tipográfico com grade de fundo"

git add CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-3.md
git commit -m "docs: registra revisão do hero no sprint 3a"

git push
```

**Leva 3: traços na grade do hero (2026-10-26).**

```bash
git add src/components/hero/ src/lib/animation/presets.ts src/styles/global.css
git commit -m "feat: adiciona traços animados na grade do hero"

git add CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-3.md
git commit -m "docs: registra traços da grade no sprint 3a"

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

#### Revisão do hero (2026-10-25, ADR-018)
- **Ponto de restauração:** a 3a original foi commitada antes da revisão (leva 1, com `feat: anima símbolo no hero (versão inicial)`). Build e lint OK nesse estado.
- **Feito:**
  - **Hero sem o símbolo:** o desenho e o parallax saíram; o hero agora é tipográfico (eyebrow, h1 em 4 linhas no desktop com "pedido fechado" em itálico `brand-light`, subtítulo e CTAs na mesma linha no `lg`).
  - **Intro de marca** (`IntroOverlay`):
    - desenho → pausa → desfazer → cortina, em 2,5s;
    - entrada do hero a 40% da cortina;
    - só na primeira visita da sessão e sem hash;
    - pulável por clique, toque, roda ou tecla;
    - pula o desenho se a hidratação passar de 2s.
  - **Gate:** `js-intro` no `<head>` do `index.html`; `isIntroPending`, `markIntroSeen`, `revealSite`, `onIntroReveal` e `finishIntro` em `motionGate.ts`; a rede de 4s remove as duas classes.
  - **Tipografia:**
    - Inter opsz (normal + italic) no lugar do Inter `wght`;
    - `--font-display` = Inter e `--font-logo` = Outfit (só o 400; o 500 saiu);
    - novos tokens `tracking-display` (−0,025em) e `tracking-hero` (−0,04em).
  - **Grade de fundo** (`HeroGrid` + `@utility bg-grid`): linhas de 1px em `border` a cada 4rem, máscara radial, parallax `yPercent: 8` no scroll e deriva de até 12px até o ponteiro (desktop com ponteiro fino).
  - **`scrollbar-gutter: stable`** no `<html>`.
- **Problemas encontrados:**
  - **O Lenis não parava durante a intro:**
    - o efeito da intro (layout effect do filho) roda antes do efeito do provider que cria o Lenis, então o provider passou a guardar o `stop()` pedido antes (`stoppedRef`);
    - mesmo assim, o `MobileMenu` chamava `start()` na montagem (`open = false`) e cancelava o `stop()`;
    - o efeito do menu agora só para ao abrir e retoma no cleanup.
  - **O `npm run preview` só serve os arquivos que existiam quando subiu:** depois de cada build é preciso reiniciá-lo (os bundles novos davam 404).
  - **Teste de primeiro paint:** o `waitUntil: 'domcontentloaded'` do Playwright espera os módulos diferidos. O teste certo usa `commit` com o JS atrasado.
- **Desvios do plano:**
  - O efeito do `MobileMenu` mudou (necessário para o `stop()` da intro).
  - A grade do hero roda o parallax também no mobile: são 42 ScrollTriggers em todos os tamanhos (antes, 42/41).
  - **Tentativa (b) (pular o desenho no mobile) não aplicada:** as medições mostram que a intro não muda o LCP.
- **Verificação (Playwright, Chromium headless, contra `npm run preview`):**
  - **Primeiro paint com o JS atrasado em 1,5s:**
    - só o overlay preto, paths com `opacity: 0`;
    - h1 renderizado por baixo (`opacity: 1`);
    - `<html>` = `js-motion js-intro`.

    Sem flash do conteúdo.
  - **Desktop 1440:** screenshots em 0,6/1,3/1,9/2,4/3,4s mostram desenho → desfazer → cortina → hero entrando. No fim:
    - `js-intro` removida, `overflow` liberado;
    - itens do hero com `opacity: 1`;
    - Inter normal + italic e Outfit 400 carregadas.
  - **Mobile 390:** mesma sequência; o h1 quebra naturalmente com `text-balance`.
  - **Segunda visita (reload):** sem intro, o hero entra direto.
  - **Pular:**
    - **Tab:** overlay some em menos de 100ms e a roda rola a página (`scrollY` 799);
    - **clique:** idem;
    - durante a intro, `lenis-stopped` e `overflow: clip`.
  - **URL com `#precos`:** sem intro.
  - **Reduced motion:** sem `js-motion`, sem Lenis, sem overlay, 0 elementos escondidos.
  - **Sem JS:** sem overlay, 0 escondidos.
  - **Bundle bloqueado:** overlay em 1s; em 5s, classes removidas, overlay fora e 0 escondidos.
  - **Hidratação tardia:**
    - **1,5s:** a intro termina normalmente;
    - **2,3s:** paths sem `stroke-dasharray` (só a cortina).
  - **Grade:** a camada interna segue o ponteiro (`translate` ≈ 11px no canto).
  - **Fontes:** nenhuma requisição de Outfit 500 ou do Inter `wght`.
  - **Dev/StrictMode:**
    - a intro roda uma vez até o fim;
    - 42 ScrollTriggers estáveis em 390 → 1440 → 768 → 1440;
    - 0 elementos escondidos na tela;
    - console sem erros nem avisos.
  - **Menu mobile (390):** Lenis parado com o menu aberto e retomado ao fechar; Esc devolve o foco a "Abrir menu"; o link "Preços" rola até a seção (topo a 73px).
  - **WebKit (perfil iPhone):** não rodou. O Playwright pede as bibliotecas do sistema `libevent-2.1-7t64` e `libavif16` (`sudo`).
- **Lighthouse mobile** (mediana de 3; preview local sem compressão do HTML, vale só para comparar; tabela completa no ADR-018):
  - **Baseline:** LCP 4,29s, CLS 0, score 77.
  - **Intro + italic no preload:** LCP 4,97s, CLS 0, score 73.
  - **(a) sem o italic no preload:** LCP 4,52s, mas **CLS 0,146**, score 69.
  - **A intro não pesa:** sem intro (URL com hash), os números são iguais (4,98s com o italic, 4,51s sem). O custo vem das fontes (Inter opsz 73 KB contra 48 KB do `wght`, mais 80 KB do italic).
  - **Elemento de LCP:** `h1#hero-titulo` em todas as variantes.
- **Pendências:**
  - Decisão do titular sobre o preload do italic (LCP +0,68s com CLS 0, ou LCP +0,23s com CLS 0,146).
  - Teste no WebKit (depende das bibliotecas do sistema).
  - Teste no Android, na URL de preview.
- **Build / lint:**
  - `npm run build`: OK. Client: CSS 32,4 KB (7,0 KB gzip), JS `mount` 436,7 KB (147,3 KB gzip; +0,3 KB) + `main` 39,2 KB (12,9 KB gzip; +0,8 KB). Fontes: Inter opsz normal 72,9 KB + italic 79,7 KB + Outfit 400 14,0 KB (antes: Inter `wght` 48,3 KB + Outfit 400/500 27,6 KB). `prerender: index.html`, `prerender: privacidade.html`.
  - `npm run lint`: ESLint sem erros/avisos, `tsc -b` OK, Prettier OK.


#### Traços na grade (2026-10-26, ADR-018)
- **Decisões do titular:**
  - manter o itálico no preload;
  - grade "bem pouco" mais visível;
  - traços em carmim no estilo "cobra" (preferidos ao efeito sob o cursor).
- **Feito:**
  - `--color-grid-line` (#262626) e `--spacing-grid` (4rem) no `@theme`; máscara da grade `65% 60%`. Nas linhas da grade, a luminância medida subiu de 5–6 para 7–8 (de 255).
  - `hero/gridTraces.ts`: tipos, 4 caminhos (`screens`: desktop, mobile ou ambos) e `toSegments`, que dispara erro em passo diagonal.
  - `HeroGrid`: trilhos de 1px com barra deslizante, timeline por caminho dentro de uma timeline-mãe, início depois da intro e pausa fora da tela. O parallax e a deriva do ponteiro saíram do `Hero` para cá.
- **Problemas encontrados:**
  - **O token `--color-grid` gerava a utility `bg-grid` de cor** e pintava o fundo inteiro (a máscara virava um brilho cinza). Renomeado para `--color-grid-line`.
  - **Mobile sem traços:** o `gsap.matchMedia` só chama a função quando alguma condição bate, e `{ isDesktop, reduceMotion }` não batia nada no mobile com movimento. `MOTION_CONDITIONS` ganhou `motionOk`.
  - **Primeira versão quase invisível:** os traços passavam atrás do h1. Os caminhos foram refeitos pelas faixas livres e a cobra passou de 3 para 4 células, sólida em 60%.
- **Verificação (Playwright/Chromium, contra `npm run preview`):**
  - **Visual:** screenshots a 1440 e 390 mostram as cobras dobrando esquinas nas faixas livres (desktop: coluna à direita do h1, faixa acima do eyebrow, faixas abaixo do h1; mobile: topo e entre os CTAs e o hint).
  - **Estilos das barras:** só `transform`/`opacity` (mais os resets `translate`/`rotate`/`scale` do GSAP e os tamanhos estáticos do React).
  - **Fora da tela:** pausadas com o hero fora da tela, retomadas ao voltar.
  - **Reduced motion e sem JS:** 22 barras com `opacity: 0`, sem `transform`.
  - **Intro:** com a intro, as barras não se mexem antes da cortina.
  - **Caminho inválido:** um passo diagonal dispara erro.
  - **Regressão:** a bateria da intro (`verify.mjs`) passou inteira.
  - **StrictMode:** 43 ScrollTriggers estáveis em 390/1440/768 (+1, o da visibilidade dos traços); console limpo.
- **Lighthouse mobile** (4 execuções válidas; uma falhou sem relatório):
  - LCP 4,82–5,06s (mediana ~5,0s; antes 4,97s);
  - CLS 0;
  - TBT 42–68ms;
  - score 72–73.

  Sem mudança relevante.
- **Build / lint:**
  - `npm run build`: OK. CSS 35,2 KB (7,3 KB gzip; +0,3 KB), JS `main` 41,8 KB (14,0 KB gzip; +1,1 KB), `mount` 147,3 KB gzip (igual); `prerender: index.html`, `prerender: privacidade.html`.
  - `npm run lint`: ESLint sem erros/avisos, `tsc -b` OK, Prettier OK.

---

## Sprint 3b — Portfólio fixado e timeline
Sessão nova, mesma branch `sprint-3/animacoes`. Ler antes o Registro de execução da 3a (acima).

### Checklist

#### Portfólio (`portfolio/Portfolio.tsx`)
- [x] Trilho horizontal só com movimento permitido: classes `lg:motion-safe:` (flex, `w-[34rem]`, snap, `overflow-x-auto`). Com reduce no desktop, vira a grade de 2 colunas; sem JS no desktop, mantém o scroll nativo do Sprint 2.
- [x] `isDesktop && !reduceMotion`:
  - o JS marca `data-pinned` no `[data-portfolio-pin]`, e o CSS troca `overflow-x-auto` por `visible`; o cleanup remove a marca;
  - pin + `x` de 0 a `-(track.scrollWidth - track.clientWidth)` com scrub, `ease: 'none'`;
  - `end` proporcional à distância, `invalidateOnRefresh: true`;
  - `start` ajustado no navegador para não ficar sob o header.
- [x] **Guarda de distância (ajuste do titular):** se o trilho cabe inteiro (`distância <= 0`), sem pin e sem `data-pinned`. Conferido de novo depois de cada refresh do ScrollTrigger (resize incluído), criando ou desfazendo o pin.
- [x] **Indicador de progresso (ajuste do titular):** contador "01 / 04" + barra fina carmim (`scaleX`), `aria-hidden`, só com o pin ativo.
- [x] Mobile/reduce: lista sem pin (só os reveals da 3a).
- [x] "Ver projeto" acessível por teclado durante o pin:
  - `focusin` no trilho → `scrollTo(st.start + progresso × (st.end − st.start))`;
  - novo `scrollTo(top)` imediato no `SmoothScrollApi` (Lenis `immediate` ou `window.scrollTo`).
- [x] Conferir as posições dos triggers das seções depois do pin (Process, Preços, …): `refreshPriority: 1` no pin.

#### Como funciona (`process/Process.tsx`)
- [x] `[data-timeline-line]`: `scaleY` 0 → 1 (`transform-origin: top`) com scrub ao longo da lista (`top 60%` → `bottom 60%`).
- [x] Destaque da etapa quando a linha passa, sem baixar o contraste do texto:
  - camada `bg-brand` dentro do círculo do número, com `opacity` 0 → 1 (`toggleActions: 'play none none reverse'`);
  - número em `text-fg`, com bom contraste nos dois estados (21:1 sobre preto, 8,4:1 sobre carmim).
- [x] Reduce/sem JS: linha completa, sem preenchimento.

#### Verificação de qualidade
- [x] StrictMode: `ScrollTrigger.getAll().length` estável ao navegar/redimensionar.
- [x] Redimensionar entre desktop e mobile alterna pin ↔ lista sem quebrar.
- [x] Performance: sem long tasks nem frames acima de 50ms rolando o pin com a roda (Lenis).
- [x] Sem erros de hidratação.
- [ ] **Teste em dispositivo real (titular, antes do merge):** Android pela URL de preview (intro, header com blur, Lenis, menu, portfólio em lista, timeline) e, se possível, Safari/iPhone.

#### Fechamento
- [x] `npm run build` + `npm run lint` sem erros.
- [x] Atualizar ADR-009 (pin/timeline), Registro de execução, verificação de segredos, lista de commits e PR.

### Critérios de aceite (3b)
- [x] Portfólio: rolagem horizontal fixada no desktop; lista vertical no mobile e com reduced motion.
- [x] Tab até "Ver projeto" durante o pin deixa o link visível na tela.
- [x] A linha da timeline acompanha o scroll; as etapas ganham destaque quando a linha passa.
- [x] Com reduced motion emulado e sem JS: todo o conteúdo visível, sem pin.
- [x] Build e lint sem erros.

### Commits previstos (3b)
```bash
git add src/components/portfolio/Portfolio.tsx src/providers/ src/lib/format.ts
git commit -m "feat: adiciona rolagem horizontal no portfólio"

git add src/components/process/Process.tsx src/styles/global.css
git commit -m "feat: anima linha do tempo com o scroll"

git add CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-3.md
git commit -m "docs: registra execução do sprint 3b"

git push
# depois: abrir o PR sprint-3/animacoes → main (descrição com o contexto de 3a + 3b)
```

### Registro de execução (3b)

- **Data:** 2026-10-27
- **Feito:**
  - **`scrollTo(top)`** no `SmoothScrollApi`: salto imediato (Lenis `immediate: true` ou `window.scrollTo` com `behavior: 'instant'`).
  - **Portfólio fixado** (`createHorizontalScroll` em `Portfolio.tsx`):
    - layout horizontal só sob `lg:motion-safe:`; com reduce no desktop, grade de 2 colunas (528px cada);
    - `data-pinned` no wrapper (marcado antes de criar o trigger) troca o trilho para `overflow-x: visible`, `snap-none` e `pb-0` (variantes `group-data-pinned/pin:`);
    - pin + `x` com scrub 1:1 (`end: +=distância`), `invalidateOnRefresh`, `refreshPriority: 1`;
    - `start` centraliza o trilho na área abaixo do header (`--spacing-header`), nunca a menos de 24px dele. A 1440×900, o trilho fica a 152px do topo.
  - **Guarda de distância:** sem overflow (`scrollWidth − clientWidth <= 0`), não há pin nem `data-pinned`. Depois de cada `refresh` do ScrollTrigger, um `requestAnimationFrame` confere de novo; se a condição mudou, cria ou desfaz o pin e pede mais um `refresh` (que então não muda nada).
  - **Indicador de progresso:** contador "01 / 04" (card mais visível / total, `tabular-nums`) à esquerda e barra de 1px à direita (trilho `border`, preenchimento `brand` por `scaleX` via `quickSetter`). Os dois juntos numa linha só, abaixo do trilho e fixados com ele. **Por que os dois:** a barra mostra o avanço contínuo do scrub (quanto falta rolar), e o contador dá a posição discreta, que a barra sozinha não diz; numa linha de 1px + texto pequeno em `muted`, o conjunto continua discreto e não compete com os cards. As larguras e posições dos cards são medidas só no refresh, então o `onUpdate` não lê layout; o texto do contador só é escrito quando o card muda. `aria-hidden` (a navegação real são os links); invisível sem JS, com reduce e no mobile (só aparece sob `data-pinned`).
  - **Foco:** `focusin` num card leva a página ao ponto do pin em que aquele card fica no início do trilho.
  - **Timeline** (`Process.tsx`): linha com `scaleY` em scrub (ponta sempre a 60% da tela); um trigger por etapa, com `start` no centro do círculo calculado por `offsetTop` (ignora o `y` do reveal); camada `bg-brand` com `opacity` (0,6s, `power3.out`, reverte ao voltar). Número em `text-fg` nos dois estados. Gate CSS: `.js-motion [data-timeline-line] { transform: scaleY(0) }`.
- **Ajustes de timing/ease decididos:**
  - **Pin:** `scrub: true` (sem atraso: o Lenis já suaviza a rolagem), `ease: 'none'`, distância vertical = horizontal (1184px a 1440).
  - **Timeline:** ponta em 60% da altura da tela; destaque com `DURATION.fast` (0,6s) e `EASE.out`.
- **Problemas encontrados** (pin, StrictMode, foco):
  - **`gsap.quickSetter` é tipado como `Function`:** cast para `(value: number) => void`.
  - **Ordem dos triggers:** quando o `matchMedia` recria o pin (voltar ao desktop), ele nasce depois dos triggers de Process/Preços. Com `refreshPriority: 1`, o pin é recalculado primeiro e o espaçamento dele entra nas posições de baixo. Verificado: a linha marca 0,5 no meio do trilho antes e depois de 390 → 1440 → 768 → 1440 → 1280 → 1440.
  - **Criar/desfazer o pin dentro do evento `refresh`** deixaria as posições abaixo dele defasadas: por isso a checagem roda no frame seguinte e pede um novo `refresh` só quando muda algo.
  - **2560px ainda tem pin:** o container é limitado a `max-w-6xl`, então o trilho transborda 1184px em qualquer largura. A guarda foi testada com cards estreitados por CSS (mock).
  - **Foco:** sem problemas. O link "Ver projeto" (FinControl, card 2) fica visível tanto pelo Tab a partir do topo quanto com o foco dado no fim do pin (a página volta para o ponto em que o card está no início do trilho).
- **Desvios do plano:**
  - **Ajustes do titular** na aprovação do plano: guarda de distância e indicador de progresso.
  - `formatCounter` em `lib/format.ts` (zero à esquerda do contador).
  - O trilho ganhou `relative` (os `offsetLeft` dos cards passam a ser relativos a ele) e o rail da linha ganhou `data-timeline-rail` (é o trigger da linha e dos destaques).
  - Commits: `src/lib/format.ts` entra no commit do portfólio e `src/styles/global.css` no da timeline; `CLAUDE.md` e `docs/brief.md` no de docs.
- **Verificação (Playwright/Chromium headless, fora do repo, contra `npm run preview` e o dev em StrictMode):**
  - **Desktop 1440×900:**
    - pin no topo a 152px (centralizado abaixo do header de 72px); `x` de 0 a −1184 linear com o scroll; contador 01 → 02 → 03 → 04 e barra 0 → 1;
    - fim do pin: o trilho volta a rolar com a página, `x` parado em −1184.
  - **Timeline:** `scaleY` 0,500 com a ponta no meio do rail; etapas 1–2 acesas no meio, 1–4 depois do fim, 0 ao voltar (reverse).
  - **Preços depois do pin:** os dois primeiros reveals disparam 40px depois de cruzar 85% da tela (posições corretas com o espaçamento do pin).
  - **Teclado:** Tab a partir do topo chega a "Ver projeto" com o link em (202, 707)–(299, 727), dentro da tela; foco dado no fim do pin leva a página de volta e o link fica no mesmo lugar.
  - **Resize 1440 → 390 → 1440 → 768 → 1440 → 2560 → 1440:** `data-pinned` e `.pin-spacer` só no desktop; mobile em grade de 1 coluna, indicador `display: none`; nenhum elemento na tela fica escondido.
  - **Guarda de distância (mock: cards de 10rem):** aplicado em tempo de execução + resize → pin e `data-pinned` somem, indicador `none`, `x` 0; mock removido + resize → pin recriado e funcionando (a meio caminho, `x` −752, contador 03). Mock já no HTML do carregamento → sem pin desde o início.
  - **Reduced motion (desktop):** grade `528px 528px`, sem pin, linha completa, nenhuma etapa acesa, indicador oculto, 0 elementos escondidos.
  - **Sem JS (desktop):** trilho `flex` com `overflow-x: auto` (scroll nativo do Sprint 2), linha completa, indicador oculto, 0 escondidos.
  - **Mobile 390:** grade de 1 coluna, sem pin, indicador oculto, linha desenhada pelo scroll.
  - **StrictMode (dev):** 49 ScrollTriggers no carregamento (43 + pin + linha + 4 etapas). Os reveals `once` saem conforme disparam; depois disso, 35 no desktop e 34 no mobile, estáveis em todos os resizes (a diferença é o pin).
  - **Performance:** 70 passos de roda (Lenis) atravessando o pin: 0 long tasks (também 0 no carregamento) e 0 frames acima de 50ms em 510.
  - **Console:** sem erros nem avisos (preview e dev).
- **Pendências (titular, antes do merge):**
  - **Android**, pela URL de preview da branch: intro (desenho, cortina, pular por toque), header com blur, Lenis, menu mobile, portfólio em lista e timeline.
  - **Safari/iPhone**, se possível (o WebKit do Playwright não roda aqui sem as libs do sistema).
  - Lighthouse mobile com tudo ativo fica para o Sprint 5 (polimento).
- **Build / lint:**
  - `npm run build`: OK. CSS 36,4 KB (7,5 KB gzip; +0,2 KB), JS `main` 45,2 KB (15,1 KB gzip; +1,1 KB), `mount` 147,3 KB gzip (igual); `prerender: index.html`, `prerender: privacidade.html`.
  - `npm run lint`: ESLint sem erros/avisos, `tsc -b` OK, Prettier OK.
- **URL de preview:** gerada pelo Workers Builds depois do push da branch (aparece no check do PR e no painel do Workers).
