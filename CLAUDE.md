# CLAUDE.md — Rosso Software · site institucional

Guia para o Claude Code (e para quem for contribuir) trabalhar neste repositório. Cada sprint roda em uma **sessão nova**, então este arquivo e os documentos em `docs/` são a fonte de verdade do projeto.

## Antes de começar qualquer sessão

1. Leia este arquivo inteiro.
2. Leia `docs/brief.md` (o que construir) e `docs/decisions.md` (por que está assim).
3. Leia o arquivo da sprint atual em `docs/sprints/` e o **Registro de execução** das sprints anteriores.
4. Siga a checklist da sprint. Mudou algo do plano? Registre em `docs/decisions.md` e no Registro de execução da sprint.

## O projeto

Site institucional de **Rosso Software** (`rossosoftware.com`), empresa de desenvolvimento web. Objetivos, nesta ordem:

1. **Portfólio:** provar qualidade visual e de animação. O próprio site é a peça principal.
2. **Serviços e preços** transparentes, em cards.
3. **Conversão em contato:** WhatsApp (canal principal) ou formulário com envio de e-mail.

O repositório é **público** e também é portfólio de um dev fullstack em busca de vagas. Recrutadores vão ler o código: ele precisa ser limpo, tipado, organizado e documentado.

**Status:** **lançado em `https://rossosoftware.com` em 2026-11-12** (registro em `docs/sprints/lancamento.md`, ADR-024). O `rosso-site.rosso-software.workers.dev` e as previews por branch continuam como ambiente técnico, com `noindex`. Todo merge na `main` vai direto para produção.

## Stack

Regra de versões: usar sempre a **versão estável mais recente compatível entre si**, não a versão citada em briefings. Na instalação, confirme as versões (`npm view <pacote> version`), atualize esta tabela e registre as mudanças de API em `docs/decisions.md` (ADR-002).

| Camada | Escolha | Versão instalada (2026-10-21; Sprint 4 em 2026-10-27; Sprint 5b em 2026-11-01) |
|---|---|---|
| Build | Vite | 8.3.x |
| UI | React + React DOM | 19.3.x |
| Plugin React | @vitejs/plugin-react | 6.1.x |
| Linguagem | TypeScript (`strict`) | 6.0.x (o 7.x ainda não é suportado pelo typescript-eslint, ver ADR-002) |
| Estilo | Tailwind CSS v4 + @tailwindcss/vite | 4.3.x |
| Componentes | shadcn (Radix Dialog e Accordion) via pacote `radix-ui`, clsx, tailwind-merge | radix-ui 1.8.x · clsx 2.1.x · tailwind-merge 3.7.x |
| Animação | gsap + @gsap/react (`useGSAP`) | 3.15.x / 2.1.x |
| Scroll suave | lenis | 1.3.x |
| Validação | zod (modo `jitless`, por causa da CSP) | 4.6.x |
| E-mail | resend | 6.35.x |
| Anti-spam | Cloudflare Turnstile + honeypot + rate limit (binding `ratelimits`) | — |
| Backend / deploy | Cloudflare Workers + static assets, via @cloudflare/vite-plugin e wrangler | 1.65.x / 4.154.x |
| Pré-render | script próprio pós-build (`scripts/prerender.ts`, `renderToString`) | — (ADR-004, plano B) |
| Imagens | vite-imagetools (AVIF/WebP + `<picture>`; usa o sharp) | 12.0.x (config em `imagetools.config.ts`) |
| Fontes | Inter 4.1 recortado por `scripts/subset-fonts.ts` (origem `inter-ui`, ferramenta `subset-font`): eixo `opsz` (texto e títulos "Inter Display"), pesos 400–500, itálico verdadeiro só no tamanho de título · @fontsource/outfit (só o logo, peso 400) | inter-ui 4.1.1 · subset-font 2.9 · outfit 5.3 (ADR-018) |
| Testes | vitest (config própria em `vitest.config.ts`) · Playwright + axe-core (`e2e/`, `playwright.config.ts`, ADR-023) | vitest 5.0.x · @playwright/test 1.64.x · @axe-core/playwright 4.14.x |
| Lint / formatação | ESLint 10 (typescript-eslint, react-hooks, react-refresh, jsx-a11y-x) + Prettier (plugin Tailwind) | eslint 10.13 · typescript-eslint 8.72.1 · prettier 3.9 |

**Quarentena de dependências:** versão publicada há menos de ~7 dias só entra pelo PR do Dependabot (que já serve de período de espera e traz preview para testar). Exceção: vulnerabilidade crítica em código que vai para produção (Worker ou bundle do site), atualizada na hora em commit separado. Vulnerabilidade só em ferramenta de dev espera o Dependabot (registro no sprint).

Gerenciador de pacotes: **npm 11.19** (`packageManager` no `package.json`, que o Workers Builds respeita) e Node 24 (`.nvmrc`).

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Vite dev server + Worker rodando no workerd (via @cloudflare/vite-plugin) |
| `npm run build` | `tsc -b && vite build && node scripts/prerender.ts && node scripts/security-headers.ts && npm run check:secrets` (client + Worker + pré-render + `_headers` com a CSP + verificação de segredos) |
| `npm run preview` | serve o build no workerd |
| `npm run lint` | ESLint + `tsc -b --noEmit` + `prettier --check .` |
| `npm run format` | `prettier --write .` |
| `npm test` | Vitest (`tests/`) |
| `npm run test:e2e` | Playwright + axe (`e2e/`) contra o build servido pelo `vite preview`: acessibilidade, teclado, movimento reduzido, alvos de toque, SEO e CSP. **Só local** (ver "Testes e2e") |
| `npm run fonts` | regenera as fontes recortadas em `src/assets/fonts/` (`scripts/subset-fonts.ts`) |
| `npm run check:secrets` | procura segredos em `dist/` (também roda no fim do build); `node scripts/check-secrets.ts --dir <pasta>` verifica outra pasta (ex.: assets baixados do site publicado) |
| `npm run cf-typegen` | `wrangler types` (gera `worker-configuration.d.ts`) |
| `npm run deploy` | `npm run build && wrangler deploy` (normalmente o deploy é feito pelo Workers Builds) |

Se algum comando mudar, atualize esta tabela.

## Estrutura

```
├─ index.html  privacidade.html   # entries do Vite; o <head> de SEO é gerado no pré-render (ADR-022)
├─ imagetools.config.ts           # variantes das imagens (?project), usada no build e no pré-render
├─ worker/                        # Worker da Cloudflare: /api/* (health, contact), cabeçalhos, logs sem PII
├─ scripts/                       # pós-build: prerender + SEO (ADR-004/022), security-headers (CSP/_headers/cache), check-secrets (ADR-019); subset-fonts (manual)
├─ public/                        # favicons, og-image.png, logo-light.png (JSON-LD), manifest, 404; robots e sitemap são gerados no build
├─ src/
│  ├─ main.tsx  prerender.tsx  App.tsx   # prerender.tsx só roda no build (Node)
│  ├─ privacy/                    # entry da página /privacidade
│  ├─ components/<seção>/         # um diretório por seção (hero, services, portfolio, process, pricing, faq, contact)
│  ├─ components/intro/           # intro de marca (overlay da primeira visita, ADR-018)
│  ├─ components/{layout,brand,ui}/
│  ├─ hooks/  providers/
│  ├─ data/                       # conteúdo editável: sections (numeração/âncoras), site (URL canônica), seo, hero, services, projects, process, pricing, faq, contact, privacy
│  ├─ lib/                        # animation/, contact/, seo, whatsapp, format, env, cn, mount
│  ├─ assets/                     # brand/ (SVGs), projects/ (imagens), fonts/ (Inter recortado por npm run fonts)
│  └─ styles/global.css           # Tailwind + @theme (tokens)
├─ tests/                         # Vitest (schema, e-mail, origin, handler do Worker, SEO, fontes, utilitários)
├─ e2e/  playwright.config.ts     # Playwright + axe contra o build (ADR-023)
├─ dev/worst-case.html  src/dev/  # página só de dev com dados de pior caso (break-ui); fora do build
├─ .github/dependabot.yml         # atualizações semanais de dependências
└─ docs/  brief.md  decisions.md  sprints/  launch-domain.md
```

Detalhes em `docs/brief.md` (seção "Arquitetura").

## Convenções de código

- **Idioma:** identificadores e comentários de código em **inglês**; textos da interface, documentação e mensagens de commit em **português (pt-BR)**.
- **Componentes:** funções nomeadas em PascalCase, um componente principal por arquivo (`Hero.tsx`). Props tipadas com `type Props = {…}`. Nada de `any`.
- **Conteúdo fora dos componentes:** textos de seção, projetos, preços, FAQ e links ficam em `src/data/*.ts`, tipados. Adicionar um projeto ou mudar um preço não pode exigir mexer em componente.
- **Imports:** alias `@/` para `src/`.
- **Comentários:** explique o *porquê* (decisões, armadilhas), não o óbvio. JSDoc curto nas funções de `lib/` e nos tipos de `data/`.
- **SSR-safe:** o app é pré-renderizado. Nada de `window`/`document`/`matchMedia` durante o render; só dentro de `useEffect`/`useGSAP`.
- **Estilo:** só tokens do `@theme` (nada de cores soltas como `#9B111E` no JSX). Classes Tailwind ordenadas pelo plugin do Prettier.

## Identidade visual (resumo)

- Fundo `#000`, superfícies `#0A0A0A` / `#111`, bordas `#1F1F1F`, texto `#FFF` / secundário `#A3A3A3`.
- **Carmim `#9B111E`** (`brand`): símbolo, bordas, botões (texto branco por cima, 8,4:1) e elementos grandes/decorativos.
- **Carmim claro `#E05561`** (`brand-light`): **todo texto em carmim**: texto pequeno (números de seção, links, etiquetas) e o destaque em itálico do h1 (ADR-018), com 5,6:1 sobre `#000` e 5,1:1 sobre `#111`. Também é a cor do anel de foco. O `#9B111E` sobre preto dá só 2,5:1, então nunca deve ser usado em texto pequeno. Ver ADR-011.
- **Nunca** fundo inteiro em carmim. Sem gradientes chamativos, sem 3D, sem sombras pesadas.
- Títulos em **Inter Display** (`font-display` = Inter variável com eixo `opsz`), tracking negativo (`tracking-display`; o h1 usa `tracking-hero`). Destaque do h1 em itálico `brand-light`. Texto em Inter.
- **Outfit só no logo** (`font-logo`, peso 400): símbolo vazado + "rosso software" em Outfit Regular, minúsculo. Não use Outfit em mais nada (o "rosso software" grande e discreto no fim do footer é o logo).
- **Raios (Sprint 5):** pílula (`rounded-full`) em botões, etiquetas e marcadores; `rounded-md` (6px) em contêineres, campos e tags; mídia (imagens do portfólio) com cantos retos. Nada de `rounded-lg/xl/2xl`.
- **Seções:** `ui/Section` tem `spacing` (`compact`/`base`/`loose`), `divider` e `layout` (`stacked`/`split`). Varie entre seções vizinhas; não volte a um ritmo único.
- Preload só das fontes acima da dobra, por página (`fontPreloads` de cada página em `src/prerender.tsx`).
- **Fontes recortadas (ADR-018):** o Inter tem só os pesos **400–500** e o itálico só no **tamanho de título, peso 500** (destaque do h1). Outro peso, itálico em outro lugar ou feature OpenType nova (ex.: `slashed-zero`) seriam sintetizados ou ignorados: ajuste `scripts/subset-fonts.ts` e rode `npm run fonts` antes. O `tests/fonts.test.ts` garante os caracteres do pt-BR e do Latin Extended-A.

## Animações (regras)

- Setup central em `src/lib/animation/` (registro de plugins, `createLenis`) + `SmoothScrollProvider` (Lenis ↔ ScrollTrigger). Sempre importe `gsap`/`ScrollTrigger`/`useGSAP` de `@/lib/animation/gsap`.
- Links de seção (`/#id`) usam `useSectionLinkHandler`. O recuo do header fixo vem só do `scroll-margin-top` (global.css), que o Lenis e o scroll nativo respeitam: não passe `offset` manual.
- Cada seção usa `useGSAP(() => {…}, { scope })` com `gsap.matchMedia()`. Nunca crie ScrollTriggers fora de um contexto do `useGSAP` (é o que garante o cleanup, inclusive no StrictMode).
- `prefers-reduced-motion: reduce` → sem Lenis, sem animações de scroll, conteúdo visível direto.
- Anime só `transform` e `opacity`. Única exceção documentada: `stroke-dashoffset` no desenho do símbolo na intro de marca (ADR-009, ADR-018).
- Reveals sutis (fade + leve translate), entre 0,6 e 1s. Mobile simplificado via `gsap.matchMedia`.
- **Reveal de scroll:** marque o elemento com `data-reveal`. Toda `ui/Section` já chama `useReveal` (cascata automática via `ScrollTrigger.batch`). Fora de `Section`, chame `useReveal(ref)`.
- **Gate de movimento** (`lib/animation/motionGate.ts`, ADR-009): o estado inicial escondido vem do CSS sob `.js-motion` (`global.css`), nunca do render. Entradas usam `gsap.fromTo` e só rodam se `isMotionGateActive()`. Seletor novo escondido pelo gate → adicionar no `global.css`.
- O h1 do hero nunca começa escondido (é o LCP).
- **Intro de marca** (`components/intro/IntroOverlay.tsx`, ADR-018): só existe sob `.js-motion.js-intro` (classe posta no `<head>` do `index.html` na primeira visita da sessão, sem hash). O site fica renderizado por baixo. Entradas que devem esperar a intro checam `isIntroPending()` e tocam em `onIntroReveal()` (ver `Hero`). Quem pausa o scroll (`stop()`) só retoma (`start()`) no próprio cleanup: um `start()` solto cancela o `stop()` da intro.
- **Grade do hero** (`hero/HeroGrid.tsx`): cuida de todo o próprio movimento. Os caminhos dos traços ficam em `hero/gridTraces.ts`, em coordenadas de linhas da grade a partir do centro (célula = `--spacing-grid`). Caminho novo: só passos retos (um diagonal quebra o build), pelas faixas livres em volta do texto.
- `gsap.matchMedia` só chama a função quando pelo menos uma condição bate: use `MOTION_CONDITIONS` (tem `motionOk` e `reduceMotion`, um dos dois sempre bate).
- Use as condições de `presets.ts` (`MEDIA`, `MOTION_CONDITIONS`). Animação que não muda entre desktop e mobile usa só `MEDIA.motionOk`, para o resize não repeti-la.
- Animações de componentes Radix (menu, accordion) ficam em CSS (`@keyframes` no `@theme`), com `motion-reduce:animate-none`.
- **Portfólio (Sprint 5, ADR-009):** card único (imagem + faixa de informação dentro); largura no token `--spacing-portfolio-card` (até 76vw, limitada pela altura); no pin a imagem é 16:9 (`object-cover`, corta a margem de segurança de 5% em cima e embaixo da arte). Mudou a faixa de informação? Rode `dev/worst-case.html` e confira que o pin cabe na tela em 1366×640.
- **Pin** (portfólio, ADR-009): `refreshPriority: 1` quando o pin pode ser criado depois dos triggers das seções de baixo (ex.: recriado pelo `matchMedia`). Sem overflow, sem pin (guarda de distância conferida após cada `refresh`). Conteúdo focável dentro de algo movido pelo scroll usa `scrollTo(top)` do `useSmoothScroll` no `focusin`.

## SEO (ADR-022)

- **URL canônica num lugar só:** `site.url` (`src/data/site.ts`). Canonical, `og:url`, `og:image`, JSON-LD, sitemap e robots saem dela.
- Títulos, descrições, imagem de compartilhamento, logo e `sameAs` ficam em `src/data/seo.ts`. `sameAs` só com perfis que existem.
- **Não crie** `public/sitemap.xml` nem `public/robots.txt`: são gerados no build, que falha se houver cópia.
- `public/og-image.png` (1200×630) e `public/logo-light.png` (512×512, para fundo branco) são conferidos no build (dimensões).
- **Ícones (ADR-012):** `favicon-32.png`, `apple-touch-icon.png` (180) e `icon-512.png` (manifest, `any` + `maskable`), sem `favicon.svg`. O build confere todo ícone declarado nos HTMLs (inclusive a 404) e no manifest: `sizes="NxN"` obrigatório, PNG do tamanho declarado e **sem alfa** (vale também para o OG e o logo).
- JSON-LD é bloco de dados: não entra na CSP (o e2e prova que não há violação).

## Testes e2e (ADR-023)

- **Só local:** `npm run test:e2e` **não** faz parte do `npm run build` nem do Workers Builds (não instala navegador nem atrasa o deploy). Primeira vez: `npx playwright install chromium`.
- **Quando rodar:** depois de `npm run build`, (1) no fim de toda sprint (ritual) e (2) antes de abrir PR que mexa em UI, componentes, CSP/cabeçalhos, `index.html`/`privacidade.html` ou SEO.
- O servidor é o `vite preview` (workerd, `_headers` real). Um fixture aborta `POST /api/contact`: nenhum e-mail sai do e2e.

## Regras de conteúdo

- **Escopo de serviços:** sites (landing pages) e sistemas. Automação saiu por enquanto (ADR-020).
- **Artes do portfólio:** 2000×1250, margem de segurança de 5% obrigatória em cima e embaixo (o pin corta em 16:9).

- Projetos-conceito **sempre** com a etiqueta "Projeto conceito". Nunca apresentar conceito como cliente real.
- **Não colocar CNPJ** (o titular ainda atua como pessoa física).
- Rodapé: © 2026 Rosso Software.

## Git e commits

- **O usuário executa os commits.** O Claude **não roda** `git add`, `git commit` nem `git push`: ele mostra os comandos completos e o usuário executa.
- Ao fim de cada sprint, mostre os commits agrupados por assunto. Para cada grupo: um `git add` com os **arquivos explícitos** (ou a pasta, quando o grupo é uma pasta inteira) e o `git commit -m "…"` correspondente.
- Mensagens **curtas, no padrão do usuário**, tipo em inglês + descrição em pt-BR: `feat: adiciona seção de preços`, `chore: configura lint`, `docs: atualiza registro do sprint 2`. Contexto longo vai na descrição do PR, não no commit.
- **Sem trailer `Co-Authored-By`** nem qualquer outra linha extra na mensagem.
- Remote `origin` = `https://github.com/rosso-software/site.git` (repositório já existe). Primeiro push: `git push -u origin main`.
- **Fluxo por sprint (ADR-015):** Sprint 1 direto na `main`; Sprints 2–5 em uma branch por sprint ou fase (`sprint-N/<tema>`) + Pull Request para a `main`, com o contexto longo na descrição do PR. O lançamento usa `lancamento/pre-dominio` e depois `lancamento/dominio` (registro em `docs/sprints/lancamento.md`). Comandos em "Commits previstos" de cada arquivo em `docs/sprints/`.
- **Merge:** "Rebase and merge" no GitHub (sem squash). Depois do merge, a branch é apagada no GitHub e localmente (`git branch -D sprint-N/<tema>`), e a próxima nasce da `main` atualizada (`git switch main && git pull && git switch -c …`).

## Segurança

O repositório é **público**. Regras obrigatórias:

- `.env`, `.dev.vars`, `.wrangler/` e `PROMPT-CLAUDE-CODE-site-rosso.md` ficam no `.gitignore` **desde o primeiro commit**.
- **Nenhuma chave secreta é commitada**: `RESEND_API_KEY` e `TURNSTILE_SECRET_KEY` ficam em `.dev.vars` (local) e, em produção, como **secrets do Worker** (`wrangler secret put`), digitados pelo próprio usuário.
- Valores públicos podem ficar no código ou em variáveis `PUBLIC_*`: número do WhatsApp, `contato@rossosoftware.com`, `PUBLIC_TURNSTILE_SITE_KEY`.
- O `.env.example` e o `.dev.vars.example` contêm só nomes, comentários e **valores de teste** (chaves de teste do Turnstile, chave do Resend inválida de propósito), nunca valores reais. O `.gitignore` libera só esses dois exemplos.
- **Antes de mostrar os comandos de commit**, o Claude verifica o que entra: `git status`, revisão do diff e uma busca por padrões de segredo (`re_[A-Za-z0-9]`, `0x4[A-Za-z0-9_-]{20,}`, `RESEND_API_KEY=.`, `SECRET_KEY=.`). Se algo aparecer, para e avisa.
- Não pedir que o usuário cole segredos no chat.
- O Worker nunca devolve detalhes de erro internos ao cliente (só mensagem genérica; detalhes vão para o log).
- DNS: o domínio tem registros de **Email Routing** (MX/SPF), do **Resend** (`CNAME send`, `CNAME rsend`, `TXT resend._domainkey`, `TXT _dmarc`), da verificação do **GitHub** (`TXT _gh-rosso-software…`) e do **Search Console** (`TXT google-site-verification`). **Nunca remova nem altere** esses registros. Só adicione o que o Worker precisar. Lista completa no aviso do topo de `docs/launch-domain.md`.
- **`dist/` nunca é commitado** (está no `.gitignore`). O `vite build` gera `dist/rosso_site/.dev.vars` (cópia dos valores locais do `.dev.vars`, para o `vite preview`): esse arquivo **nunca é publicado**, porque o `wrangler deploy` não o envia e no CI ele nem existe. É o único arquivo de `dist/` que o `check:secrets` ignora (Sprint 4).
- **`check:secrets`** (Sprint 4) procura em `dist/` os padrões acima e os valores exatos de `RESEND_API_KEY`/`TURNSTILE_SECRET_KEY` quando disponíveis localmente. Uma ocorrência de `0x4…` só é ignorada se for igual ao **valor exato** de `PUBLIC_TURNSTILE_SITE_KEY`, nunca pelo formato (o secret do Turnstile tem o mesmo prefixo).
- **Logs sem dados pessoais (LGPD):** nenhum `console.log`/`console.error` pode conter nome, e-mail, WhatsApp ou mensagem do visitante, nem a mensagem crua de um erro (pode citar o corpo da requisição). No Worker, logue só com `logEvent` (`worker/log.ts`): rota, status, motivo fixo (`honeypot`, `origin_denied`, `rate_limited`, `turnstile_failed`, `resend_error`…), código técnico e timestamp. O teste do handler confere isso. Os **invocation logs** da plataforma ficam desligados (`observability.logs.invocation_logs: false`, também em `previews`, ADR-025): eles gravariam cabeçalhos, IP e localização de cada requisição. Não ligue tracing nem invocation logs sem revisar a política.
- **Cabeçalhos e CSP (ADR-019):** gerados no build por `scripts/security-headers.ts` (assets) e aplicados por `worker/http.ts` (API), a partir de `worker/securityHeaders.ts`. Scripts sem `'unsafe-inline'`/`'unsafe-eval'`: inline só por hash, calculado no build. Recurso externo novo (script, iframe, fetch) → acrescentar na CSP e rodar o teste de violações. Não crie `public/_headers` (o build falha).
- **Sem CORS:** o Worker não envia `Access-Control-*`; o `POST /api/contact` só aceita as origens de `ALLOWED_ORIGINS`.
- **`noindex` fora de produção:** `*.rosso-software.workers.dev` (Worker e previews) recebe `X-Robots-Tag: noindex, nofollow`; só `rossosoftware.com` é indexável.
- **Testes de envio:** com o secret de teste do Turnstile e a chave real do Resend no `.dev.vars`, o dev e o `vite preview` mandam e-mails de verdade (o build copia o `.dev.vars` para `dist/`, e o preview lê de lá). Testes automatizados do form usam resposta simulada; envio real só com aviso prévio ao titular.

## Pendências abertas

Resolvidas no lançamento (2026-11-12): domínio, site key do Turnstile (final `Qhc8` confirmado), OG, favicons, Search Console e nota do securityheaders.com (A+). Detalhes em `docs/sprints/lancamento.md`.

- **Política de privacidade (ADR-025):** texto final revisado pelo titular. Mudou algo que grava no navegador, coleta dados ou envia dados a um terceiro novo? Revise a política antes do deploy. Pendências do titular:
  - **(a)** verificar se o DPA da Cloudflare tem as cláusulas-padrão da ANPD;
  - **(b)** e-mail com contrato de operador no lugar do Gmail pessoal;
  - **(c)** registro simplificado das operações de tratamento (fora do repo);
  - **(d)** rotina de exclusão das mensagens após 12 meses (Gmail e WhatsApp);
  - **(e)** revisão por advogado quando houver CNPJ ou dados de clientes em sistemas.
- **Artes finais do portfólio:** 2000×1250, com margem de segurança de 5% obrigatória em cima e embaixo (o pin corta em 16:9).
- **Perfis sociais** para `site.social`/`seo.sameAs` (só perfis que existem).
- **Páginas de case do portfólio** (ADR-021, proposta): ver "Ideias futuras".
- **Testes em dispositivo real:** Android (inclui o blur do header) e, se possível, Safari/iPhone; leitor de tela (Orca/NVDA/VoiceOver).
- **Dependências:**
  - **Dependabot #7 (`@types/node` 26):** aguardando decisão do titular. A recomendação do fim da 5b é manter os tipos na major do Node real, 24.
  - **Vulnerabilidades de dev:** acompanhar `minimatch` (cadeia do ESLint/typescript-eslint) e `undici` (`@cloudflare/vite-plugin`/miniflare). O `npm audit` de 2026-11-10 deu 0 em produção e 15 em dev; as correções entram pelos PRs do Dependabot (quarentena).
- **Turnstile:** confirmar no painel que o aviso "Siteverify isn't being called" sumiu depois do envio real do lançamento.

## Ideias futuras

Fora do escopo atual; só entram com decisão do titular.

- **Contador global diário de envios (Durable Object):** teto rígido de e-mails por dia, para proteger a cota do Resend (ADR-008). Também pré-requisito de uma eventual auto-resposta ao visitante (hoje descartada).
- **Páginas de case (`/cases/<slug>`, ADR-021, proposta):** contexto, solução, telas, stack e resultados por projeto, com o "Ver projeto" no fim. Depois da 5b (lançamento), sem sprint fixo. Já preparado: `Project.href` (destino do card) separado de `url` (endereço do projeto).
- **Símbolo RS em 3D (three.js):** Sprint 6 opcional, pós-lançamento. Contorno do símbolo em 3D, carregado sob demanda (lazy) só no desktop e só quando visível, com orçamento de performance definido antes. Hoje está descartado pelo peso (~150 KB gzip) e pela identidade 2D (ADR-017).

## Licença

Sem arquivo LICENSE (todos os direitos reservados). O README explica que o código é público para fins de portfólio e que a marca Rosso Software, o logo e os textos são de uso exclusivo (ADR-006).

## Ritual de fim de sprint

1. `npm run build` (inclui `check:secrets`), `npm run lint`, `npm test` e `npm run test:e2e` sem erros; `npm audit` registrado.
2. Preencher o **Registro de execução** do arquivo da sprint (o que foi feito, desvios, pendências, saída resumida do build/lint).
3. Atualizar `docs/decisions.md` e este arquivo se algo mudou.
4. Verificação de segredos e lista de commits (comandos completos).
5. **Título e descrição do PR** (`sprint-N/<tema>` → `main`), em markdown **direto na resposta do chat** (sem criar arquivo), pronto para colar no GitHub. É um resumo para quem revisa, não uma cópia do Registro de execução; o detalhe fica no arquivo da sprint, linkado. Seções, nesta ordem:
   1. título curto no padrão "Sprint N — Tema";
   2. `## Resumo` (2–3 linhas);
   3. `## O que mudou` (bullets agrupados por assunto);
   4. `## Decisões` (ADRs novos ou alterados, uma linha cada);
   5. `## Como testar` (passos numerados na URL de preview);
   6. `## Commits` (só as mensagens);
   7. `## Pendências` (do titular e para a próxima sprint).

   Números relevantes quando ajudarem, com links para `docs/sprints/sprint-N.md` e `docs/decisions.md`.
6. **Parar** e esperar o ok do usuário. A sprint seguinte começa em sessão nova.
