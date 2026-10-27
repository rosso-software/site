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

## Stack

Regra de versões: usar sempre a **versão estável mais recente compatível entre si**, não a versão citada em briefings. Na instalação, confirme as versões (`npm view <pacote> version`), atualize esta tabela e registre as mudanças de API em `docs/decisions.md` (ADR-002).

| Camada | Escolha | Versão instalada (2026-10-21) |
|---|---|---|
| Build | Vite | 8.3.x |
| UI | React + React DOM | 19.3.x |
| Plugin React | @vitejs/plugin-react | 6.1.x |
| Linguagem | TypeScript (`strict`) | 6.0.x (o 7.x ainda não é suportado pelo typescript-eslint, ver ADR-002) |
| Estilo | Tailwind CSS v4 + @tailwindcss/vite | 4.3.x |
| Componentes | shadcn (Radix Dialog e Accordion) via pacote `radix-ui`, clsx, tailwind-merge | radix-ui 1.8.x · clsx 2.1.x · tailwind-merge 3.7.x |
| Animação | gsap + @gsap/react (`useGSAP`) | 3.15.x / 2.1.x |
| Scroll suave | lenis | 1.3.x |
| Validação | zod | 4.6.x (Sprint 4) |
| E-mail | resend | 6.x (Sprint 4) |
| Anti-spam | Cloudflare Turnstile + honeypot | — |
| Backend / deploy | Cloudflare Workers + static assets, via @cloudflare/vite-plugin e wrangler | 1.64.x / 4.151.x |
| Pré-render | script próprio pós-build (`scripts/prerender.ts`, `renderToString`) | — (ADR-004, plano B) |
| Imagens | vite-imagetools (AVIF/WebP + `<picture>`; usa o sharp) | 12.0.x (config em `imagetools.config.ts`) |
| Fontes | @fontsource-variable/inter (eixo `opsz`: texto e títulos "Inter Display", itálico verdadeiro) · @fontsource/outfit (só o logo, peso 400) | 5.3.x (ADR-018) |
| Testes | vitest | 5.x (Sprint 4) |
| Lint / formatação | ESLint 10 (typescript-eslint, react-hooks, react-refresh, jsx-a11y-x) + Prettier (plugin Tailwind) | eslint 10.13 · typescript-eslint 8.72 · prettier 3.9 |

Gerenciador de pacotes: **npm** (Node 24, fixado em `.nvmrc`).

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Vite dev server + Worker rodando no workerd (via @cloudflare/vite-plugin) |
| `npm run build` | `tsc -b && vite build && node scripts/prerender.ts` (client + Worker + pré-render das páginas) |
| `npm run preview` | serve o build no workerd |
| `npm run lint` | ESLint + `tsc -b --noEmit` + `prettier --check .` |
| `npm run format` | `prettier --write .` |
| `npm test` | Vitest (placeholder até o Sprint 4) |
| `npm run cf-typegen` | `wrangler types` (gera `worker-configuration.d.ts`) |
| `npm run deploy` | `npm run build && wrangler deploy` (normalmente o deploy é feito pelo Workers Builds) |

Se algum comando mudar, atualize esta tabela.

## Estrutura

```
├─ index.html  privacidade.html   # entries do Vite; meta tags/OG/JSON-LD estáticos
├─ imagetools.config.ts           # variantes das imagens (?project), usada no build e no pré-render
├─ worker/                        # Worker da Cloudflare: /api/* (health; contact no Sprint 4)
├─ scripts/prerender.ts           # pré-render pós-build (ADR-004)
├─ public/                        # favicons, OG, robots, sitemap, 404 (arquivos estáticos)
├─ src/
│  ├─ main.tsx  prerender.tsx  App.tsx   # prerender.tsx só roda no build (Node)
│  ├─ privacy/                    # entry da página /privacidade
│  ├─ components/<seção>/         # um diretório por seção (hero, services, portfolio, process, pricing, faq, contact)
│  ├─ components/intro/           # intro de marca (overlay da primeira visita, ADR-018)
│  ├─ components/{layout,brand,ui}/
│  ├─ hooks/  providers/
│  ├─ data/                       # conteúdo editável: sections (numeração/âncoras), site, hero, services, projects, process, pricing, faq, contact
│  ├─ lib/                        # animation/, contact/, whatsapp, format, env, cn, mount
│  ├─ assets/                     # brand/ (SVGs), projects/ (imagens)
│  └─ styles/global.css           # Tailwind + @theme (tokens)
├─ tests/
└─ docs/  brief.md  decisions.md  sprints/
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
- **Outfit só no logo** (`font-logo`, peso 400): símbolo vazado + "rosso software" em Outfit Regular, minúsculo. Não use Outfit em mais nada.
- Preload só das fontes acima da dobra (`fontPreloads` em `src/prerender.tsx`).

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
- **Pin** (portfólio, ADR-009): `refreshPriority: 1` quando o pin pode ser criado depois dos triggers das seções de baixo (ex.: recriado pelo `matchMedia`). Sem overflow, sem pin (guarda de distância conferida após cada `refresh`). Conteúdo focável dentro de algo movido pelo scroll usa `scrollTo(top)` do `useSmoothScroll` no `focusin`.

## Regras de conteúdo

- Projetos-conceito **sempre** com a etiqueta "Projeto conceito". Nunca apresentar conceito como cliente real.
- **Não colocar CNPJ** (o titular ainda atua como pessoa física).
- Rodapé: © 2026 Rosso Software.

## Git e commits

- **O usuário executa os commits.** O Claude **não roda** `git add`, `git commit` nem `git push`: ele mostra os comandos completos e o usuário executa.
- Ao fim de cada sprint, mostre os commits agrupados por assunto. Para cada grupo: um `git add` com os **arquivos explícitos** (ou a pasta, quando o grupo é uma pasta inteira) e o `git commit -m "…"` correspondente.
- Mensagens **curtas, no padrão do usuário**, tipo em inglês + descrição em pt-BR: `feat: adiciona seção de preços`, `chore: configura lint`, `docs: atualiza registro do sprint 2`. Contexto longo vai na descrição do PR, não no commit.
- **Sem trailer `Co-Authored-By`** nem qualquer outra linha extra na mensagem.
- Remote `origin` = `https://github.com/rosso-software/site.git` (repositório já existe). Primeiro push: `git push -u origin main`.
- **Fluxo por sprint (ADR-015):** Sprint 1 direto na `main`; Sprints 2–5 em uma branch por sprint (`sprint-N/<tema>`) + Pull Request para a `main`, com o contexto longo na descrição do PR. Comandos em "Commits previstos" de cada arquivo em `docs/sprints/`.

## Segurança

O repositório é **público**. Regras obrigatórias:

- `.env`, `.dev.vars`, `.wrangler/` e `PROMPT-CLAUDE-CODE-site-rosso.md` ficam no `.gitignore` **desde o primeiro commit**.
- **Nenhuma chave secreta é commitada**: `RESEND_API_KEY` e `TURNSTILE_SECRET_KEY` ficam em `.dev.vars` (local) e, em produção, como **secrets do Worker** (`wrangler secret put`), digitados pelo próprio usuário.
- Valores públicos podem ficar no código ou em variáveis `PUBLIC_*`: número do WhatsApp, `contato@rossosoftware.com`, `PUBLIC_TURNSTILE_SITE_KEY`.
- O `.env.example` contém só nomes de variáveis e comentários, nunca valores reais.
- **Antes de mostrar os comandos de commit**, o Claude verifica o que entra: `git status`, revisão do diff e uma busca por padrões de segredo (`re_[A-Za-z0-9]`, `0x4[A-Za-z0-9_-]{20,}`, `RESEND_API_KEY=.`, `SECRET_KEY=.`). Se algo aparecer, para e avisa.
- Não pedir que o usuário cole segredos no chat.
- O Worker nunca devolve detalhes de erro internos ao cliente (só mensagem genérica; detalhes vão para o log).
- DNS: o domínio tem registros de **Email Routing** (MX/SPF) e do **Resend** (`send`, DKIM, `_dmarc`). **Nunca remova nem altere** esses registros. Só adicione o que o Worker precisar.

## Ideias futuras

Fora do escopo atual; só entram com decisão do titular.

- **Símbolo RS em 3D (three.js):** Sprint 6 opcional, pós-lançamento. Contorno do símbolo em 3D, carregado sob demanda (lazy) só no desktop e só quando visível, com orçamento de performance definido antes. Hoje está descartado pelo peso (~150 KB gzip) e pela identidade 2D (ADR-017).

## Licença

Sem arquivo LICENSE (todos os direitos reservados). O README explica que o código é público para fins de portfólio e que a marca Rosso Software, o logo e os textos são de uso exclusivo (ADR-006).

## Ritual de fim de sprint

1. `npm run build` e `npm run lint` (+ `npm test` a partir do Sprint 4) sem erros.
2. Preencher o **Registro de execução** do arquivo da sprint (o que foi feito, desvios, pendências, saída resumida do build/lint).
3. Atualizar `docs/decisions.md` e este arquivo se algo mudou.
4. Verificação de segredos e lista de commits (comandos completos).
5. **Parar** e esperar o ok do usuário. A sprint seguinte começa em sessão nova.
