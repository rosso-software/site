# Sprint 5 — Polimento e lançamento

## Objetivo
Deixar o site pronto para o público. São três frentes:

- **Visual:** refinamento ("menos cara de IA"), com auditoria por skills de design, animação e mobile, e cards do portfólio bem maiores para as artes do titular.
- **Segurança:** auditoria de segurança e privacidade do formulário e do site publicado.
- **Lançamento:** SEO completo (meta, OG, JSON-LD, sitemap, robots), Lighthouse mobile **≥ 90** nas 4 categorias, testes em dispositivos reais, README final e o domínio `rossosoftware.com` (+ redirect do `www`) apontando para o Worker, **sem tocar nos registros de e-mail**.

O escopo foi ampliado pelo titular em 2026-10-30 e não cabe numa sessão, então o sprint é dividido em duas fases, cada uma com branch, PR e Registro de execução próprios:

| Fase | Escopo | Branch |
|---|---|---|
| **5a** | refinamento visual, portfólio maior, break-ui, auditoria de segurança e privacidade, custos, fluxo de Git | `sprint-5/polimento` |
| **5b** | SEO/OG, Lighthouse, acessibilidade, dispositivos reais, README final, domínio | `sprint-5/lancamento` (da `main` depois do merge da 5a) |

## Regras de uso das skills (pedido do titular)
- **Skills disponíveis** (em `~/.claude/skills` e plugin, fora do repositório): apple-design, emil-design-eng, animate, review-animations, improve-animations, find-animation-opportunities, remove-animations, animation-performance, animation-vocabulary, mobile-native, break-ui, impeccable, design-taste-frontend, frontend-design, shadcn.
  - `review-animations` tem `disable-model-invocation: true`: o roteiro é aplicado **manualmente** a partir do SKILL.md (decisão do titular).
  - `shadcn`: o CLI só roda com versão fixada (quarentena de dependências).
- **Uso:** auditoria, crítica e polimento. **Nunca redesenho da identidade**, que é fixa:
  - preto + carmim;
  - Inter Display nos títulos e Outfit só no logo;
  - minimalismo;
  - hero tipográfico com intro;
  - símbolo vazado.
- **design-taste-frontend:** só como critério de crítica. Proibido trocar a direção visual, adicionar Google Fonts (as fontes são self-hosted) ou usar fotos de acervo externo (as artes são do titular). Todo recurso externo tem de respeitar a CSP.
- **impeccable:** telemetria desligada (`~/.impeccable/config.json` + `DO_NOT_TRACK=1`). `.impeccable/`, `.taste-skill/`, `PRODUCT.md` e `DESIGN.md` estão no `.gitignore`. Sem `init`/`document`: o contexto vem de `docs/brief.md` e `CLAUDE.md`, que continuam sendo a fonte da verdade.
- O Registro de execução cita **qual skill embasou cada decisão**.

## Decisões do titular (2026-10-30)
1. **Cards do portfólio:** largura limitada pela altura da tela (aprovado; detalhes na Etapa 2 da 5a).
2. **Fixture do break-ui** (`dev/worst-case.html` + `src/dev/*`): versionada como teste de regressão, **nunca no build** (fora do `rolldownOptions.input`; conferir que não aparece em `dist/`).
3. **Screenshots antes/depois:** versionadas em `docs/sprints/sprint-5/screens/{antes,depois}/`, WebP q≈70 (removidas em 2026-12-28, antes da publicação do repositório; ficou só a usada no README).
4. **review-animations:** roteiro aplicado manualmente, registrado assim.
5. **Dependabot:** o titular fecha o PR do TypeScript 7 (ADR-002: o typescript-eslint ainda não suporta) e testa o `minor-e-patch` (vite-plugin 1.66) na preview antes da 5b. Na auditoria 3b, conferir se o `npm audit` fica limpo depois desse merge.

## Escolhas da auditoria (titular, 2026-10-31)
- **P1 (itens 1–5): todos.** Item 4 (copy) entregue como **proposta com 2 opções por título/frase**; só é aplicado depois do ok.
- **P2 (itens 6–14): todos.**
- **P3: todos, menos o 19.**
  - **19 (texto de apoio em branco): não.** O cinza fica, para preservar a hierarquia; o tom só muda se algum caso ficar abaixo de AA.
  - **20 (logo grande fechando o footer): sim.** "rosso software" em Outfit, grande e em baixo contraste (discreto, sem competir com o conteúdo), sem animação pesada, com reduced motion e sem scroll horizontal no mobile. **Screenshot da proposta antes de fechar.**
  - **22 (blur do header no Android):** se travar, usar a alternativa documentada (fundo sólido com opacidade no mobile).
- **Ordem:** Etapa 2 → P1 → P2 → P3 → break-ui → screenshots "depois" → segurança/privacidade → custos e Git. No fim, critique do impeccable de novo para comparar com a nota de antes (24/32).

## Proposta de copy (item 4, aguardando ok)
Objetivo: quebrar a fórmula repetida ("Do X ao Y", "X, Y" em todo h2; "do briefing à manutenção" duas vezes) sem inventar promessa nova. Ficam como estão: h1 e subtítulo do hero e o título do contato (escolhidos no brief). Títulos com até ~45 caracteres, para caberem em 2 linhas a 72px.

| # | Onde (arquivo) | Atual | Opção A | Opção B |
|---|---|---|---|---|
| 1 | Serviços, h2 (`sections.ts`) | Do site ao sistema, feito sob medida. | Três serviços, um objetivo: vender mais. | O que a Rosso faz pela sua empresa. |
| 2 | Portfólio, h2 | Do layout ao código, cada detalhe pensado. | Trabalhos recentes, reais e conceituais. | Alguns projetos, de perto. |
| 3 | Como funciona, h2 | Do briefing à entrega, sem surpresa. | Quatro etapas, nenhuma surpresa. | Você aprova cada passo antes do próximo. |
| 3b | Como funciona, intro (acompanha o 3) | Quatro etapas claras, com você acompanhando e aprovando cada uma. | (com A) Você acompanha e aprova cada uma antes de seguirmos. | (com B) São quatro etapas, com prazo e valor combinados antes de começar. |
| 4 | Preços, h2 | Preços claros, sem letra miúda. | Quanto custa, sem rodeio. | Valores na mesa desde o começo. |
| 5 | FAQ, h2 | Dúvidas comuns, respostas diretas. | Perguntas que sempre aparecem. | Antes de chamar, veja se a resposta está aqui. |
| 6 | Footer, frase (`site.ts`) | Sites, sistemas e automações sob medida, do briefing à manutenção. | Sites, sistemas e automações, com preço claro e suporte depois da entrega. | Desenvolvimento web com preço claro e suporte contínuo. |
| 7 | Preços, subtítulo da Landing Page (`pricing.ts`, hoje vazio; alinha com os outros cards) | — | página única | site de uma página |
| 8 | Preços, subtítulo da Automação (hoje vazio) | — | WhatsApp e integrações | fluxos com n8n |

---

# Fase 5a — Visual, portfólio e auditorias

## Pré-requisitos (5a)
- [x] Sprint 4 concluído e aprovado. Registro de execução lido.
- [x] `git switch main && git pull && git switch -c sprint-5/polimento` (rodado pelo titular).
- [x] **Deploy inicial feito** (pendência desde o Sprint 1): `https://rosso-site.rosso-software.workers.dev` responde 200 com CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy e `X-Robots-Tag: noindex, nofollow` (`curl -I` em 2026-10-30).
- [ ] **Do titular:** URL de preview da branch `sprint-5/polimento` (depois do push), para a auditoria 3b.
- [ ] **Do titular:** nota do securityheaders.com (produção e preview).
- [ ] (Opcional) Artes reais dos projetos em `src/assets/projects/<slug>.png`, 2000×1250 (ver README, "Artes do portfólio").

## Checklist (5a)

### Passo 0: documentação
- [x] Este arquivo reescrito com o pedido do titular e a divisão 5a/5b.
- [x] `.gitignore`: `.impeccable/`, `.taste-skill/`, `PRODUCT.md`, `DESIGN.md`.

### Etapa 1: auditoria (sem corrigir)
- [x] Screenshots "antes" de cada seção (hero, serviços, portfólio, como funciona, preços, FAQ, contato, footer, `/privacidade`, 404) em **1440×900** e **390×844**, mais a intro e o menu mobile aberto. Playwright fora do repo, contra o `npm run preview`.
- [x] **impeccable `critique` + `audit`** (prioridades P0–P3). No mínimo:
  - cards e seções com a mesma estrutura repetida, sem hierarquia;
  - ritmo vertical uniforme demais entre seções;
  - bordas arredondadas, sombras e gradientes genéricos;
  - pouco contraste de escala tipográfica;
  - textos genéricos de marketing;
  - microinterações ausentes ou exageradas (hover, foco, active);
  - excesso de centralização;
  - acabamento: alinhamento óptico, espaçamentos, áreas de toque no mobile, safe areas, `100vh`.
- [x] **improve-animations + animation-performance** (+ roteiro do review-animations, manual).
- [x] **mobile-native** (toque, `100vh`, safe areas, tap highlight, hover pegajoso, zoom em input).
- [x] **emil-design-eng / apple-design / design-taste-frontend** como critério de crítica.
- [x] ⏸ **Lista priorizada P0–P3** entregue ao titular (2026-10-30, ver Registro). **Aguardando** a escolha do que entra.

### Etapa 2: cards do portfólio maiores
- [x] **Desktop (pin horizontal):** largura `min(76vw, (100svh − header − folga) × 1,6)` (alvo ~76vw, limitado pela altura para o card inteiro caber na tela fixada; ~992px a 1440×900).
  - Imagem 16:10 dominante e faixa compacta abaixo: categoria, nome, descrição, tags, "Projeto conceito", "Ver projeto".
  - "Projeto conceito" sai de cima da imagem e vai para a faixa (sempre visível, sem cobrir a arte).
  - Sem degradê sobre a imagem.
- [x] **Trilho sangrando até a borda direita da viewport:** o primeiro card alinha com a coluna do título; contador e barra continuam na coluna.
- [x] **Pin recalculado:** distância, contador 01/04, barra de progresso, guarda de distância ≤ 0 (sem pin com 1 projeto), `focusin` → `scrollTo`.
- [x] **Mobile e tablet (< 1024):** coluna única, largura total do container, imagem grande no topo. **Reduced motion no desktop:** coluna única de cards grandes.
- [x] **Imagens:**
  - vite-imagetools com larguras `480;800;1200;1600;2000` (AVIF/WebP);
  - `sizes` refeito;
  - no celular continua no máximo 1200;
  - placeholders em 2000×1250.
- [x] **README:** seção "Artes do portfólio" (2000×1250 px, 16:10, formato e peso máximo, margem de segurança, nome do arquivo).

### Etapa 3: correções por prioridade
- [x] P1, P2 e P3 escolhidos, dentro das regras de animação, performance e acessibilidade do `CLAUDE.md` (ver Registro).
- [x] Copy do item 4 aplicada (escolhas do titular, com 2 ajustes depois das capturas). Logo do footer (item 20) testado e descartado.

### Etapa 4: break-ui
- [x] Fixture de pior caso (portfólio, preços, formulário): nomes e textos longos, muitas tags, sem URL, 1 projeto, 9 projetos, preço longo, erros longos, e-mail sem quebra, emoji e texto não latino.
- [x] Toggle "Demo / Pior caso / 1 projeto / 9 projetos" em `dev/worst-case.html` (só no dev).
- [x] Relatório do que quebrou, as correções e a fixture versionada.

### Etapa 5: screenshots "depois"
- [x] Mesmas capturas da Etapa 1, em `docs/sprints/sprint-5/screens/depois/`, referenciadas no Registro (removidas em 2026-12-28, antes da publicação do repositório, exceto a do README).

### Etapa 6: segurança e privacidade (sem enviar nenhum e-mail)
**3a. Formulário:** os dados digitados só podem ir para o `POST /api/contact`.
- [x] Revisão de código (front e Worker): valores dos campos fora de `localStorage`, `sessionStorage`, cookies, URL e console.
- [x] Nenhum script de terceiros acessa o formulário; o único terceiro é o Turnstile, que recebe só o próprio token.
- [x] Playwright com interceptação de rede:
  - dados fictícios;
  - `route.abort()` no `POST /api/contact`, registrado antes de abrir a página (nada é enviado);
  - lista de todas as requisições;
  - segunda barreira: chave falsa do Resend no preview.
  - Esperado: dados só no corpo da requisição ao próprio host; nenhuma requisição externa com os valores.
- [x] CSP bloqueia conexões para outros domínios (`connect-src 'self'`, teste com `fetch` externo) e o console fica sem violações.

**3b. Site publicado** (produção em `rosso-site.rosso-software.workers.dev` e a preview da branch):
- [x] (produção; preview depois do push) `curl -I` em `/`, `/privacidade`, uma 404 e `/api/health`: CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy e `X-Robots-Tag: noindex, nofollow`.
- [x] Baixar os assets JS/CSS publicados e rodar a mesma verificação do `check:secrets` contra eles (`check-secrets.ts --dir <pasta>`).
- [x] Endpoint: sem `Origin` → 403; `Origin` estranho → 403; `GET` → 405; nenhuma resposta com `Access-Control-Allow-Origin`.
- [ ] `npm audit` depois do merge do Dependabot (vite-plugin 1.66).
- [ ] **Titular:** nota no securityheaders.com (registrar o resultado informado).

**3c.**
- [x] Relatório curto no Registro ("o que foi verificado, como, resultado") e atualização do ADR-019.

### Etapa 7: custos e fluxo de Git
- [x] Confirmar na documentação atual da Cloudflare se Rate Limiting do Workers, Turnstile, Workers Builds e Worker Previews custam algo no plano gratuito; registrar com o link da fonte em `docs/decisions.md` (ADR-007).
- [x] **Fluxo de Git (ADR-015 + `CLAUDE.md`):**
  - "Rebase and merge" no GitHub (sem squash);
  - depois do merge, a branch é apagada (GitHub + `git branch -D` local) e a próxima nasce da `main` atualizada;
  - descrição do PR em markdown direto no chat em todo fechamento.

### Fechamento (5a)
- [x] `npm run build` (inclui `check:secrets`), `npm run lint`, `npm test` sem erros; `npm audit` registrado.
- [x] Registro de execução (com a skill de cada decisão), `docs/decisions.md` e `CLAUDE.md` atualizados.
- [ ] Verificação de segredos, lista de commits e descrição do PR no chat.

## Critérios de aceite (5a)
- [x] Lista P0–P3 entregue e os itens escolhidos pelo titular corrigidos, sem quebrar as regras de animação, performance e acessibilidade.
- [x] Portfólio: cards grandes no desktop (pin sem cortar o card, contador e barra corretos, sem pin quando cabe), coluna única no mobile, sem CLS, celular baixando no máximo a variante 1200.
- [x] break-ui rodado no portfólio, nos preços e no formulário, com as quebras corrigidas e a fixture fora do build.
- [ ] Auditoria de segurança 3a/3b concluída, sem nenhum e-mail enviado, com o relatório e o ADR-019 atualizados.
- [x] Custos e fluxo de Git documentados.
- [ ] Build, lint e testes sem erros; nenhum segredo commitado.

## Commits previstos (5a)
Feitos pelo titular, nesta ordem:

```bash
git add .gitignore
git commit -m "chore: ignora saídas das skills de design"

git add src/data/services.ts src/data/pricing.ts src/data/contact.ts src/data/hero.ts src/lib/contact/schema.ts tests/contact-schema.test.ts index.html
git commit -m "feat: remove o serviço de automação"

git add src/data/sections.ts src/data/site.ts
git commit -m "feat: revisa os textos das seções"

git add src/styles/global.css src/components/ui/Section.tsx src/components/ui/SectionHeading.tsx src/components/ui/Button.tsx src/components/ui/dialog.tsx src/components/hero/Hero.tsx src/components/layout/MobileMenu.tsx src/components/layout/Footer.tsx src/components/process/Process.tsx src/components/faq/Faq.tsx src/privacy/PrivacyPage.tsx
git commit -m "feat: refina layout, tipografia e feedback de toque"

git add src/components/services
git commit -m "feat: troca os cards de serviços por lista editorial"

git add src/components/pricing
git commit -m "feat: reorganiza os preços em três colunas"

git add src/components/portfolio src/components/ui/Tag.tsx src/data/projects.ts src/assets/projects imagetools.config.ts
git commit -m "feat: refaz os cards do portfólio"

git add src/components/contact
git commit -m "fix: ajusta o formulário em telas estreitas"

git add dev src/dev
git commit -m "test: adiciona dados de pior caso para o break-ui"

git add scripts/check-secrets.ts
git commit -m "chore: permite checar segredos em outra pasta"

git add README.md CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-5.md docs/sprints/sprint-5
git commit -m "docs: registra execução do sprint 5a"

git push -u origin sprint-5/polimento
# PR sprint-5/polimento → main, "Rebase and merge"; depois apagar a branch (GitHub + git branch -D sprint-5/polimento)
```

## Registro de execução (5a)
> Preenchido ao fim da fase.

- **Data:** 2026-10-30 a 2026-10-31
- **Feito:** Passo 0; Etapa 1 (auditoria); Etapa 2 (portfólio, refeito na 2ª rodada com o card único); Etapa 3 (P1, P2 e P3 escolhidos, copy aplicada, item 20 descartado); remoção da automação (ADR-020); Etapa 4 (break-ui, duas rodadas); Etapa 5 (capturas "depois"); Etapa 6 (segurança 3a e 3b em produção); Etapa 7 (custos e Git); páginas de case registradas (ADR-021); critique final.
- **Auditoria (P0–P3) e skills usadas** (Etapa 1, 2026-10-30):
  - **Como:** `npm run preview` + Playwright 1.64.1 (scratchpad, fora do repo), 1440×900 e 390×844, intro pulada, rolagem com a roda; capturas "antes" em `screens/antes/` (removidas em 2026-12-28, antes da publicação do repositório). Console sem erros. impeccable `critique` em contexto único (sem subagentes; snapshot em `.impeccable/`, ignorado pelo git), nota 24/32 (heurísticas 7 e 10 n/a) e detector rodado no código e nas páginas. improve-animations, animation-performance e o roteiro do review-animations (aplicado manualmente). mobile-native. emil-design-eng, apple-design e design-taste-frontend só como critério.
  - **Não se aplica (identidade fixa, brief + ADR-018):** numeração "01 · Seção", eyebrow do hero, palavra em itálico carmim no h1, grade de linhas do hero, blur do header. O taste-skill e o detector apontam esses itens como "cara de IA", mas eles são decisões do titular; o h1 grande também é por design.
  - **Funciona bem:** composição alinhada à esquerda (sem excesso de centralização), sem sombras nem degradês, contraste AA, motor de animação correto (gate, só transform/opacity, traços pausados fora da tela), form acessível com inputs de 16px, `svh` no hero e `dvh` no menu.

  | # | P | Achado | Onde | Skill | Correção proposta |
  |---|---|---|---|---|---|
  | 1 | P1 | Cards repetidos sem hierarquia: 3 iguais em serviços, 4 em preços, 2 no contato | `ServiceCard.tsx:12`, `Services.tsx:10`, `PricingCard.tsx:24`, `Contact.tsx:37` | impeccable critique; taste ("sem fileira de cards iguais") | Serviços como lista editorial (número + título grandes, descrição e itens ao lado, sem caixa); preços continuam em cards (é comparação), com o destaque ganhando peso e não só borda |
  | 2 | P1 | Escala tipográfica com pouco contraste (h2 48px, h3 24px, ~10 tamanhos) | `SectionHeading.tsx:19`, `PricingCard.tsx:92` | taste (leis de tipo), apple-design §15 | h2 fluido maior (até ~72px), menos tamanhos intermediários, preços maiores |
  | 3 | P1 | Ritmo vertical uniforme: toda seção `py-24 sm:py-32` + `border-t` + o mesmo bloco de título | `Section.tsx:31-33` | impeccable layout; taste ("cada seção com composição própria") | Espaçamento e borda por seção; título ao lado do conteúdo no desktop em algumas seções |
  | 4 | P1 | Copy em fórmula: "Do X ao Y" no h1 e em 3 h2; "do briefing à manutenção" no hero e no footer; frases genéricas | `data/sections.ts`, `data/hero.ts`, `data/site.ts:45` | impeccable clarify; taste (copy) | Novos títulos propostos para aprovação (nada muda sem o ok) |
  | 5 | P1 | Sem feedback de toque: nenhum `:active`, tap highlight padrão no Android/iOS | `Button.tsx:34`, `global.css:142` | emil-design-eng (`scale(0.97)`), mobile-native §2/§5 | `active:scale-[0.97]` (150ms ease-out, sem escala com reduced motion), `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation` |
  | 6 | P2 | Raios genéricos e misturados (2xl, full, lg, md) | Button, Badge, Tag, cards, inputs | taste (raio decidido uma vez) | Escala de raio única; mídia do portfólio com cantos retos |
  | 7 | P2 | Hover em card não clicável sugere link | `ServiceCard.tsx:12` | impeccable (affordance); review-animations nº 1 | Tirar o hover |
  | 8 | P2 | Metade direita vazia no desktop (processo, FAQ) | `Process.tsx:85`, `Faq.tsx:15` | taste (sem seção espremida de um lado) | Duas colunas no `lg`: título fixo à esquerda, conteúdo à direita |
  | 9 | P2 | Preços: aviso em pílula quebra em 2 linhas no mobile; duas pílulas coladas; linha vazia nos cards sem subtítulo | `Pricing.tsx:13`, `PricingCard.tsx:28,36` | impeccable audit | Aviso como linha de texto, mais respiro, linha vazia colapsada |
  | 10 | P2 | Áreas de toque < 44px: hambúrguer (40px), links do footer, "Ver projeto" | `MobileMenu.tsx:74,94`, `Footer.tsx:25,37,50`, `ProjectCard.tsx:46` | mobile-native; impeccable audit | Área mínima de 44px (padding/margem negativa) |
  | 11 | P2 | Linha da faixa inferior do footer mais larga que a coluna (~33px de cada lado) | `Footer.tsx:48` | impeccable polish | Borda numa div interna |
  | 12 | P2 | Reveal igual em tudo: cada título vira 3 reveals, todos com fade + 24px | `SectionHeading.tsx:13,17,24` | improve-animations (coesão); review-animations nº 10 | Título entra como um bloco; stagger só em listas |
  | 13 | P2 | Card do WhatsApp começa por parágrafo cinza antes do título | `Contact.tsx:39-41` | impeccable critique (hierarquia) | Título primeiro |
  | 14 | P2 | Privacidade com ~89 caracteres por linha e palavras sozinhas na última linha | `PrivacyPage.tsx` | detector do impeccable | `max-w-[65ch]` e `text-pretty` |
  | 15 | P3 | Eyebrow do hero (tracking 0,2em) quebra em 2 linhas a 390 | `Hero.tsx:91` | detector; apple-design §15 | Tracking menor no mobile (eyebrow fica, é do brief) |
  | 16 | P3 | Pulso do "Role para explorar" continua rodando depois de sumir | `Hero.tsx:54-65` | animation-performance | Pausar fora do hero |
  | 17 | P3 | Menu mobile lento para abrir (painel 450ms + itens 500ms com atraso) | `global.css:76,106` | improve-animations (duração) | ~300/350ms |
  | 18 | P3 | Mesmo tracking (-0,025em) em todos os títulos, inclusive h3 de 20–24px | `global.css:61` | apple-design §15 | Tracking menor nos h3 |
  | 19 | P3 | Textos de apoio todos em cinza | descrições | taste ("texto corrido na tinta cheia") | Avaliar `fg` nas descrições principais (decisão do titular) |
  | 20 | P3 | Footer sem "fechamento" | `Footer.tsx` | taste (lei do footer) | Logo grande fechando a página (decisão do titular) |
  | 21 | P3 | Controles sem `user-select: none` | `global.css` | mobile-native §8 | Só em botões/controles |
  | 22 | P3 | Blur do header durante o scroll no Android | `Header.tsx:24` | animation-performance; ADR-009 | Teste em aparelho; alternativa sem blur já combinada |

  - **Revisado sem mudança:** o `power2.in` no desfazer do traço da intro (`IntroOverlay.tsx:79`) é a saída de um momento de marca antes da cortina (ADR-018), não UI; fica como está, para conferir em câmera lenta.
  - **Portfólio:** coberto pela Etapa 2 (já aprovada). A decisão de raio (item 6) vale também para os cards dele.
- **Itens corrigidos (com a skill de cada decisão):**

  | # | Correção | Arquivos | Skill |
  |---|---|---|---|
  | 1 | Serviços viram lista editorial (número e título grandes, descrição e itens ao lado, sem caixa nem hover); cartão de preço em destaque ganha fundo, os outros só contorno; WhatsApp do contato vira bloco com filete carmim (não um segundo card) | `services/ServiceItem.tsx` (substitui `ServiceCard.tsx`), `PricingCard.tsx`, `Contact.tsx` | impeccable critique; design-taste-frontend ("sem fileira de cards iguais") |
  | 2 | h2 fluido até 72px (56px nas seções `split`), preços em 48px | `SectionHeading.tsx`, `PricingCard.tsx` | design-taste-frontend (leis de tipo); apple-design §15 |
  | 3 | `Section` com `spacing`/`divider`/`layout`; ritmo alternado: serviços `loose` sem filete, portfólio com filete, processo `split`, preços `loose` com filete, FAQ `split compact`, contato `loose` com filete | `ui/Section.tsx` e seções | impeccable layout; design-taste-frontend |
  | 4 | Copy aplicada com as escolhas do titular (1B, 2A, 3B, 3bB, 5B, 7B; 8 descartado com a saída da automação). Ajustes do titular depois das capturas: o h2 de Preços (4A, "Quanto custa, sem rodeio.") virou "Quanto custa cada projeto." (o "sem rodeio" soava gerado por IA) e a frase do footer (6B) virou "Sites, sistemas e apps. Feitos do jeito certo.", texto do titular | `data/sections.ts`, `data/site.ts`, `data/pricing.ts` | impeccable clarify |
  | 5 | `active:scale-[0.97]` + cor mais escura no toque (sem escala com reduced motion), `select-none`; tap highlight transparente e `touch-action: manipulation`; `--ease-out` forte | `ui/Button.tsx`, `global.css` | emil-design-eng; mobile-native §2/§5; improve-animations (easing) |
  | 6 | Escala de raio: pílula (ações/etiquetas), 6px (contêineres/campos/tags), mídia reta | cards, form, esqueleto, dialog, privacidade | design-taste-frontend (raio decidido uma vez) |
  | 7 | Sem hover nos serviços (não são links) | `ServiceItem.tsx` | impeccable; review-animations nº 1 (manual) |
  | 8 | Processo e FAQ em duas colunas no desktop (título fixo à esquerda) | `Process.tsx`, `Faq.tsx`, `Section.tsx` | design-taste-frontend (sem metade vazia) |
  | 9 | Aviso de preços como linha de texto; mais respiro até o selo; botão do plano quebra linha; grade `grid-cols-1` | `Pricing.tsx`, `PricingCard.tsx` | impeccable audit; break-ui |
  | 10 | Hambúrguer e fechar com 44px (com margem negativa para o ícone alinhar na coluna); links do footer e "Ver projeto" com 44px de altura | `MobileMenu.tsx`, `Footer.tsx`, `ProjectCard.tsx` | mobile-native; impeccable audit; apple-design (alinhamento óptico) |
  | 11 | Linha da faixa inferior do footer na largura da coluna | `Footer.tsx` | impeccable polish |
  | 12 | Título da seção entra como um bloco | `SectionHeading.tsx` | improve-animations (coesão); review-animations nº 10 |
  | 13 | WhatsApp: título primeiro, depois texto e botão | `Contact.tsx` | impeccable critique |
  | 14 | Privacidade com medida de ~76 caracteres (`58ch`) e `text-pretty` | `PrivacyPage.tsx` | detector do impeccable |
  | 15 | Eyebrow do hero com tracking 0,14em no mobile e `text-balance` | `Hero.tsx` | apple-design §15 |
  | 16 | Pulso da dica de scroll pausa quando ela some | `Hero.tsx` | animation-performance |
  | 17 | Menu mobile: ~860ms → ~590ms até o último item | `MobileMenu.tsx`, `global.css` | improve-animations (duração) |
  | 18 | `--tracking-heading` (-0,015em) nos títulos de 20–24px | `global.css`, `PricingCard`, `Process`, `ProjectCard` | apple-design §15 |
  | 19 | **Não feito** (decisão do titular): o cinza dos textos de apoio fica | — | — |
  | 20 | **Testado e descartado** por decisão de design do titular: o logo grande de fechamento (Outfit, cor `border`, tamanho em `cqi`) foi implementado e mostrado em captura, e o titular reprovou. Footer voltou ao estado anterior, mantendo os itens 10 e 11, com espaçamento mais justo no mobile (gap de 40 para 16px e a folga do link de 44px compensada) | `Footer.tsx` | design-taste-frontend (lei do footer) |
  | 21 | `user-select: none` em `button`/`summary`/`[role=button]` (links em texto continuam selecionáveis) | `global.css` | mobile-native §8 |
  | 22 | Blur do header: depende do teste em Android (pendência do titular); se travar, alternativa do ADR-009 | — | animation-performance |
  | — | Seta do "Ver projeto" avança 2px no hover (só com mouse, 200ms, sem movimento com reduced motion) | `ProjectCard.tsx` | emil-design-eng (microinteração) |

- **Portfólio, layout final (2026-10-31):** o layout anterior (informação embaixo em duas colunas, ou ao lado em telas ≥ 17:10) foi **descartado** pelo titular: a informação ficava desconectada da imagem e o card mudava entre telas. Novo card (referência de estrutura: lecdt.com, sem nenhum asset ou texto de lá): bloco único com borda e `rounded-md`, imagem full-bleed no topo, número "01" no canto superior esquerdo e "Projeto conceito" no direito, faixa de informação dentro do card (nome + categoria em pílula, descrição em 1 linha no pin por `line-clamp`, botão circular com seta só com destino), sem tags de stack (ficam no data). Clique no card inteiro quando há destino (`href`, senão `url`; campo `href` novo, ADR-021).
  - **Telas baixas (aprovado a+b+c):** imagem 16:9 no pin (corta 5% em cima e 5% embaixo da arte 16:10: **a margem de segurança de 5% em cima e embaixo passa a ser obrigatória**, registrado no brief e no README), faixa compacta, menos respiro em volta do pin.
  - **Medidas (Playwright, dados reais):** 1366×640 → 725px (53vw), base do pin 623 de 640; 1440×900 → 1094px (76vw), 858 de 900; 1536×730 → 885px (58vw), 713 de 730; 1920×950 → 1276px (66vw), 933 de 950; 1280×700 → 832px; 1024×768 → 778px; 390 → largura total, sem pin.
  - **Placeholders** refeitos sem a "moldura de navegador" desenhada (fundo escuro, nome e um traço carmim), já no estilo da arte final.
- **Portfólio, 1ª versão (descartada; medidas antigas para histórico):**
  - **Layout:** imagem 16:10 com cantos retos e informações abaixo (categoria + "Projeto conceito" numa linha, nome, "Ver projeto", descrição, tags). Em telas ≥ 17:10, coluna de informação ao lado da imagem (**desvio do plano**, ver Desvios). Trilho sangra até a borda direita; 6rem entre cards.
  - **Largura do card / base do pin (Playwright, dados reais):** 1440×900 → 877px, base 861 de 900; 1024×768 → 666px, 729 de 768; 1366×640 → 1070px (78vw), 615 de 640; 1536×730 → 1214px (79vw), 705 de 730; 1440×800 → 1181px (82vw); 1920×950 → 1566px (82vw), 925 de 950; 2560×1300 → 2099px. Contador 01→04 e barra 0→1 corretos; sem pin com 1 projeto; Tab no "Ver projeto" leva o card para a tela (1440×900 e 1366×640).
  - **Imagens:** 390@3x → 1200; 768@2x → 1600; 1440@1x → 1200; 1440@2x → 2000. Placeholders refeitos em 2000×1250. README com a seção "Artes do portfólio".

- **break-ui** (`dev/worst-case.html`, toggle Demo / Pior caso / 1 projeto / 9 projetos; dados em `src/dev/fixtures.ts`, fora do build: conferido que nada de `src/dev` aparece em `dist/`):

  | # | Gravidade | Campo | Pior caso | O que aconteceu | Correção |
  |---|---|---|---|---|---|
  | 1 | Quebrado | `ctaLabel` (preços) | "Consultar disponibilidade para o próximo trimestre" | Botão `whitespace-nowrap` alargava o card: 71px de scroll horizontal a 390, 141px a 320 | Botão do plano quebra linha; grade `grid-cols-1` (`PricingCard.tsx`, `Pricing.tsx`) |
  | 2 | Quebrado | `name`/`category`/`description` (portfólio) | nome de 51 caracteres, categoria de 80, descrição de 260, 9 tags | A base do card fixado saía da tela (973 de 900 a 1440; 712 de 640 a 1366; 865 de 768 a 1024) | Só no pin: nome em 2 linhas, categoria em 1, descrição em 3 (texto completo no `title`); "Ver projeto" sob o nome; categoria e etiqueta na mesma linha. Agora: 887/900, 614/640, 755/768 |
  | 3 | Quebrado | Turnstile (form) | tela de 320–375px | Widget flexível tem no mínimo 300px e estourava a página | `compact` (150×140) abaixo de 300px de largura útil, com a altura reservada por container query no esqueleto e no widget (sem CLS) |
  | 4 | Frágil | conteúdo do portfólio | — | Sem limite de tamanho (dados editados pelo titular) | Limites recomendados no README: nome ~30, categoria ~40, descrição ~140 caracteres, até 6 tecnologias |

  - **Segurou:** 1 projeto (sem pin), 9 projetos (contador de 2 dígitos, distância longa), projeto sem URL, nome de 2 letras, emoji no nome, preço de 6 dígitos (`R$ 125.000`), plano sem mensalidade (nota longa), número ímpar de planos, zoom de 200% (cai no layout mobile), form com nome de 69 caracteres, e-mail de 64 sem quebra, mensagem de 2000 caracteres e todos os erros de validação a 320/390/1440 (sem scroll horizontal; `maxLength` igual ao schema). Nenhum POST saiu (abortado no teste).

- **Screenshots:** `docs/sprints/sprint-5/screens/antes/` e `screens/depois/` (27 + 27 WebP q70, 1440×900 e 390×844: intro, hero, cada seção, pin do portfólio, menu mobile, privacidade e 404; ~3,2 MB no total). Em 2026-12-28, antes da publicação do repositório, 53 foram removidas; ficou só `screens/depois/1440-01-hero-viewport.webp`, usada no README.
- **Critique final (impeccable, contexto único):** **24/32 → 27/32** (Linguagem 3→4, Consistência 3→4, Estética 2→3; heurísticas 7 e 10 n/a). Detector: de 18 achados para 4 (eyebrow do hero e da 404 e h1 grande, que são identidade fixa, e uma palavra sozinha na última linha da privacidade a 390).
- **break-ui, 2ª rodada (layout final do portfólio e preços com 3 planos):**

  | # | Gravidade | Campo | Pior caso | O que aconteceu | Correção |
  |---|---|---|---|---|---|
  | 5 | Quebrado | `category` (portfólio) | categoria de 80 caracteres | A pílula (sem quebra) tomava a linha: no pin o nome sumia; em 320–390 o card crescia para 730px | Nome com até 60% da linha no pin; pílula com reticências (texto inteiro no DOM); trilho com `grid-cols-1` (`minmax(0,1fr)`) |
  | 6 | Feio | lista com 1 projeto | card de 76vw numa coluna 6px mais estreita | Pin criado para rolar 6px | Pin só com distância > 64px (`MIN_TRAVEL`) |
  | 7 | Feio | `badge` (preços) | "Mais procurado pelos clientes" a 320 | Pílula de 2 linhas por cima do título | Uma linha com reticências |
  | 8 | Quebrado | `price` (preços) | `R$ 125.000` a 320 | Passava da borda do card | 36px abaixo de `sm` (48px acima), padding menor no celular; número nunca é cortado |

  - **Segurou:** pin inteiro no pior caso em 1366×640 (623/640), 1440×900 (858/900) e 1024×768 (702/768); nenhum card estoura em 320/390/768/1024/1440; descrição em 3 linhas no mobile e 1 no pin; 9 projetos; zoom de 200%.
- **Segurança e privacidade (3a/3b)** (o que foi verificado / como / resultado; detalhes no ADR-019):
  - **Valores do form só no `POST /api/contact`:** revisão de código (front e Worker) + Playwright com `route.abort()` e chave falsa do Resend no `dist/` local → só no corpo do POST ao próprio host; nada em URL, cabeçalho, storage, cookie ou requisição externa (4 requisições ao Turnstile, sem os valores). **Endurecimento:** `method="post" action="/api/contact"` no `<form>`.
  - **CSP:** `fetch` para outro domínio bloqueado (`connect-src 'self'`); sem outras violações no console (intro, scroll, Turnstile, envio abortado).
  - **Produção, cabeçalhos:** `curl -I` em `/`, `/privacidade`, `/nao-existe` (404) e API → CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy e `X-Robots-Tag: noindex, nofollow` em todas.
  - **Produção, assets:** HTML, JS (com o chunk do form) e CSS baixados → `check-secrets.ts --dir` sem chave do Resend; um único `0x4…`, a site key pública (retorno da função que a lê). **Titular:** conferir que a site key do painel termina em `Qhc8`.
  - **Produção, endpoint:** sem `Origin` → 403; `https://evil.example` → 403; `rossosoftware.com.evil.example` → 403; `GET`/`OPTIONS` → 405 + `Allow: POST`; nenhum `Access-Control-*`.
  - **Preview da branch:** depende do push (titular informa a URL); repito os mesmos `curl` nela.
  - **`npm audit`:** produção 0; dev 17 (16 moderadas, 1 alta: `minimatch` na cadeia do ESLint, `undici` no vite-plugin 1.65). Reconfirmar depois do merge do Dependabot.
  - **securityheaders.com:** aguardando a nota do titular.

- **Custos (Cloudflare, plano gratuito):** no ADR-007, com links: Turnstile grátis (20 widgets, 10 hostnames, desafios ilimitados); Workers Builds com 3.000 min/mês e 1 build por vez; Previews sem preço citado (100 por Worker); Workers Free com 100 mil req/dia, assets estáticos grátis e ilimitados. **Lacuna:** a doc não cita preço do binding de rate limit nem se as previews contam no limite diário.
- **Desvios do plano:**
  - **Automação saiu do escopo** (decisão do titular, ADR-020): serviço, plano, opção do form (enum do Zod e teste), eyebrow, `<title>`, `meta description`, intro de Serviços e frase do footer. Ocorrências levantadas antes e aprovadas. Preços em 3 colunas a partir de `lg` com o destaque no meio, 1 coluna abaixo.
  - **Item 20 (logo grande no footer)** testado e descartado (ver tabela).
  - **Páginas de case** registradas como ADR-021 (proposta, futuro) e no backlog do `CLAUDE.md` ("Ideias futuras"); só o campo `href` foi preparado.
  - **(Descartado depois, ver Portfólio, layout final.)** **Informação ao lado da imagem em telas largas:** o plano (aprovado) era informação abaixo. Com ela embaixo, o limite de altura deixaria o card com ~45vw nas janelas de notebook (1366×650, 1536×730), sem ganho sobre o card antigo. Em proporção ≥ 17:10 a informação vai para o lado e o card chega a 78–82vw. Nas telas mais quadradas (1440×900, 1024×768) continua embaixo. Reversível trocando a variante `pin-wide`.
  - **Limite de linhas no card fixado** (break-ui): necessário para o pin caber com textos longos; texto completo no `title` e inteiro no mobile/reduced motion.
  - **Turnstile `compact`** em formulários com menos de 300px de largura útil (achado do break-ui).
  - **Screenshots "depois" e critique final** depois do ok da copy e do footer, para não capturar duas vezes.
- **Pendências para a 5b:**
  - **Titular:** URL da preview (repito a 3b nela), nota do securityheaders.com, conferir a site key `…Qhc8` no painel, teste em Android (blur do header, item 22) e iPhone, merge do Dependabot `minor-e-patch` e fechar o do TypeScript 7.
  - **Artes finais** do portfólio (2000×1250, margem de 5% obrigatória em cima e embaixo) e exportações do Figma (favicons, OG).
  - **5b:** SEO/OG, Lighthouse, acessibilidade, README final, domínio (bloqueado até a revisão da privacidade).
- **Build / lint / testes / npm audit:**
  - `npm run build`: OK; `mount` 147,8 KB gzip (igual ao Sprint 4), `main` 18,2 KB gzip (antes 17,2: `Section` com layouts e o card novo), `ContactForm` 25,9 KB gzip; `check:secrets` sem segredos; nada de `src/dev` em `dist/`.
  - `npm run lint`: ESLint, `tsc -b` e Prettier sem erros. `npm test`: 6 arquivos, 94 testes (o teste do tipo de projeto agora recusa `automacao`).
  - `npm audit`: produção 0; dev 17 (ver Segurança), esperando o Dependabot.
- **URL de preview:** aguardando o push da branch.

---

# Fase 5b — SEO, Lighthouse, acessibilidade, README e domínio (preparação)

Escopo pedido pelo titular em 2026-10-31: SEO técnico, Lighthouse mobile ≥ 90 nas 4 categorias, acessibilidade com teste automatizado, README final e **só a preparação** do domínio (bloqueado até a revisão profissional da política de privacidade). Plano aprovado com 8 ajustes do titular (2026-11-01), listados no Registro.

## Pré-requisitos (5b)
- [x] 5a mergeada na `main` ("Rebase and merge"); branch `sprint-5/lancamento` criada da `main` atualizada (a local `sprint-5b/lancamento`, idêntica à `main` e nunca enviada, foi renomeada).
- [x] Dependabot #5 (`minor-e-patch`, typescript-eslint 8.72.1) mergeado pelo titular; branch rebaseada sobre ele (`bd7cac9`). #6 (TypeScript 7) ignorado e fechado.
- [x] `public/og-image.png` (1200×630) e `public/logo-light.png` (512×512) exportados do Figma pelo titular.
- [ ] Favicons finais (`favicon-32.png`, `apple-touch-icon.png`, `icon-512.png`): continuam os provisórios.
- [ ] (Opcional) URLs de Instagram, LinkedIn e GitHub para `site.social` e `seo.sameAs`.
- [ ] 🔒 Revisão profissional da política de privacidade (condição do lançamento).

## Checklist (5b)

### SEO (ADR-022)
- [x] URL canônica só em `site.url`; metadados por página em `src/data/seo.ts`; funções em `src/lib/seo.ts`.
- [x] `<head>` gerado no pré-render: title, description, canonical, Open Graph (com `og:image` 1200×630 + alt, `og:locale` `pt_BR`), Twitter Card `summary_large_image`. `lang="pt-BR"` e `theme-color` mantidos.
- [x] JSON-LD `Organization` + `WebSite` na home (logo claro, e-mail, `areaServed` Brasil, `sameAs` configurável e vazio). Sem endereço, telefone ou avaliações.
- [x] JSON-LD fora da CSP (bloco de dados), com teste de zero violações.
- [x] `sitemap.xml` e `robots.txt` gerados no build a partir de `site.url`; build falha com cópia em `public/`.
- [x] `X-Robots-Tag: noindex` mantido fora de `rossosoftware.com`; interação robots × noindex × canonical documentada (ADR-022, `launch-domain.md`).
- [x] 404 com `noindex` e status 404 (e2e).
- [ ] Rich Results Test e preview do OG: no lançamento (`docs/launch-domain.md`, passo 7).

### Performance
- [x] Lighthouse antes e depois (local e produção; preview da branch depois do push).
- [x] Fontes recortadas (ADR-018): 153 → 76 KB no preload da home.
- [x] Cache imutável em `/assets/*`, com guarda para arquivo sem hash (ADR-019).
- [x] JS inicial analisado: sem mudança (Perf ≥ 90 com folga; adiar GSAP mexeria na entrada do hero).
- [x] Imagens: já em AVIF/WebP + `srcset` + lazy (5a). **Artes finais do portfólio:** ainda provisórias (pendência).
- [x] Turnstile: já carregado só perto do formulário; mantido.

### Acessibilidade (ADR-023)
- [x] Playwright + axe em `e2e/`: axe (WCAG 2.2 AA) em 3 páginas × 2 viewports, teclado, movimento reduzido, alvos de toque, estrutura, reflow e CSP.
- [x] Achados corrigidos (alvos de toque).
- [ ] Leitor de tela real e aparelhos (titular).

### README e domínio
- [x] README final (repositório público), `.env.example` + `.dev.vars.example` só com valores de teste.
- [x] `docs/launch-domain.md` (sem tocar no `wrangler.jsonc` nem no painel).

## Commits previstos (5b)
Ver o fim do Registro.

## Registro de execução (5b)
- **Data:** 2026-11-01
- **Ajustes do titular ao plano (2026-11-01):**
  1. Subset com Latin + Latin-1 + Latin Extended-A e pontuação; ranges listados no ADR-018; comparação de screenshots com acentuação no h1 itálico e no texto; teste dos glifos de "ação, coração, está, você, à, ü, —, “ ”, R$, →"; limites (pesos e itálico) registrados. ✔
  2. Teste de CSP confere que a CSP está na resposta antes de procurar violações; o `vite preview` (workerd) aplica o `_headers` real (conferido com `curl -I`), então não foi preciso outro servidor. ✔
  3. Arquivos de `/assets` listados antes do `immutable`: 49 de 49 com hash; guarda para arquivo sem hash (`! Cache-Control` + aviso), testada com um arquivo falso. ✔
  4. `launch-domain.md`: o merge do PR do custom domain **é** o lançamento, aberto só no dia. ✔
  5. Placeholder do OG com aviso no build enquanto existisse: usado até a arte chegar, depois removido junto com o aviso. ✔
  6. Logo claro para o JSON-LD (`/logo-light.png`, 512×512), exportado pelo titular; o build confere as dimensões. ✔
  7. `test:e2e` fora do `build` e do Workers Builds (nenhuma dependência nova tem script de instalação); quando rodar, no `CLAUDE.md`. ✔
  8. `.dev.vars.example` com `!` no `.gitignore`; `git check-ignore` confirma `.env` e `.dev.vars` ignorados e os dois exemplos versionáveis; o `.dev.vars` e o `.env` locais não mudaram (checksum antes/depois). ✔
- **Preparação:** `npm ci`, lint, 94 testes, build e `check:secrets` iguais à 5a (mount 147,8 KB gz, main 18,2, ContactForm 25,9). `npm audit`: produção 0; dev 17 (16 moderadas, 1 alta), iguais à 5a.

- **Lighthouse mobile** (Lighthouse 13.5.0, perfil mobile padrão, sem a intro pulada):

  | Onde | Execuções | Perf | A11y | BP | SEO | LCP | FCP | TBT | CLS | Peso |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Produção `workers.dev` (= `main`), antes | 3 | 90 (84–97) | 100 | 100 | 69¹ | 3,23s | 2,20s | 49ms | 0 | 383 KB |
  | Local com brotli², `main` | 5 | 95 (88–96) | 100 | 100 | 100 | 2,78s | 1,65s | 46ms | 0 | 339 KB |
  | Local com brotli², 5b | 5 | **97** (94–97) | 100 | 100 | 100 | **2,40s** | 1,65s | 45ms | 0 | **265 KB** |
  | `vite preview` sem compressão³, antes → depois | 3 | 72 → 73 | 100 | 100 | 100 | 5,14 → 4,82s | 3,92s | 46 → 44ms | 0 | 798 → 725 KB |
  | Preview da branch, 1ª rodada | 3 | 88 (86–92) | 100 | 100 | 69¹ | 3,12s | 2,30s | 58ms | 0 | 308 KB |
  | **Produção × preview, intercalados⁴** | 5 + 5 | **88 → 93** | 100 | 100 | 69¹ | **3,40 → 2,79s** | 2,21 → 2,19s | 47 → 53ms | 0 | **383 → 308 KB** |

  ¹ Só o `is-crawlable` reprova: é o `noindex` do `workers.dev`, esperado. A nota de SEO final sai em `rossosoftware.com`.
  ² Servidor estático com brotli no scratchpad, igual para os dois builds (o `main` num worktree temporário): é o que mais se aproxima da CDN.
  ³ O `vite preview` não comprime: o JS de 438 KB cru domina o FCP simulado; só serve para comparar.
  ⁴ Em 2026-11-01, uma execução de cada por vez, para os dois ambientes pegarem a mesma rede. Produção: 85, 87, 88, 89, 90; preview: 94, 93, 93, 88, 93. Juntando as 8 execuções de cada, a mediana fica em 88,5 (produção) e **92,5 (preview)**.
  - **Speed Index em dois patamares** (2,5–2,8s ou 3,8–5,1s), igual na produção e na preview: é o que derruba as rodadas para 85–88. No filmstrip, as rodadas lentas começam com frames **brancos** até o primeiro paint simulado (~2,3s), e as rápidas com frames **pretos** desde o início. O HTML chegou em menos de 110ms nas duas. Como a página é preta, o SI conta o progresso visual a partir desse primeiro frame: o branco inicial "atrasa" a página inteira. Conclusão: artefato do laboratório, sem relação com as mudanças da 5b nem com a intro. Nada foi alterado; o dado de campo (CrUX/Search Console) depois do lançamento é o que decide.
  - **LCP:** `h1#hero-titulo` em todas. **JS inicial:** 147,8 KB gz (sem mudança); o Lighthouse estima ~59 KB ainda não usados no carregamento (GSAP, ScrollTrigger, Radix), que rodam no scroll e na interação. Mantido: Perf ≥ 90 com folga, e adiar mudaria o tempo da entrada do hero (regra: animação só muda com o ok do titular). INP: só em campo (CrUX/Search Console depois do lançamento); TBT como proxy.

- **Fontes** (ADR-018; skill `animation-performance` no diagnóstico: fontes e JS disputando banda antes do LCP):
  - Normal 73 → 51 KB, itálico 80 → 25 KB; preload por página (privacidade sem itálico).
  - Origem trocada para o `inter-ui` (os arquivos do Fontsource não têm `→` e separam o Latin Ext-A); `@fontsource-variable/inter` removido.
  - **`gasp` + `prep`** acrescentados (`scripts/sfnt.ts`): sem eles, o Chrome no Linux espaçava o texto pequeno até 4% diferente. Com eles, larguras idênticas às antigas em 5 tamanhos.
  - Screenshots antes/depois (scratchpad, não versionadas): sem mudança de layout; sobra um deslocamento subpixel de no máximo ~0,5px nas bordas do h1 de 120px.
- **Acessibilidade:**
  - **Automático** (`npm run test:e2e`, 54 casos: 48 executados e 6 pulados por não se aplicarem ao viewport):
    - axe sem violações em `/`, `/privacidade` e 404, desktop e mobile, com e sem movimento (form e Turnstile carregados);
    - teclado: skip link (1º Tab, foco visível, 44px), anel de foco, accordion, menu mobile (foco preso, Esc, foco volta), link do card no pin, erros do form anunciados;
    - movimento reduzido: sem gate, intro e pin, tudo opaco;
    - alvos ≥ 44px no mobile;
    - um h1, headings sem salto, landmarks;
    - sem scroll horizontal a 320 e 720px;
    - SEO, sitemap, robots, 404;
    - CSP presente e sem violações.
  - **Achados e correções** (skills `mobile-native`, alvos de toque; `impeccable audit`, a11y):

    | Achado | Antes | Correção |
    |---|---|---|
    | Link do logo (header e footer) | 155×24 | área de 44px com margem negativa (layout igual, conferido pixel a pixel) |
    | Botões "Quero esse"/"Consultar disponibilidade" (preços) | 40–42px | `min-h-11` (+2 a 4px, mudança visual pequena) |
    | Skip link focado | 36px | `focus:min-h-11` |

  - **Manual (feito):** contraste do `muted` #A3A3A3 sobre `bg`/`surface`/`surface-2` (8,3 / 7,9 / 7,3:1); o axe confere o resto.
  - **Manual (titular):** leitor de tela (Orca/NVDA/VoiceOver) e aparelhos Android/iPhone.
- **SEO:** ADR-022. OG e logo claro exportados pelo titular. O placeholder neutro do OG ficou só durante a sprint e saiu com a arte.
- **README:** reescrito para o repositório público (destaques, stack, arquitetura, estrutura, como rodar, variáveis, deploy, fluxo, conteúdo, fontes, segurança, licença, créditos). Sem chaves, IDs de conta nem números do rate limit; licença mantida (ADR-006, decisão do titular).
- **Preview da branch (`sprint-5-lancamento-rosso-site.rosso-software.workers.dev`, 2026-11-01):**
  - `curl -I` em `/`, `/privacidade`, `/nao-existe` (404), `/robots.txt`, `/sitemap.xml`, `/og-image.png`, `/logo-light.png` e na API: CSP, HSTS, nosniff, Referrer-Policy e Permissions-Policy em todos; `Cache-Control: public, max-age=31536000, immutable` só em `/assets/*` (JS, CSS, fontes), o resto com `max-age=0, must-revalidate`.
  - Canonical, `og:image` e o logo do JSON-LD apontando para `rossosoftware.com`; sitemap e robots corretos. `GET /api/health` → 200 (`HEAD` → 405, esperado: a rota só aceita `GET`).
  - **Achado:** nas URLs de **preview**, a Cloudflare grava `X-Robots-Tag: noindex` e substitui o nosso `noindex, nofollow`, até nas respostas do Worker. No `workers.dev` de produção continua `noindex, nofollow`. O objetivo (fora do índice) vale nos dois. Registrado no ADR-019.
- **Domínio:** só `docs/launch-domain.md` e ADR-024. **Achado:** com `routes`, o `workers_dev` passa a `false` por padrão e o `preview_urls` o acompanha (doc do Wrangler); o PR do lançamento declara os dois como `true`, senão o endereço de testes e as previews sairiam do ar. Nenhuma mudança de código necessária.
- **Desvios do plano:**
  - Origem das fontes: `inter-ui` no lugar do Fontsource, mais o `gasp`/`prep` (não previstos; necessários para o ajuste 1 sem mudar a renderização).
  - Cache: guarda de arquivo sem hash (ajuste 3).
  - O `README` não usa GIF (só um screenshot da 5a).
- **Pendências:**
  - **Titular:**
    - revisão profissional da política de privacidade (bloqueia o domínio);
    - favicons finais;
    - perfis para o `sameAs` e o footer;
    - artes finais do portfólio;
    - leitor de tela e aparelhos (incluindo o blur do header no Android);
    - nota do securityheaders.com;
    - site key `…Qhc8` no painel;
    - decisão sobre o Dependabot #7 (`@types/node` 26).
  - **Lançamento:** `docs/launch-domain.md`.
- **Build / lint / testes / audit (2026-11-01):**
  - `npm run build`: OK, sem avisos; mount 147,9 KB gz, main 18,2 KB gz, ContactForm 25,9 KB gz (iguais à 5a); `check:secrets` sem segredos; OG e logo conferidos (dimensões).
  - `npm run lint`: ESLint, `tsc -b` e Prettier sem erros.
  - `npm test`: 8 arquivos, 110 testes (+16: SEO e fontes). `npm run test:e2e`: 48 passando, 6 pulados (só valem no outro viewport).
  - `npm audit`: produção 0; dev 17 (16 moderadas, 1 alta), iguais à 5a.
- **URL de preview:** `https://sprint-5-lancamento-rosso-site.rosso-software.workers.dev`
