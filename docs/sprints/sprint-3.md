# Sprint 3 — Animações

## Objetivo
Dar vida ao site com as animações de scroll que são o argumento de venda da Rosso: desenho do símbolo no hero, reveals em cascata, portfólio horizontal fixado, timeline desenhada pelo scroll, marquee da stack, header com blur e menu mobile animado. Tudo elegante, performático, acessível (reduced motion) e com cleanup correto.

## Pré-requisitos
- [ ] Sprint 2 concluído e aprovado (PR mergeado, se aplicável). Ler o Registro de execução dele.
- [ ] `git switch main && git pull && git switch -c sprint-3/animacoes`.
- [ ] Ler as regras de animação em `CLAUDE.md` e `docs/brief.md` §5, e o ADR-009.

## Checklist

### Regras transversais
- [ ] Toda animação dentro de `useGSAP(() => {…}, { scope: ref })` com `gsap.matchMedia()` e condições `{ isDesktop: '(min-width: 1024px)', reduceMotion: '(prefers-reduced-motion: reduce)' }`.
- [ ] Com `reduceMotion`: nenhum tween de scroll e tudo visível (`clearProps`).
- [ ] Só `transform`/`opacity` (exceção: `stroke-dashoffset` do hero).
- [ ] Estado inicial escondido aplicado só no cliente (`.js-motion` + `useGSAP`): o HTML pré-renderizado continua visível sem JS.
- [ ] Durações entre 0,6 e 1s, eases de `lib/animation/presets.ts`.
- [ ] `ScrollTrigger.refresh()` depois do carregamento das fontes/imagens (`document.fonts.ready`), se necessário.

### Hero
- [ ] `RossoSymbol` expõe as refs dos dois paths. Para cada um: `getTotalLength()` → `strokeDasharray = len`, `strokeDashoffset = len` → anima até 0 (≈1,6–2s no total, com leve sobreposição entre `rs-r` e `rs-s`). Se a duração passar da regra de 1s, justificar no ADR-009 (é a animação de destaque).
- [ ] CSS: `.js-motion [data-hero-symbol] path { stroke-dashoffset: … }`, ou opacidade 0 até o JS medir, para não haver flash.
- [ ] Depois do desenho: parallax leve com `yPercent` (scrub) enquanto o hero sai da tela.
- [ ] Headline/subtítulo/CTAs: reveal em sequência (fade + `y`).
- [ ] Indicador "Role para explorar": loop sutil (`y`/`opacity`), some ao rolar.

### Reveals
- [ ] Helper reutilizável (`lib/animation/reveal.ts` ou hook `useReveal`) para `[data-reveal]` + stagger de cards: Serviços, Preços, FAQ, Contato e os `SectionHeading`.

### Portfólio
- [ ] Desktop (`isDesktop && !reduceMotion`): pin da seção + `x` do trilho de 0 a `-(scrollWidth - innerWidth)` com scrub; `end` proporcional à largura; `invalidateOnRefresh: true`.
- [ ] Mobile/reduce: lista vertical sem pin (só os reveals).
- [ ] Links "Ver projeto" acessíveis por teclado durante o pin (o foco não pode cair fora da tela sem rolar).

### Como funciona
- [ ] Linha da timeline com `scaleY` de 0 a 1 (`transform-origin: top`) com scrub ao longo da seção; cada etapa ganha destaque (opacidade/cor via classe) quando a linha passa.

### Stack (marquee)
- [ ] CSS `@keyframes` com `translateX(-50%)` sobre a lista duplicada; a cópia com `aria-hidden="true"` e ícones sem foco.
- [ ] `animation-play-state: paused` no hover (opcional) e `animation: none` com reduced motion.
- [ ] Hover dos ícones: `muted` → `brand` (transição de `color`, que não é animação de layout).

### Header e menu
- [ ] Header: fundo `surface` translúcido + `backdrop-blur` quando rolado (transição de `opacity` de uma camada de fundo, não de `background-color` do header).
- [ ] Menu mobile: entrada/saída do painel (`opacity` + `y`/`x`) e itens em stagger; ícone hambúrguer ↔ X animado com `transform`.

### Verificação de qualidade
- [ ] StrictMode em dev: nenhuma animação duplicada nem ScrollTrigger órfão (`ScrollTrigger.getAll().length` estável ao navegar/redimensionar).
- [ ] Redimensionar entre desktop e mobile alterna pin ↔ lista sem quebrar.
- [ ] Performance: gravação no DevTools sem layout thrashing evidente; sem long tasks grandes no carregamento.
- [ ] Sem erros de hidratação.

### Fechamento
- [ ] `npm run build` + `npm run lint` sem erros.
- [ ] Registro de execução, verificação de segredos, lista de commits.

## Arquivos
**Criar:** `src/lib/animation/reveal.ts` (ou `src/hooks/useReveal.ts`), CSS de animação em `src/styles/global.css` (ou `src/styles/animations.css`).
**Atualizar:** `src/components/brand/RossoSymbol.tsx`, `hero/Hero.tsx`, `portfolio/Portfolio.tsx`, `process/Process.tsx`, `stack/StackMarquee.tsx`, `layout/Header.tsx`, `layout/MobileMenu.tsx`, cards e seções com `data-reveal`, `docs/decisions.md` (ajustes do ADR-009), este arquivo.

## Critérios de aceite
- [ ] O símbolo é desenhado ao carregar, sem flash do símbolo completo antes.
- [ ] Os cards entram em cascata ao entrar na tela.
- [ ] Portfólio: rolagem horizontal fixada no desktop; lista vertical no mobile.
- [ ] A linha da timeline acompanha o scroll.
- [ ] O marquee roda infinito sem "pulo" na emenda.
- [ ] Com reduced motion emulado: sem Lenis, sem animações de scroll, todo o conteúdo visível e o marquee parado.
- [ ] Sem JS (DevTools → Disable JavaScript), com o pré-render ativo: todo o conteúdo visível.
- [ ] Build e lint sem erros.

## Commits previstos
```bash
git switch -c sprint-3/animacoes

git add src/components/brand/RossoSymbol.tsx src/components/hero/
git commit -m "feat: anima desenho do símbolo no hero"

git add src/lib/animation/ src/hooks/
git commit -m "feat: adiciona reveal reutilizável"

git add src/components/services/ src/components/pricing/ src/components/faq/ src/components/contact/ src/components/ui/SectionHeading.tsx
git commit -m "feat: aplica reveals nas seções"

git add src/components/portfolio/
git commit -m "feat: adiciona rolagem horizontal no portfólio"

git add src/components/process/
git commit -m "feat: anima linha do tempo com o scroll"

git add src/components/stack/ src/styles/
git commit -m "feat: adiciona marquee da stack"

git add src/components/layout/
git commit -m "feat: anima header e menu mobile"

git add docs/sprints/sprint-3.md docs/decisions.md
git commit -m "docs: registra execução do sprint 3"

git push -u origin sprint-3/animacoes
# depois: abrir o PR sprint-3/animacoes → main
```

## Registro de execução
> Preenchido ao fim do sprint.

- **Data:**
- **Feito:**
- **Ajustes de timing/ease decididos:**
- **Problemas encontrados** (hidratação, StrictMode, pin):
- **Desvios do plano:**
- **Pendências para o próximo sprint:**
- **Build / lint:**
- **URL de preview:**
