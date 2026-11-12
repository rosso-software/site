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
| 007 | Hospedagem: Cloudflare Workers | Aceita (custos no plano gratuito conferidos no Sprint 5) |
| 008 | Formulário: Resend + Turnstile + honeypot | Aceita |
| 009 | Animações: GSAP/useGSAP + Lenis, marquee em CSS | Aceita (marquee removido, ADR-016) |
| 010 | Componentes: shadcn/Radix e 21st.dev caso a caso | Aceita |
| 011 | Contraste: carmim claro para texto pequeno | Aceita |
| 012 | Favicons e OG exportados do Figma | Aceita (OG e logo claro na 5b; favicons finais no pré-lançamento) |
| 013 | Imagens com vite-imagetools | Aceita |
| 014 | Variáveis de ambiente com prefixo `PUBLIC_` | Aceita |
| 015 | Fluxo Git: commits pelo usuário, sprints em branch + PR, rebase and merge | Aceita (merge e limpeza no Sprint 5) |
| 016 | Seção Stack removida | Aceita |
| 017 | three.js fora do site por enquanto | Aceita |
| 018 | Intro de marca + hero tipográfico | Aceita (fontes recortadas na 5b) |
| 019 | Segurança do formulário e do site (modelo de ameaças) | Aceita (invocation logs desligados, ADR-025) |
| 020 | Automação fora do escopo (por enquanto) | Aceita |
| 021 | Páginas de case (`/cases/<slug>`) | Proposta (futuro) |
| 022 | SEO técnico gerado no pré-render | Aceita |
| 023 | Testes e2e de acessibilidade e CSP (Playwright + axe) | Aceita |
| 024 | Domínio: Custom Domain + Redirect Rule do `www` | Aplicado em 2026-11-12 |
| 025 | Política de privacidade revisada (LGPD) | Aceita |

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

**Versões instaladas no Sprint 4 (2026-10-27):**
- **Novas:** zod 4.6.7, resend 6.35.0, vitest 5.0.5.
- **Atualizadas em commit separado** (para reverter sozinho): wrangler 4.151.3 → 4.154.0 e @cloudflare/vite-plugin 1.64.0 → 1.65.0. O plugin passou a usar o workerd `1.20261019.1`; o `compatibility_date` continua `2026-10-12` (a regra acima segue valendo; a data não foi adiantada para não mudar o runtime no mesmo commit).
- **`"packageManager": "npm@11.19.0"`:** o build image do Workers Builds vem com npm 10.9.2, e esse campo é a única forma de trocar a versão (a doc pede versão exata). O Node vem do `.nvmrc` (24), que o build image lê.
- **`npm audit`:** 4 vulnerabilidades (3 moderadas, 1 alta) antes e depois da atualização, todas do `undici` 7.29.1 dentro do miniflare. O wrangler de topo já usa o undici corrigido, mas o vite-plugin 1.65.0 (`latest`) fixa por dentro o wrangler 4.152.0. Afeta só as ferramentas de dev/build. Fica para o próximo vite-plugin (Dependabot).

**Diferenças de API encontradas no Sprint 4:**
- **Zod 4:**
  - `z.email({ error })` no lugar de `.email()`;
  - `z.flattenError(err).fieldErrors` no lugar de `err.flatten()`;
  - `.trim().max().pipe(z.email())` para validar o formato depois do trim.
  - `z.config({ jitless: true })`: sem ele, o Zod testa `new Function` ao iniciar e a CSP registra uma violação de `script-src` (ADR-019).
- **Resend 6:** `replyTo`; erros voltam como `{ data: null, error: { name, statusCode, message } }` (sem exceção), e o `name` é um código fixo (`invalid_api_key`, `daily_quota_exceeded`…).
- **wrangler 4.154:**
  - `secrets.required` no `wrangler.jsonc` gera os tipos sem depender do `.dev.vars`; sem ele, o `wrangler types` passou a inferir variáveis do `.env` (e punha `PUBLIC_WHATSAPP_NUMBER` no `Env` do Worker);
  - `ratelimits` (binding de rate limit, períodos de 10 ou 60 s);
  - **Worker Previews:** não herdam configurações de produção. O bloco `previews` aceita `vars` e `ratelimits`, mas **recusa `secrets`** (aviso "Unexpected fields found in previews field"), apesar de o JSON schema listar a chave. Secrets das previews: `wrangler preview base-config secret put`. O preview command padrão do Workers Builds é `npx wrangler preview`.
- **@cloudflare/vite-plugin 1.65:** o `vite build` grava `dist/<worker>/.dev.vars` com os valores locais (para o `vite preview`); o `vite preview` lê esse arquivo, não o `process.env`. Ver a regra de segurança no `CLAUDE.md`.
- **Vite 8:** o CORS padrão do dev/preview repete `Access-Control-Allow-Origin` para origens localhost em todas as respostas; desligado (`server.cors`/`preview.cors: false`) para o local se comportar como a produção.
- **React 19.3:** `useEffectEvent` estável, usado no `TurnstileWidget` para os callbacks.

**Versões instaladas na Sprint 5b (2026-11-01).**
- **Dependabot #5** (mergeado pelo titular): typescript-eslint 8.72.0 → 8.72.1. **#6** (TypeScript 7) ignorado e fechado (`@dependabot ignore this major version`), pelo motivo acima.
- **Novas (dev):** `@playwright/test` 1.64.1 e `@axe-core/playwright` 4.14.0 (ADR-023); `subset-font` 2.9.0, `harfbuzzjs` 1.6.4, `fontverter` 2.0.0 e `inter-ui` 4.1.1 (fontes, ADR-018). Todas com mais de 7 dias de publicação; nenhuma tem script de instalação, então o `allowScripts` não mudou e o Workers Builds não baixa navegador.
- **Removida:** `@fontsource-variable/inter` (a origem do Inter passou a ser o `inter-ui`, ADR-018).
- **Lighthouse 13.5.0** rodado via `npx` no scratchpad, fora das dependências (a 13.6.0 tinha 4 dias).
- **`npm audit`:** produção 0; dev 17 (16 moderadas, 1 alta), as mesmas da 5a (`minimatch` na cadeia do ESLint, `undici` no vite-plugin 1.65). As dependências novas não acrescentaram nenhuma.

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

**Custos no plano gratuito (consulta em 2026-10-31, Sprint 5).**

| Recurso | O que a documentação diz | Fonte |
|---|---|---|
| **Workers** (base) | Plano Free: 100.000 requisições/dia e 10 ms de CPU por invocação. "Requests to static assets are free and unlimited": as páginas e os assets não contam; só `/api/*` (`run_worker_first`) invoca o Worker. | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| **Rate Limiting** (binding `ratelimits`) | A página do binding e a de preços dos Workers **não citam preço nem restrição de plano**; a única exigência é o Wrangler ≥ 4.36. O binding já funciona na conta (deploy do Sprint 4). Cada chamada a `limit()` acontece dentro de uma requisição do Worker, que já está no limite de 100 mil/dia. | [Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) |
| **Turnstile** | Plano Free: "Free"; até 20 widgets por conta, 10 hostnames por widget, desafios ilimitados. Usamos 1 widget com 2 hostnames. | [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) |
| **Workers Builds** | Plano Free: 3.000 minutos de build por mês, 1 build por vez, timeout de 20 min. Sem preço no Free (no pago, minuto extra a US$ 0,005). O `npm run build` local leva segundos; o tempo no CI aparece no log de cada build. | [Builds limits & pricing](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) |
| **Worker Previews** | A página não cita preço; no Free, até 100 previews por Worker e 100 deploys por preview (os mais antigos são apagados). Não diz se as requisições de preview entram no limite diário do Worker; por segurança, contamos que entram. | [Previews](https://developers.cloudflare.com/workers/previews/) |

**Conclusão:** nenhum dos quatro tem cobrança no plano gratuito, no uso atual. Os limites que importam são os 100 mil pedidos/dia do Worker (só a API conta) e os 3.000 minutos de build/mês. **Lacuna:** a documentação não fala de preço do binding de rate limit nem diz se as previews contam no limite diário. Vale reconferir as fontes acima se a conta mudar de plano.

## ADR-008 — Formulário: Resend + Turnstile + honeypot
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** Resend (domínio `rossosoftware.com` já verificado) com from `Site Rosso <site@rossosoftware.com>`, to `contato@rossosoftware.com` e `replyTo` = visitante. Anti-spam com Turnstile validado no servidor (`siteverify` + `CF-Connecting-IP`) e um campo honeypot (preenchido → 200 silencioso, sem envio). Respostas: 422 (Zod, erros por campo), 403 (Turnstile), 500 genérico.

**Consequências.** Chave do Resend nova e exclusiva do site, com permissão "Sending access". Em dev, chaves de teste do Turnstile.

**Implementação (Sprint 4, 2026-10-28).**
- **Ordem do handler** (`worker/contact.ts`): `Origin` → rate limit → `Content-Type` (415) → tamanho (413) → JSON (400) → honeypot (200 silencioso) → Zod (422) → Turnstile (403) → Resend (200/500). As checagens que não leem o corpo vêm primeiro; o Turnstile e o Resend só são chamados para envios válidos.
- **Rate limit (aprovado pelo titular):** binding nativo `ratelimits`, chave `contact:<CF-Connecting-IP>`, **2 requisições a cada 60 s**, 429 com `Retry-After: 60`.
  - O titular pediu 5 a cada 10 min, mas o binding só aceita períodos de 10 ou 60 s.
  - **1/60 s** ficaria mais perto em taxa (até 10 a cada 10 min), mas bloquearia a nova tentativa depois de um 403 do Turnstile ou de uma falha de rede. **2/60 s** permite essa tentativa e limita a 20 a cada 10 min.
  - A doc avisa que a contagem é aproximada, por local da Cloudflare, e eventualmente consistente; também desaconselha IP como chave (IPs compartilhados). Num form anônimo, o IP é a única identidade disponível, e o limite folgado reduz o risco de bloquear quem divide IP.
  - Requisições sem token válido do Turnstile param no 403 e não gastam cota do Resend. O rate limit protege contra rajadas e economiza chamadas ao siteverify.
  - **Evolução futura:** um **contador global diário com Durable Object** (teto rígido de envios por dia), para proteger de verdade a cota do Resend (100/dia no plano grátis, compartilhada com o envio do Gmail do titular). A doc recomenda Durable Objects quando o limite precisa ser exato.
  - As previews usam outro `namespace_id`, para não dividir o contador com a produção.
- **Sem e-mail de confirmação para o visitante (decisão do titular).**
  - Uma auto-resposta transformaria o form num disparador de e-mails para qualquer endereço digitado (um terceiro receberia mensagens em nome da Rosso), mesmo com o Turnstile.
  - Também gastaria o dobro da cota do Resend.
  - A tela de sucesso já confirma o envio.
  - **Alternativa futura:** auto-resposta com volume maior e proteções adicionais, como o contador global acima e uma confirmação de e-mail antes de responder.
- **Origin:** allowlist em `ALLOWED_ORIGINS` (exata ou curinga `https://*.dominio`); localhost só quando o próprio Worker roda em localhost. Origem ausente ou desconhecida → 403. Nenhum cabeçalho CORS.
- **Respostas:** mensagens genéricas em pt-BR (`ContactApiResponse` no schema compartilhado); o 422 traz uma mensagem por campo. O front mapeia 429/403/5xx para textos próprios e sempre oferece o WhatsApp no erro.
- **Front:** `ContactForm` carregado com `React.lazy` quando a seção se aproxima (`useInView`, 800px de margem), esqueleto pré-renderizado com a mesma altura (sem CLS), `FormLoadBoundary` se o chunk falhar, Turnstile em modo explícito (`size: flexible`, `language: pt-br`, `reset` depois de cada envio).

## ADR-009 — Animações: GSAP/useGSAP + Lenis, marquee em CSS
**Data:** 2026-10-20 · **Status:** Aceita

**Decisão.** GSAP + ScrollTrigger via `@gsap/react` (`useGSAP` com `scope`, cleanup automático, seguro no StrictMode) e `gsap.matchMedia` para desktop/mobile/reduced motion. Lenis num `SmoothScrollProvider`, sincronizado com o ScrollTrigger. Marquee da stack em CSS (`@keyframes` com `translateX`), sem JS. *(Sem efeito desde o ADR-016: a seção Stack foi removida.)*

**Alternativas.** **Motion (Framer Motion):** ótimo para microinterações, mas limitado em scrollytelling (pin, scrub, timelines). Pode ficar só dentro de um componente do 21st.dev que dependa dele. **ScrollSmoother (GSAP):** exige uma estrutura de wrapper mais invasiva.

**Exceção à regra "só transform/opacity":** o desenho do símbolo anima `stroke-dashoffset`. É exigência do briefing, roda uma vez e é barato (dois paths). Desde o ADR-018, o desenho acontece na intro de marca, não no hero.

**Sprint 3a (2026-10-23).**
- *(Substituído pelo ADR-018: o desenho foi para a intro, com 0,8s por letra e 1,2s no total.)* **Duração do desenho acima de 1s:** 1,2s por letra, com o `s` começando na metade do `r` (≈ 1,8s no total). É a animação de assinatura da marca, roda uma vez no carregamento e não bloqueia nada: o h1 já está visível e os CTAs entram aos 0,3s, em paralelo. Com 1s no total, o traço ficava apressado.
- **h1 do hero sem reveal (decisão do titular):** o h1 é o elemento de LCP. Escondê-lo até o JS hidratar atrasaria o LCP para depois do download do bundle (~147 KB gzip), contra a meta de Lighthouse mobile 90+. Só subtítulo, CTAs e "Role para explorar" (`data-hero-reveal`) entram em sequência. Verificado: LCP = `h1#hero-titulo`.
- **Gate de movimento (`lib/animation/motionGate.ts`):**
  - **Estado inicial:** o script inline do `<head>` põe `.js-motion` no `<html>`, e o `global.css` esconde `[data-reveal]`, `[data-hero-reveal]` e os paths do símbolo só sob essa classe **e** `prefers-reduced-motion: no-preference`. Ativar o reduced motion depois do load mostra tudo só pelo CSS.
  - **Entradas com `fromTo`:** um `from` leria o `opacity: 0` do CSS como valor final.
- **Rede de segurança:**
  - O mesmo script remove `.js-motion` após 4s se o app não marcou `data-motion-ready` (`markMotionReady()` no `mountPage`, antes de hidratar). Se o JS falhar ou demorar demais, o conteúdo aparece sem animação.
  - Hero e `useReveal` consultam `isMotionGateActive()` antes de animar entradas: com a classe já removida, o conteúdo está visível, e animar a partir de `opacity: 0` faria piscar (some e reaparece).
- **Condições do `gsap.matchMedia`:** a intro do hero e os reveals dependem só de `MEDIA.motionOk`, porque o `matchMedia` reverte e repete uma animação quando qualquer query da condição muda (cruzar 1024px faria tudo sumir e entrar de novo). O parallax do símbolo tinha a sua condição (`motionOk and desktop`); com o ADR-018, o símbolo saiu do hero e o parallax passou para a grade de fundo. `MEDIA.desktop` passou de 768px para 1024px (o `lg`, onde o hero e o portfólio mudam de layout).
- **Header:** o fundo é uma camada própria (`surface/80` + `backdrop-blur-md` + borda) que só transiciona `opacity`, em CSS, porque depende de estado (`useScrolled`) e não de scrub. **Alternativa já combinada** se o teste no Android travar: tirar o `backdrop-blur` no mobile e usar fundo sólido com opacidade (`bg-surface/95`, blur só a partir de `lg`).
- **Menu mobile em CSS, não em `useGSAP`:** o Radix Dialog espera o `animationend` para desmontar o conteúdo, então painel, itens (stagger por `animation-delay`) e o ícone ≡ ↔ X (`translate`/`rotate` das linhas, `MenuIcon`) usam `@keyframes`/transições do `@theme`, todos com `motion-reduce`. O GSAP fica com o que depende do scroll.

**Sprint 3b (2026-10-27).**
- **Portfólio fixado (`Portfolio.tsx`):**
  - **Só desktop com movimento:** o layout horizontal usa classes `lg:motion-safe:`. Com reduced motion no desktop, os cards viram uma grade de 2 colunas (um trilho horizontal sem pin seria só scroll lateral escondido); sem JS, fica o scroll nativo do Sprint 2.
  - **`data-pinned`:** o JS marca o wrapper antes de criar o trigger, e o CSS (`group-data-pinned/pin:`) troca o `overflow-x-auto` do trilho por `visible`, para o `x` do GSAP não disputar com o scroll nativo. O cleanup remove a marca.
  - **Pin + `x` em scrub 1:1** (`end: +=distância`, `invalidateOnRefresh`). O `start` centraliza o trilho abaixo do header (`--spacing-header`), com no mínimo 24px de folga.
  - **Guarda de distância (pedido do titular):** sem overflow, não há pin. Como a distância depende do layout, ela é conferida de novo depois de cada `refresh` do ScrollTrigger, num `requestAnimationFrame` (criar ou matar um pin dentro do próprio refresh deixaria as posições abaixo defasadas); se mudou, o pin é criado ou desfeito e um novo `refresh` é pedido.
  - **`refreshPriority: 1`:** quando o `matchMedia` recria o pin (voltar ao desktop), ele nasce depois dos triggers das seções de baixo. Com prioridade maior, é recalculado primeiro e o espaçamento entra nas posições delas.
  - **Indicador de progresso (pedido do titular):** contador "01 / 04" (card mais visível) + barra de 1px em `brand` por `scaleX`, `aria-hidden`, visível só sob `data-pinned`. Larguras e posições medidas só no refresh, para o `onUpdate` não ler layout.
  - **Teclado:** `focusin` num card leva a página (`scrollTo(top)` imediato do `SmoothScrollApi`) ao ponto do pin em que aquele card fica no início do trilho. Sem isso, o Tab focaria um link deslocado para fora da tela pelo `x`.
- **Timeline (`Process.tsx`):**
  - **Linha:** `scaleY` 0 → 1 em scrub, de `top 60%` a `bottom 60%` do rail, então a ponta fica sempre a 60% da tela. Estado inicial no gate CSS (`.js-motion [data-timeline-line]`); sem JS ou com reduce, a linha aparece completa.
  - **Destaque das etapas:** uma camada `bg-brand` atrás do número entra por `opacity` quando a ponta chega ao centro do círculo (`toggleActions: 'play none none reverse'`). O `start` usa `offsetTop`, que ignora o `y` do reveal da etapa. O número é branco nos dois estados (21:1 sobre preto, 8,4:1 sobre carmim), então o destaque não depende de cor de texto nem baixa o contraste.
  - Só `MEDIA.motionOk` como condição: a timeline é igual no desktop e no mobile.

**Sprint 5a (2026-10-31).**
- **Cards do portfólio maiores, 1ª versão (substituída no mesmo sprint, ver abaixo):**
  - **Largura:** `--spacing-portfolio-card` (`global.css`), alvo de 76vw limitado pela altura da tela, para o card inteiro (imagem 16:10 + informações) e a barra de progresso caberem abaixo do header no pin.
  - **Telas largas e baixas** (proporção ≥ 17:10, a maioria das janelas de notebook): com a informação embaixo, o limite de altura deixaria o card com ~45vw. Nelas a informação vai para uma coluna ao lado da imagem (variante `pin-wide`), e a largura passa a `min(82vw, altura × 1,6 + 20,5rem)`.
  - **Medido no Playwright:** 1440×900 → 902px; 1366×640 → 1070px; 1536×730 → 1214px; 1920×950 → 1566px; 1024×768 → 691px. Pin sempre inteiro na tela; com os dados de pior caso, nome/categoria/descrição têm limite de linhas só no pin (texto completo no `title`).
  - **Trilho sangra até a borda direita;** a distância do pin passou a ser "até o último card alinhar com a coluna" (`trackTravel`), não o overflow do trilho. Espaço de 6rem entre cards, para a coluna de informação não parecer do card seguinte.
  - **Mobile e reduced motion no desktop:** coluna única de cards grandes (antes, grade de 2 colunas).
- **Cards do portfólio, versão final (pedido do titular, referência de estrutura: lecdt.com):** a 1ª versão foi descartada porque a informação ficava desconectada da imagem e o layout mudava entre telas (embaixo ou ao lado).
  - **Card único** com borda e `rounded-md`: imagem full-bleed no topo e faixa de informação dentro do card (nome + categoria em pílula, descrição em 1 linha no pin, botão circular com seta só quando há destino). Número "01" no canto superior esquerdo da imagem e "Projeto conceito" no direito. Tags de stack fora do card (ficam no data, ADR-021).
  - **Telas baixas (aprovado: a+b+c):** (a) no pin a imagem é 16:9 com `object-cover`, cortando os 5% de margem de segurança em cima e embaixo da arte 16:10 (no mobile e com reduced motion, a arte aparece inteira); (b) faixa compacta, descrição em 1 linha por `line-clamp` (texto inteiro no DOM); (c) respiro do pin de 24 para 16px e contador mais perto do card. Token: `min(76vw, (100svh − header − 10rem) × 16/9)`.
  - **Medido no Playwright:** 1366×640 → 725px (53vw); 1440×900 → 1094px (76vw); 1536×730 → 885px (58vw); 1920×950 → 1276px (66vw); 390 → largura total, sem pin. Pin inteiro na tela em todas.
  - **Clique:** o link do botão circular cobre o card inteiro (`::after`), com um só nome acessível; hover/toque (borda carmim, imagem 1,5% maior, seta) só em card clicável, sem movimento com reduced motion.
- **Reveal do título como bloco:** cada `SectionHeading` entra inteiro, em vez de três reveals (eyebrow, h2, intro) iguais em toda seção (improve-animations, coesão).
- **Feedback de toque:** `active:scale-[0.97]` nos botões (150ms, `--ease-out` forte), sem escala com reduced motion (fica só a cor); `-webkit-tap-highlight-color: transparent` e `touch-action: manipulation` nos controles (emil-design-eng, mobile-native).
- **`--ease-out`** do Tailwind trocado por `cubic-bezier(0.23, 1, 0.32, 1)`: a curva padrão é fraca para resposta de UI (improve-animations).
- **Menu mobile mais curto:** painel 300ms, itens 350ms com 80 + 40ms de atraso (antes 450/500 + 120/60ms): de ~860ms para ~590ms até o último item.
- **Pulso do "Role para explorar"** pausa quando a dica some (antes, o loop infinito continuava rodando invisível).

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

**Sprint 5b (2026-11-01).**
- **Entregues pelo titular:** `og-image.png` (1200×630) e um arquivo novo, `logo-light.png` (512×512, símbolo carmim sobre branco), para o `logo` do JSON-LD: o Google mostra o logo sobre fundo branco, e o `icon-512.png` (carmim sobre preto) ficaria escuro lá. Os dois são PNG opacos.
- Enquanto o OG não chegava, entrou um placeholder neutro (preto, só o texto "imagem provisória"), com aviso em todo build; saiu quando a arte chegou.
- **O build confere** que os dois existem com as dimensões declaradas em `src/data/seo.ts` e falha se não (`scripts/prerender.ts`): uma exportação errada só apareceria no preview de uma rede social ou no Search Console.
- Favicons continuam os provisórios do Sprint 1 (pendência do titular).

**Pré-lançamento (2026-11-03, branch `lancamento/pre-dominio`).**
- **Favicons finais entregues pelo titular:** `favicon-32.png` (32×32), `apple-touch-icon.png` (180×180) e `icon-512.png` (512×512, símbolo dentro da área segura maskable: no máximo 35,9% da largura a partir do centro, limite de 40%). Fundo preto, símbolo sólido carmim.
- **Convertidos para RGB sem alfa** (os cinco PNG do `public/`, com os pixels RGB conferidos idênticos): já eram opacos, mas tinham canal alfa.
- **`favicon.svg` removido** (arquivo, `<link>` nas três páginas e entrada do manifest, decisão do titular): era a derivação do Sprint 1, com cantos arredondados e outro respiro, e o Chrome e o Firefox preferem o SVG quando ele está declarado, então o PNG final nunca apareceria na aba. Se voltar, precisa ser refeito a partir da arte final.
- **Manifest:** o `icon-512.png` aparece em duas entradas, uma `"purpose": "any"` e outra `"maskable"`. É o mesmo efeito de `"any maskable"`, que o Chrome DevTools marca como desaconselhado. Sem 192×192: o manifest tem `display: browser` (não é PWA instalável) e nada o exige.
- **`apple-touch-icon` com `sizes="180x180"`** explícito. A 404 tem só o ícone 32 (decisão do titular).
- **O build confere os ícones a partir das declarações** (`scripts/prerender.ts`): todo `<link rel="icon|apple-touch-icon">` das páginas e da 404 e todo ícone do manifest precisa de `sizes="NxN"`, e o arquivo precisa existir como PNG com esse tamanho e **sem alfa** (tipo de cor sem alfa e sem `tRNS`). A exigência de opacidade vale também para o OG e o logo. O `e2e/structure.spec.ts` confere que os ícones declarados respondem 200 como `image/png`.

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

**Sprint 5a (2026-10-31): cards maiores.**
- Larguras `480;800;1200;1600;2000` (antes até 1200), para os cards de até ~82vw no desktop e telas 2x. O `sizes` (`ProjectCard.tsx`) faz o celular parar na de 1200 (390px a 3x ≈ 1050px reais); conferido no Playwright: 390@3x → 1200, 1440@1x → 1200, 1440@2x → 2000.
- O `<img>` de fallback agora é o WebP de 2000 (o imagetools usa a maior largura). Ele só é baixado por navegador sem suporte a `<source>` com AVIF/WebP, o que não acontece nos navegadores suportados.
- Placeholders refeitos em 2000×1250, para a variante de 2000 não sair ampliada. Dimensões recomendadas para as artes no README.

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

**Merge e limpeza (pedido do titular, 2026-10-31, Sprint 5).**
- **"Rebase and merge"** no GitHub, sem squash: os commits curtos de cada assunto chegam à `main` como foram escritos, e o histórico fica linear.
- Depois do merge, a branch é **apagada** no GitHub (botão "Delete branch") e localmente (`git branch -D sprint-N/<tema>`; o `-D` é necessário porque, com rebase, os commits na `main` têm outros hashes e o Git não reconhece a branch como mesclada).
- A branch seguinte nasce da `main` atualizada: `git switch main && git pull && git switch -c sprint-N/<tema>`.
- Sprint dividido em fases (5a, 5b): uma branch e um PR por fase.
- **Descrição do PR** em markdown, direto na resposta do chat, em todo fechamento: Resumo, O que mudou, Decisões, Como testar, Commits, Pendências (ritual no `CLAUDE.md`).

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
- **Destaque visual:** o desenho do símbolo na intro de marca já cumpre esse papel (ADR-018).

**Alternativa considerada para o futuro.** Um **Sprint 6 opcional, pós-lançamento**, com o símbolo RS em 3D (contorno), com estas condições:
- **lazy-load** só no desktop e só quando o elemento estiver visível;
- **orçamento de performance** definido antes (peso máximo de JS, impacto no LCP/TBT medido no Lighthouse);
- fallback para o símbolo 2D atual.

**Consequências.** Nenhuma dependência nova. A ideia fica registrada em "Ideias futuras" no `CLAUDE.md`.

## ADR-018 — Intro de marca + hero tipográfico
**Data:** 2026-10-25 · **Status:** Aceita

**Contexto.** Na primeira versão da 3a, o símbolo era desenhado ao lado do h1 e tinha parallax. O titular mudou a direção do hero: o símbolo vira uma **abertura de marca** e o hero passa a ser **tipográfico/editorial**, com o h1 como protagonista. O estilo editorial da Lecdt serviu de inspiração, sem copiar layout nem textos.

**Decisão.**
- **Intro (`components/intro/IntroOverlay.tsx`):** overlay preto com o `RossoSymbol` centralizado. Sequência de 2,5s (`INTRO` em `presets.ts`):
  - desenho com `getTotalLength()` (1,2s; o `s` começa na metade do `r`);
  - pausa de 0,2s;
  - desfazer o desenho (0,5s);
  - cortina `yPercent: -100` (0,6s, `power3.inOut`).

  A entrada do hero começa a 40% da cortina (`revealSite()` → `onIntroReveal`).
- **Regras de performance e acessibilidade:**
  - **Site renderizado por baixo desde o primeiro paint.** O overlay é pré-renderizado, mas só aparece sob `.js-motion.js-intro`. A classe `js-intro` vem do script inline do `<head>` (só no `index.html`), antes do primeiro paint. Sem flash e sem esperar o JS para cobrir a página.
  - **Só na primeira visita da sessão** (`sessionStorage`, chave `rosso:intro-seen`, gravada quando a intro começa) e **sem hash na URL**: um link direto para uma seção (ex.: `/#contato` vindo do WhatsApp) vai direto ao conteúdo.
  - **Pulável:** `pointerdown`, `keydown` ou `wheel` → `timeline.progress(1)`.
  - **Reduced motion e sem JS:** a intro não existe (`[data-intro] { display: none }` fora do gate).
  - **Rede de segurança de 4s:** também remove `js-intro`.
  - **Hidratação tardia (> 2s desde a navegação):** pula o desenho e só levanta a cortina, para a tela preta não somar 2,5s ao download.
  - **Scroll:**
    - durante a intro, `overflow: hidden` no `<html>` (CSS, cobre também o tempo antes da hidratação) e `lenis.stop()`;
    - no fim, `lenis.start()` + `ScrollTrigger.refresh()`;
    - `scrollbar-gutter: stable` evita salto lateral quando o scroll é liberado.
  - **Acessibilidade do overlay:** `aria-hidden="true"`, sem elementos focáveis. O Tab também pula a intro e cai no link "Pular para o conteúdo".
  - **`stop()` antes de o Lenis existir:** o efeito da intro roda antes do efeito do provider que cria o Lenis, então o `SmoothScrollProvider` guarda o pedido e cria o Lenis já parado. O menu mobile passou a chamar `start()` só ao fechar (no cleanup), não na montagem, porque isso cancelava o `stop()` da intro.
- **Tipografia:**
  - **Inter Display nos títulos:** é o Inter variável com eixo `opsz` (`inter-latin-opsz-normal` + `inter-latin-opsz-italic`, itálico verdadeiro). Com `font-optical-sizing: auto`, um arquivo serve o texto e os títulos grandes.
  - **Outfit** fica só no logo (`--font-logo`, peso 400); o 500 saiu.
  - **h1:** `clamp(3rem, 8vw, 7.5rem)`, `leading` 0,95, tracking −0,04em. "pedido fechado" em itálico `brand-light` (5,6:1 sobre preto). No desktop, quebra em 4 linhas definidas em `data/hero.ts` (`titleLines`).
  - **Eyebrow** próprio: "Rosso Software — sites, sistemas & automações".
  - **Preload:** Inter opsz normal + italic e Outfit 400.
- **Fundo do hero:** grade de linhas finas (`@utility bg-grid`: 1px, a cada 4rem, máscara radial; cor e traços na subseção "Grade com traços", abaixo), sem bitmap. Animações, só `transform`:
  - parallax leve no scroll;
  - deriva até 12px em direção ao ponteiro, só no desktop com mouse/trackpad.

  Com reduced motion, a grade fica estática.

**Alternativas.**
- **Manter o símbolo no hero:** competia com o h1 pela atenção e deixava o hero com cara de "logo grande + texto". Como intro, o símbolo tem o seu momento sem disputar espaço.
- **Foto de tecnologia (banco de imagens):** genérica, pesada para o LCP e contra a identidade minimalista.
- **Satoshi ou Instrument Sans em vez de Inter Display:** seria mais um arquivo de fonte (o Inter já é o texto do site). Com o eixo `opsz`, o Inter dá o corte de display sem nova família, e a Satoshi não está no `@fontsource`.

**Medições (Lighthouse mobile, mediana de 3 execuções, `npm run preview` local sem compressão do HTML, então só vale para comparar):**

| Variante | Score | FCP | LCP | SI | TBT | CLS |
|---|---|---|---|---|---|---|
| Baseline (hero com símbolo, Inter `wght` + Outfit 400/500) | 77 | 3,76s | 4,29s | 3,76s | 33ms | 0 |
| Intro + Inter opsz, italic no preload | 73 | 3,77s | 4,97s | 3,77s | 53ms | 0 |
| (a) sem o italic no preload | 69 | 3,77s | 4,52s | 3,77s | 32ms | **0,146** |
| Sem intro (URL com hash), sem o italic no preload | 70 | 3,76s | 4,51s | 3,76s | 32ms | 0,146 |
| Sem intro (URL com hash), italic no preload | 73 | 3,77s | 4,98s | 3,77s | 45ms | 0 |

- Em todas as variantes, o elemento de LCP é `h1#hero-titulo`.
- **A intro não muda o LCP nem o SI:** com e sem ela, os números são iguais. O aumento vem só das fontes: o Inter opsz pesa 73 KB (o `wght` tinha 48 KB) e o italic, mais 80 KB.
- **Tentativa (a), tirar o italic do preload:** baixa o LCP para 4,52s, mas a troca do itálico reflui as linhas do h1 no mobile e gera CLS de 0,146 (acima de 0,1).
- **Tentativa (b), pular o desenho no mobile:** não foi aplicada, porque a intro não pesa no LCP.
- **Estado atual:** italic no preload (CLS 0). Pendente de decisão do titular.

**Consequências.**
- A exceção do `stroke-dashoffset` à regra "só transform/opacity" (ADR-009) passa a valer para a intro, não para o hero.
- Os itens do ADR-009 sobre desenho e parallax do símbolo no hero ficam substituídos por este ADR.

**Grade com traços (2026-10-26).**
- **Pedido do titular:** grade um pouco mais visível e linhas que se colorem em carmim, seguindo um caminho.
- **Grade:**
  - linhas em `--color-grid-line` (#262626, antes `border` #1F1F1F), célula em `--spacing-grid` (4rem);
  - máscara um pouco mais aberta (`ellipse 65% 60%`).

  O token de cor não pode se chamar `--color-grid`: o Tailwind geraria uma utility de cor `bg-grid` que colide com a `@utility bg-grid` e pinta o fundo inteiro.
- **Traços em "cobra"** (estilo escolhido pelo titular). Um trecho aceso de 4 células, sólido com a cauda esmaecendo, anda pelas linhas da grade a 8 células/s e vira em ângulo reto.
  - **Implementação:** cada trecho reto é um trilho de 1px com `overflow: hidden`, alinhado à linha da grade por `calc(50% + (k − 0,5) × célula)` (as células da grade são centradas). Uma barra do tamanho da cobra atravessa o trilho com `xPercent`/`yPercent`, e a barra seguinte entra quando a cabeça chega à esquina.
  - **Custo:** só `transform`/`opacity` e nenhuma medição de layout (o percurso é uma razão de células).
- **Geometria** em `hero/gridTraces.ts`, separada por tela (`screens`), com caminhos pelas faixas livres em volta do texto:
  - desktop: 3 caminhos;
  - mobile: 2 caminhos.

  `toSegments` dispara erro num passo diagonal, então um caminho inválido quebra o build (o pré-render renderiza a grade).
- **Regras:**
  - as barras começam transparentes: sem JS e com reduced motion, nada vermelho aparece;
  - os traços esperam a intro (`onIntroReveal`) e começam 1s depois, junto com o fim da entrada do hero;
  - um `ScrollTrigger` pausa a timeline com o hero fora da tela.
- **Organização:** o `HeroGrid` passou a cuidar de todo o próprio movimento (parallax, deriva do ponteiro e traços); o `Hero` ficou só com a entrada e o hint.
- **`MOTION_CONDITIONS` ganhou `motionOk`:**
  - O `gsap.matchMedia` só chama a função quando pelo menos uma condição bate. Com só `isDesktop` e `reduceMotion`, o mobile sem reduced motion não batia nada e os traços não rodavam.
  - Também vale para a timeline da 3b.
- **Alternativas:**
  - área da grade sob o cursor em vermelho (preterida pelo titular);
  - SVG com `stroke-dashoffset` (repaint a cada frame num loop infinito e nova exceção à regra);
  - estilos "desenha e apaga" e "cometa" (preteridos pelo titular).
- **Lighthouse mobile:** sem mudança relevante. LCP mediano ~5,0s (antes 4,97s), CLS 0, TBT ~62ms (antes ~53ms), score 72–73. O FCP subiu ~0,1s, coerente com o JS `main` 1 KB gzip maior.

**Fontes recortadas (Sprint 5b, 2026-11-01).**
- **Contexto:** as duas fontes do Inter no preload somavam 153 KB (normal 73 + itálico 80) e disputavam a banda com o CSS e o JS no carregamento mobile. O design usa só os pesos 400 e 500 e o itálico só no destaque do h1 (sempre ≥ 48px).
- **Decisão:** `scripts/subset-fonts.ts` (`npm run fonts`) gera dois arquivos versionados em `src/assets/fonts/`:
  - `inter-latin-normal.woff2` (**51 KB**): variável, eixo `opsz` inteiro (14–32, o corte "Display" dos títulos) e `wght` limitado a **400–500**;
  - `inter-latin-italic-display.woff2` (**25 KB**): instância estática em `opsz` 32 e peso **500**.
  - Features OpenType: só as que o navegador aplica sozinho (`ccmp`, `locl`, `rvrn`, `rlig`, `liga`, `clig`, `calt`, `kern`, `mark`, `mkmk`) e `tnum` (`tabular-nums`).
- **Caracteres (os mesmos nos dois arquivos):**

  | Faixa | Conteúdo |
  |---|---|
  | `U+0020-007E` | Basic Latin (inclui `R$`) |
  | `U+00A0-00FF` | Latin-1 Supplement: á, à, â, ã, ç, é, ê, í, ó, ô, õ, ú, ü, ×, ·, « » |
  | `U+0100-017F` | Latin Extended-A (nomes e palavras estrangeiras: ł, ő, š, Œ…) |
  | `U+02BB-02BC`, `U+02C6`, `U+02DA`, `U+02DC` | apóstrofos modificadores e acentos isolados |
  | `U+0300-0304`, `U+0308`, `U+0327` | acentos combinantes (texto decomposto) |
  | `U+2000-206F` | pontuação geral: — – “ ” ‘ ’ … • e espaços finos |
  | `U+20AC`, `U+2122` | € e ™ |
  | `U+2190-2193` | ← ↑ → ↓ |
  | `U+2212`, `U+FEFF`, `U+FFFD` | sinal de menos, BOM e caractere de substituição |

  O `@font-face` não declara `unicode-range`: cada estilo tem um arquivo só, e o que faltar cai na fonte do sistema por glifo.
- **Limites (o que fica de fora):**
  - **pesos fora de 400–500** (ex.: `font-semibold`, `font-bold`) não existem no arquivo: o navegador **sintetiza** o negrito a partir do 500;
  - **itálico fora do h1** (texto corrido, outro peso ou tamanho) usa a instância de título (opsz 32, peso 500), e outro peso sai sintetizado;
  - feature OpenType nova (ex.: `slashed-zero`, `ss01`) não tem efeito.
  - **Se o design mudar** (peso, itálico em outro lugar, feature nova), ajuste o script e rode `npm run fonts`. O mesmo vale para uma atualização do `inter-ui`.
- **Origem:** `inter-ui` 4.1.1 (arquivos oficiais do Inter 4.001, OFL), no lugar do `@fontsource-variable/inter` (removido). Os arquivos do Fontsource são divididos por subset: o `latin` **não tem `→`** e o Latin Extended-A fica num arquivo separado.
- **`gasp` + `prep`:** os arquivos oficiais não têm hinting nem essas tabelas; o build do Google Fonts (de onde vêm os do Fontsource) as acrescenta. Sem elas, o FreeType do Chrome no Linux/Android espaçava o texto pequeno diferente (+25px numa linha de 14px/500, ~4%). O script grava as mesmas tabelas (iguais byte a byte às do Fontsource, como o `gftools fix-unhinted`), num escritor SFNT mínimo (`scripts/sfnt.ts`). Medido no Chrome com fonte antiga × nova: **larguras idênticas** em 14, 16, 24, 72 e 120px, normal e itálico.
- **Verificação:**
  - **Visual:** screenshots 1440 e 390 antes/depois, com uma amostra com acentuação no h1 em itálico, num título, no texto corrido e no eyebrow em caixa alta ("ação, coração, está, você, à, ü, —, “ ”, R$, →"). Sem mudança de layout nem de quebra de linha; sobra um deslocamento subpixel de no máximo ~0,5px nas bordas do h1 de 120px (arredondamento dos deltas de variação depois de limitar o `wght`). O `→`, que antes vinha da fonte do sistema, agora é o do Inter.
  - **Automática:** `tests/fonts.test.ts` confere nos arquivos gerados a string de controle, o Latin Extended-A e outros caracteres em uso, e os eixos (`opsz` 14–32 e `wght` 400–500 no normal; itálico estático).
- **Preload por página:** a home pré-carrega normal, itálico e Outfit; a privacidade, só normal e Outfit (lá não há itálico).
- **Resultado (Lighthouse mobile, servidor local com brotli, mediana de 5):** Perf 95 → **97**, LCP 2,78 → **2,40s**, peso 339 → **265 KB**, CLS 0. O italic continua no preload: o CLS de 0,146 da tentativa (a) continua valendo.
- **Alternativas:** `pyftsubset`/fonttools (dependência Python num projeto Node); manter o Fontsource como origem (sem `→` e com o Ext-A num segundo arquivo); `font-display: optional` no itálico (mudança visual no primeiro acesso lento, descartado sem consultar).

## ADR-019 — Segurança do formulário e do site (modelo de ameaças)
**Data:** 2026-10-28 · **Status:** Aceita

**Contexto.** O repositório é público e o site recebe dados pessoais pelo formulário de contato (LGPD). A cota do Resend (100 e-mails/dia no plano grátis) é compartilhada com o envio do Gmail do titular, então abuso do formulário também derruba o e-mail dele. O titular pediu um conjunto explícito de medidas e um modelo de ameaças.

**Onde os dados existem.**
1. **Navegador:** o que o visitante digita. O site só guarda a marcação da intro (`sessionStorage`, sem dado pessoal). Quando o widget carrega (perto do formulário), o iframe do Turnstile grava `cf.turnstile.u` no `localStorage` da origem `challenges.cloudflare.com`. Nenhum cookie (medido em 2026-11-03, ADR-025).
2. **Cloudflare:**
   - o Turnstile trata IP e sinais do dispositivo para a verificação;
   - o rate limit mantém um contador por IP;
   - o Worker processa o pedido **só em memória**, sem banco de dados.
3. **Resend:** recebe o e-mail montado e mantém **logs dos envios por período limitado**.
4. **Gmail** (via Email Routing do domínio): a caixa onde a mensagem fica guardada e é respondida. A retenção de 12 meses (política de privacidade) é feita nela.
5. **Logs do Worker** (observability): só rota, status, motivo e código técnico, **sem dados pessoais**. Os invocation logs automáticos da plataforma, que guardariam cabeçalhos e o objeto `cf` de cada requisição, estão desligados (ADR-025).

**O que cada medida protege.**

| Medida | Protege contra | Onde |
|---|---|---|
| Rate limit (2 req/60 s por IP) | rajadas e scripts, gasto de cota e de siteverify | `worker/contact.ts`, `wrangler.jsonc` (ADR-008) |
| Checagem de `Origin` | envio a partir de outros sites (CSRF de formulário), uso da API por páginas de terceiros | `worker/origin.ts` |
| Turnstile no servidor | bots e envio automatizado; sem token válido, nada é enviado | `worker/turnstile.ts` |
| Honeypot | bots simples; resposta 200 igual à de sucesso, para o bot não perceber | `worker/contact.ts` |
| Zod no cliente e no servidor | dados malformados, tamanhos abusivos (o cliente não é confiável: o servidor valida de novo) | `src/lib/contact/schema.ts` |
| Limite de 10 KB lido em stream | corpos gigantes ou sem fim (sem `Content-Length`) | `worker/contact.ts` |
| `escapeHtml` no corpo do e-mail | HTML/script injetado no e-mail que chega ao titular | `worker/email.ts` |
| Sanitização do assunto | injeção de cabeçalho/assunto quebrado por `\r`, `\n` e caracteres de controle | `worker/email.ts` |
| CSP e cabeçalhos | XSS (scripts só do próprio site, do Turnstile e por hash; sem `'unsafe-inline'` em scripts), clickjacking (`frame-ancestors 'none'`), MIME sniffing, vazamento de referrer, APIs sensíveis (câmera, microfone, localização), downgrade para HTTP (HSTS) | `scripts/security-headers.ts`, `worker/http.ts` |
| Logs sem dados pessoais | exposição de PII nos logs (LGPD); exceções logam só o `name` | `worker/log.ts` |
| Segredos fora do bundle | vazamento das chaves: só secrets do Worker, nunca `PUBLIC_*`; `check:secrets` falha o build | `scripts/check-secrets.ts` |
| Dependabot + `npm audit` | dependências com vulnerabilidades conhecidas | `.github/dependabot.yml` |

**Decisões de detalhe.**
- **CSP gerada no build:**
  - **Hashes:** o script pós-build calcula os hashes dos scripts e estilos inline a partir do HTML final (comentários HTML ignorados) e grava o `dist/client/_headers`. Um hash escrito à mão quebraria em silêncio a cada mudança no script do `<head>`. Um `public/_headers` faz o build falhar, para nenhuma regra ser sobrescrita sem aviso.
  - **Exceção `style-src-attr 'unsafe-inline'`:** o HTML pré-renderizado tem atributos `style` do React (posições da grade do hero) e o Turnstile ajusta `style` no container. Estilo inline não executa código; scripts continuam só por origem ou hash.
  - **Sem `'unsafe-eval'`:** o Zod roda em modo `jitless` para não testar `new Function`.
  - **Testado** no Playwright, sem violações: intro, animações, Turnstile, envio, privacidade e 404.
- **Cabeçalhos da API:** o `_headers` não vale para respostas do Worker (doc da Cloudflare), então `worker/http.ts` aplica os mesmos cabeçalhos base, com CSP `default-src 'none'; frame-ancestors 'none'` e `Cache-Control: no-store`. Os valores ficam num módulo só (`worker/securityHeaders.ts`), usado pelo Worker e pelo script.
- **HSTS** `max-age=31536000; includeSubDomains`, sem `preload` (difícil de desfazer). Todo subdomínio futuro de `rossosoftware.com` vai precisar de HTTPS; os registros do Resend (`send`, `rsend`) são de e-mail e não servem páginas.
- **`X-Robots-Tag: noindex, nofollow` fora de `rossosoftware.com` (pedido do titular):**
  - **Assets:** regra de host no `_headers` (`https://:host.rosso-software.workers.dev/*`; o placeholder casa um rótulo de DNS e cobre o Worker e as previews).
  - **API:** o Worker marca toda resposta cujo host não seja `rossosoftware.com`.
  - Os endereços de teste nunca aparecem no Google. O domínio de produção continua indexável. Testado localmente com `Host` simulado; conferir com `curl -I` depois do deploy.
- **`check:secrets`** (fim do `npm run build`):
  - **Padrões e valores exatos:** procura em `dist/` os padrões do `CLAUDE.md` e, quando disponíveis localmente, os valores exatos de `RESEND_API_KEY`/`TURNSTILE_SECRET_KEY`. Nunca imprime o valor encontrado.
  - **Site key:** a única tolerância é a site key pública, **pelo valor exato** de `PUBLIC_TURNSTILE_SITE_KEY` (o secret tem o mesmo prefixo `0x4…`). Sem ela definida, nenhum `0x4…` é tolerado.
  - **`.dev.vars` local:** ignora só o `dist/<worker>/.dev.vars`, que nunca é publicado.
- **CORS do Vite desligado** no dev/preview, para o ambiente local não mascarar um CORS que a produção não tem.

**Fora do escopo do código.** A segurança das contas do titular: **2FA** em Gmail, Resend, Cloudflare e GitHub, e cuidado com quem tem acesso a elas. Se uma dessas contas cair, nenhuma medida acima protege os dados. As chaves reais são digitadas pelo titular (`wrangler secret put`, painel), nunca coladas no chat.

**Alternativas.**
- **reCAPTCHA/hCaptcha:** mais um terceiro e mais rastreamento; o Turnstile já está na Cloudflare.
- **Nonce na CSP:** exigiria gerar HTML por requisição; o site é estático e pré-renderizado, então hashes no build bastam.
- **KV para rate limit:** consistência eventual e limite de escritas no plano grátis; o binding nativo atende a proteção contra rajadas.

**Consequências.**
- **Turnstile:** todo script ou recurso externo novo precisa entrar na CSP (`scripts/security-headers.ts`).
- **Script ou `<style>` inline novo:** o hash entra sozinho no próximo build. Atributos `style` já são permitidos pela exceção.
- **Testes manuais de envio:** com o secret de teste do Turnstile e a chave real do Resend no `.dev.vars`, o dev e o preview enviam e-mails de verdade.
- **Verificação depois do deploy:** securityheaders.com e `curl -I` (pendência do titular).

**Verificação pós-deploy e auditoria de privacidade (Sprint 5a, 2026-10-31).** Nenhum e-mail enviado.
- **Formulário, revisão de código:** os valores digitados só existem no estado do React e no `fetch('/api/contact')`. `sessionStorage` guarda só a marca da intro; `history.pushState` só recebe âncoras de seção; os `console.*` do front são avisos de variáveis ausentes (sem dados) e os do Worker passam por `logEvent`, tipado sem campos do visitante. O Worker só fala com o siteverify (token, secret e IP, o mínimo da API) e com o Resend (o e-mail montado, que é o destino previsto). **Endurecimento:** o `<form>` ganhou `method="post" action="/api/contact"`; se um envio nativo escapasse do JS, o padrão (GET) poria os valores na URL, e agora o Worker responde 415 sem registrar nada.
- **Formulário, rede (Playwright contra o `vite preview`):** `route.abort()` no `POST /api/contact` registrado antes de abrir a página, mais uma chave falsa do Resend na cópia local de `dist/`. Resultado: 17 requisições (13 ao próprio host, 4 ao `challenges.cloudflare.com`); os valores aparecem **só** no corpo do POST ao próprio host (abortado); nenhum valor em URL, cabeçalho ou requisição externa; cookies e `localStorage` vazios. Um `fetch('https://example.com')` feito da página é bloqueado pela CSP (`connect-src 'self'`), e o console não tem outras violações.
- **Produção (`rosso-site.rosso-software.workers.dev`):** `/`, `/privacidade`, uma 404 real e a API com CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy e `X-Robots-Tag: noindex, nofollow`. API: sem `Origin` → 403; origem estranha ou parecida (`rossosoftware.com.evil.example`) → 403; `GET`/`OPTIONS` → 405 com `Allow: POST`; nenhum `Access-Control-*`.
- **Assets publicados:** HTML, JS (inclusive o chunk do form) e CSS baixados e verificados com `check-secrets.ts --dir` (opção nova). Sem chave do Resend (padrão nem valor exato). Um único `0x4…`: o retorno da função que lê a site key pública, tolerado pelo valor exato depois de conferido no código (titular confere os últimos caracteres no painel).
- **`npm audit`:** 0 vulnerabilidades nas dependências de produção; 17 em ferramentas de dev (minimatch na cadeia do ESLint, undici no vite-plugin), esperando o Dependabot (quarentena).

**`X-Robots-Tag` nas previews (Sprint 5b, 2026-11-01).** Nas URLs de preview (`<branch>-rosso-site.rosso-software.workers.dev`), a plataforma responde `X-Robots-Tag: noindex`, substituindo o `noindex, nofollow` do `_headers` e do Worker. No `workers.dev` de produção, o nosso valor continua. Sem ação: o que importa (ficar fora do índice) vale nos dois.

**Cache dos assets (Sprint 5b, 2026-11-01).** `scripts/security-headers.ts` grava `/assets/*` com `Cache-Control: public, max-age=31536000, immutable`: todo arquivo dali tem hash de conteúdo no nome (conferido: 49 de 49), então uma versão nova é sempre uma URL nova. O script confere os nomes a cada build: arquivo sem hash em `/assets` (ex.: uma pasta `public/assets/` copiada como está) recebe `! Cache-Control` (remove o cabeçalho herdado, sintaxe do `_headers`) e um aviso no log. HTML e arquivos do `public/` continuam com o padrão da plataforma (`max-age=0, must-revalidate`).

## ADR-020 — Automação fora do escopo (por enquanto)
**Data:** 2026-10-31 · **Status:** Aceita

**Contexto.** O site oferecia três frentes: landing pages, sistemas web e automações (WhatsApp, integrações, n8n). O titular decidiu focar em sites e sistemas por enquanto.

**Decisão.** O serviço de automação sai do site. O que foi removido:
- o serviço "Automações" (`src/data/services.ts`, a seção fica com 2) e o plano "Automação" (`src/data/pricing.ts`, ficam 3 planos em uma linha de 3 colunas no desktop, com o destaque no meio);
- a opção "Automação" do campo "Tipo de projeto": o enum do Zod (`src/lib/contact/schema.ts`) ficou `landing | sistema | outro`, compartilhado pelo form, pelo Worker e pelo e-mail. Um envio com `automacao` recebe 422, como qualquer valor desconhecido (teste no `tests/contact-schema.test.ts`);
- as menções no eyebrow do hero, no `<title>` e na `meta description`, na intro de Serviços e na frase do footer (textos novos aprovados pelo titular).

O que **fica**: "Integração de pagamento" (item do Sistema Sob Medida) e "envio automatizado" (anti-spam), que não são o serviço. O histórico dos sprints anteriores e os ADRs antigos (ex.: o eyebrow no ADR-018) não são reescritos.

**Consequências.** O serviço pode voltar no futuro: basta um item em `services.ts`, um plano em `pricing.ts` (a grade de preços se ajusta a outra quantidade, mas 3 colunas foram desenhadas para 3 planos) e o tipo no enum + rótulo em `src/data/contact.ts`.

## ADR-021 — Páginas de case (`/cases/<slug>`)
**Data:** 2026-10-31 · **Status:** Proposta (futuro, não aceita ainda)

**Contexto.** Hoje o card do portfólio leva direto ao site do projeto (quando ele tem endereço público) e não conta a história do trabalho. Os conceitos só têm a etiqueta.

**Proposta.** Ao clicar num card, o visitante abre uma página de detalhes (`/cases/<slug>`): contexto e problema, solução, telas, tecnologias usadas (as tags de stack voltam a aparecer aqui), resultados quando houver e, por último, o botão "Ver projeto" para o site real. Projetos conceituais identificados como conceituais na própria página.

**Motivação.** Vender melhor (mostra processo e resultado, não só a tela), SEO (uma página indexável por projeto, com título e descrição próprios) e contexto para os conceitos (o que foi demonstrado e por quê).

**Dependências.**
- Conteúdo de cada case, escrito pelo titular.
- Artes finais dos projetos (2000×1250, README).
- Autorização dos clientes reais para publicar detalhes.

**Impacto técnico esperado.**
- Rotas pré-renderizadas no build (o `scripts/prerender.ts` ganha uma página por projeto, a partir de `src/data/projects.ts`).
- `sitemap.xml` com as novas URLs e Open Graph por página.
- CSP sem mudança (mesmos recursos do site).

**Já preparado (Sprint 5a).** `Project.href` (opcional) é o destino do clique do card; sem ele, o card usa `url`. Quando os cases existirem, cada projeto recebe `href: '/cases/<slug>'` e continua com `url` (endereço do projeto real, para o botão "Ver projeto" da página). O visual do card não muda. As tags de stack continuam em `projects.ts`, só não aparecem no card.


## ADR-022 — SEO técnico gerado no pré-render
**Data:** 2026-11-01 · **Status:** Aceita

**Contexto.** As meta tags estavam fixas nos HTMLs, com a URL canônica repetida em cada arquivo, sem Open Graph, JSON-LD, sitemap nem robots. O titular pediu a URL canônica num único lugar.

**Decisão.**
- **Uma fonte:** `site.url` (`src/data/site.ts`) é a única URL; `src/data/seo.ts` tem título, descrição e tipo de cada página, a imagem de compartilhamento, o logo e o `sameAs`. `src/lib/seo.ts` monta tudo (funções puras, testadas em `tests/seo.test.ts`).
- **No pré-render** (`scripts/prerender.ts`): o `<title>` dos HTMLs (que fica só como fallback do dev) é trocado por título, `description`, canonical, Open Graph (`og:type`, `og:site_name`, `og:locale` `pt_BR`, `og:url`, `og:title`, `og:description`, `og:image` com largura/altura/alt) e Twitter Card (`summary_large_image`; título, descrição e imagem vêm das `og:*`). O mesmo script gera `sitemap.xml` (`/` e `/privacidade`, sem `lastmod` inventado) e `robots.txt`, e **falha** se houver cópias deles em `public/`.
- **JSON-LD só na home:** `@graph` com `Organization` (`name`, `url`, `logo` 512×512, `email`, `areaServed` Brasil, `sameAs` omitido enquanto vazio) e `WebSite` (nome do site nos resultados). Sem endereço, telefone, avaliações ou notas. O `<` é escapado (`\u003c`) para nenhum valor fechar o `<script>`.
  - **Por que `Organization` e não `ProfessionalService`:** este é um subtipo de `LocalBusiness`, e o Google exige `address` nos dados de negócio local; sem endereço público (titular pessoa física, sem CNPJ), a marcação ficaria incompleta ou inventada.
- **CSP sem hash para o JSON-LD (decisão do titular):** `<script type="application/ld+json">` é um bloco de dados, não é executado, e o `script-src` não se aplica a ele. O `security-headers.ts` já o ignorava; `e2e/csp.spec.ts` prova que a página com o JSON-LD não gera violação.
- **robots.txt × `X-Robots-Tag` × canonical:**
  - o `robots.txt` é igual em todos os hosts e **permite** o rastreamento (controla rastreamento, não indexação);
  - o `X-Robots-Tag: noindex, nofollow` (ADR-019) controla a indexação e só existe em `*.rosso-software.workers.dev`. Bloquear o rastreamento lá esconderia o `noindex`, e a URL poderia ser indexada "nua", só por links;
  - o canonical aponta sempre para `rossosoftware.com`; no `workers.dev`, o `noindex` vence e o canonical só indica a versão oficial;
  - antes do lançamento nada é indexado; depois, só o domínio oficial. Não há conflito.
- **404:** estática, com `<meta name="robots" content="noindex">` e status 404 real (`not_found_handling`), conferida no e2e.

**Alternativas.**
- **Meta fixas nos HTMLs** (como antes): repetem a URL em vários arquivos e o OG em dobro.
- **Plugin `transformIndexHtml` no `vite.config.ts`:** o config não resolve o alias `@/` dos dados; o pré-render já é o ponto que monta cada página.
- **Hash do JSON-LD na CSP:** inofensivo, mas autoriza algo que nunca executa (preterido pelo titular).

**Consequências.** Mudar o domínio, um título ou a imagem de compartilhamento é editar `src/data/`. Página nova (ex.: cases, ADR-021) = um item em `pages` do `src/prerender.tsx`, que já entra no sitemap. A nota de SEO do Lighthouse só é medida no domínio oficial (no `workers.dev` o `noindex` reprova o `is-crawlable`, como esperado).

## ADR-023 — Testes e2e de acessibilidade e CSP (Playwright + axe)
**Data:** 2026-11-01 · **Status:** Aceita

**Contexto.** As auditorias de acessibilidade e CSP das sprints 4 e 5a eram scripts no scratchpad, fora do repositório. O titular pediu um teste automatizado.

**Decisão.** `@playwright/test` + `@axe-core/playwright` como devDependencies, com a suíte em `e2e/` e `playwright.config.ts`:
- **Servidor:** o próprio `vite preview` (workerd), que serve o `dist/` com o `_headers` real. Cada teste de CSP confere primeiro que a CSP está na resposta, para "sem violações" nunca passar por falta de política.
- **Projetos:** `desktop` (1440×900) e `mobile` (390×844, toque, 3×).
- **Nenhum e-mail:** um fixture aborta `POST /api/contact` em toda página antes de carregar.
- **O que cobre:** axe com WCAG 2.0/2.1/2.2 A e AA em `/`, `/privacidade` e na 404, com movimento reduzido e com movimento (depois da intro e da rolagem completa, com o form e o Turnstile carregados); teclado (skip link, anel de foco, accordion, form com `aria-invalid`/`aria-describedby`/`role=status`, menu mobile com foco preso e Esc, link de card no pin); `prefers-reduced-motion` (sem gate, intro e pin); alvos de toque ≥ 44px no mobile (exceto links dentro de texto, exceção da WCAG 2.5.8); um h1, headings sem salto e landmarks; head de SEO, sitemap, robots e 404; sem scroll horizontal a 320 e 720px (zoom de 200%); CSP sem violações.
- **Local, não no CI:** `npm run test:e2e` depois de `npm run build`. Não entra no `build` nem no Workers Builds (que não tem navegador e não deve publicar mais devagar por causa disso). Roda no fim de cada sprint e antes de abrir PR que mexa em UI, CSP, cabeçalhos ou SEO.

**Alternativas.** **pa11y** (puppeteer à parte, sem testes de teclado); **Lighthouse CI** (só a nota, não testa interação); **GitHub Actions** com Playwright (CI de verdade, mas mais um pipeline e minutos para manter; pode vir depois).

**Consequências.** O primeiro uso precisa de `npx playwright install chromium`. Achados da primeira rodada (corrigidos na 5b): link do logo com 24px de altura, botões dos planos com 40–42px e skip link focado com 36px.

## ADR-024 — Domínio: Custom Domain + Redirect Rule do `www`
**Data:** 2026-11-01 · **Status:** Aplicado em 2026-11-12 (trava atualizada pelo ADR-025: política revisada pelo titular, PR `lancamento/pre-dominio` mergeado e conferido)

**Decisão.** Passo a passo em `docs/launch-domain.md`.
- **Apex como Custom Domain** no `wrangler.jsonc` (`routes: [{ pattern: "rossosoftware.com", custom_domain: true }]`): versionado e revisado em PR; o deploy cria o registro DNS e o certificado. **O merge desse PR na `main` é o lançamento** (o Workers Builds publica na hora); ele só é aberto no dia.
- **`workers_dev: true` e `preview_urls: true` explícitos no mesmo PR:** pela documentação do Wrangler, com `routes` o `workers_dev` passa a `false` por padrão, e o `preview_urls` o acompanha. Sem isso, o endereço de testes e as previews por branch sairiam do ar.
- **`www` → 301 para o apex** por **Redirect Rule** + `AAAA www 100::` proxied: roda na borda antes do Worker, não gasta requisições do limite diário, não tem código e independe do deploy.
- **Código:** nenhuma mudança. `ALLOWED_ORIGINS` já tem o apex e `isIndexableHost` já libera só `rossosoftware.com`.

**Alternativas.** Custom Domain pelo painel (fora do controle de versão); redirect do `www` no Worker (segundo Custom Domain, tráfego pelo Worker e código só para isso); Bulk Redirects (feito para listas grandes de URLs).

**Consequências.** Rollback = reverter o PR e desativar a regra. Os registros de e-mail (Email Routing e Resend) não são tocados em nenhum passo.

**Trava do lançamento (2026-11-03, ADR-025).** A pré-condição deixa de ser "revisão profissional da política" e passa a ser **"política revisada pelo titular com base na LGPD (ADR-025)"**, entregue no PR `lancamento/pre-dominio` e conferida no `workers.dev` antes do PR do domínio (`lancamento/dominio`). A revisão por advogado vira pendência futura (ADR-025, item e).

**Aplicação (2026-11-12).** Registro completo em `docs/sprints/lancamento.md`.
- **PR `lancamento/dominio` mergeado:** custom domain e certificado ativos. O `workers.dev` e as previews continuam no ar, com `noindex`.
- **`www`:** o template "Redirect from WWW to root" agora usa **Wildcard pattern**:
  - Request URL `https://www.rossosoftware.com/*`;
  - Target URL `https://rossosoftware.com/${1}`;
  - 301, com "Preserve query string" marcado.
  
  É o mesmo efeito da expressão dinâmica prevista acima. Um erro de digitação no Target URL (sem `.com`) foi pego pelo `curl -sI` e corrigido. Por isso o runbook passou a exigir a conferência do `location` exato.
- **Turnstile:** `rossosoftware.com` adicionado ao widget, e a site key publicada (final `Qhc8`) foi **confirmada** no painel.
- **DNS:** entraram só o registro Worker do domínio raiz, o `AAAA www` e o `TXT` do Search Console. Email Routing, Resend (`CNAME send`/`rsend`, `TXT resend._domainkey`, `_dmarc`) e o `TXT` de verificação do GitHub ficaram inalterados.
- **Resultados:** securityheaders.com **A+**; PageSpeed mobile 94 / 100 / 92 / 100.

## ADR-025 — Política de privacidade revisada (LGPD)
**Data:** 2026-11-03 · **Status:** Aceita

**Contexto.** O texto da `/privacidade` foi proposto no Sprint 4, com trechos marcados "a revisar", e a trava do lançamento era uma revisão profissional (ADR-024). O titular fez a revisão jurídica com apoio de IA, com base na LGPD (Lei nº 13.709/2018) e nas Resoluções CD/ANPD nº 2/2022 e nº 19/2024, e entregou o texto final.

**Verificações técnicas antes da edição (2026-11-03).** O titular pediu para conferir os fatos do texto contra o site real, e duas afirmações não batiam:
- **Armazenamento (Playwright no `workers.dev` de produção, site key real, `POST /api/contact` abortado):**
  - nenhum cookie em nenhum domínio, nem por `Set-Cookie`;
  - o site guarda só `sessionStorage["rosso:intro-seen"]`;
  - o iframe do Turnstile grava `cf.turnstile.u` no `localStorage` da origem `challenges.cloudflare.com`, e só quando o widget carrega (sem chegar perto do formulário, nada é gravado). A Cloudflare não documenta esse item; o addendum do Turnstile diz que os sinais são estritamente necessários para detectar bots. **No texto:** uma frase sobre esse item técnico, na área do próprio Cloudflare.
- **Logs:**
  - o `logEvent` (`worker/log.ts`) não registra IP nem dados do visitante: o IP só é usado como chave do rate limit e enviado ao siteverify;
  - mas o `observability.enabled` ligava os **invocation logs** da plataforma, que gravam os cabeçalhos e o objeto `cf` de cada requisição a `/api/*`: IP (`cf-connecting-ip`), user agent e localização aproximada, por 3 dias no plano Free. Fontes: o tipo `TraceItemFetchEventInfoRequest` (`headers`, `cf`) e as docs de Workers Logs e do Query Builder (`$workers.event.request.cf.country`).
  - **Decisão do titular:** desligá-los (abaixo), e não mudar o texto.

**Decisão.**
- **Texto final** em `src/data/privacy.ts` (última atualização 2026-11-10, dia do deploy do PR 1). Saíram o aviso "Texto em revisão…", as etiquetas "A revisar" e o campo `underReview` do tipo. Entrou o mapa `links` (placeholders `{chave}`, como o `{email}`); um placeholder desconhecido faz o pré-render falhar.
- **Bases legais:**
  - **art. 7º, V:** dados do formulário e do WhatsApp, procedimentos preliminares relacionados a um contrato, a pedido do titular;
  - **art. 7º, IX, e art. 10:** dados técnicos contra spam e abuso (IP, sinais do Turnstile, contador do rate limit), legítimo interesse do controlador, limitado ao estritamente necessário.
- **Agente de tratamento de pequeno porte** (Resolução CD/ANPD nº 2/2022): o controlador, pessoa física sob o nome Rosso Software, está dispensado de indicar encarregado (art. 11). O canal para titulares e para a ANPD é `contato@rossosoftware.com`.
- **Transferência internacional:** Cloudflare, Resend e Google tratam os dados fora do Brasil, principalmente nos EUA:
  - para os dados do formulário, a transferência é necessária aos procedimentos preliminares pedidos pelo titular (**art. 33, IX, combinado com o art. 7º, V**);
  - para os dados técnicos, ela segue os mecanismos do art. 33 e a **Resolução CD/ANPD nº 19/2024** (ver pendência a).
- **Operadores e exceção:** Cloudflare, Resend e Google tratam os dados para prestar os serviços, seguindo as instruções do controlador (art. 39). A exceção é o Turnstile: pelo item 4 do [Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/), a Cloudflare também usa os sinais para aprimorar os próprios serviços de segurança, como controladora. O texto diz isso e linka o addendum.
- **WhatsApp:** número, nome de perfil e mensagens têm a mesma finalidade e o mesmo prazo do formulário (12 meses após o último contato).
- **Invocation logs desligados** (`observability.logs.invocation_logs: false` no `wrangler.jsonc`, também no bloco `previews`, que não herda configuração), pelo **princípio da necessidade (art. 6º, III)**: o site não precisa do IP, do user agent nem da localização de cada requisição para funcionar nem para diagnosticar falhas. Os `logEvent` continuam. Pela documentação, logs próprios (`console.log`) não são enriquecidos com cabeçalhos, e o tracing não está habilitado (exigiria `traces.enabled`). **Conferência depois do merge:** Workers & Pages → `rosso-site` → Observability → Events; os eventos não podem trazer `request.headers` nem `request.cf`. Se trouxerem, parar e reavaliar.
- **Regência:** "responder ao seu contato" na política e na nota do formulário (`src/data/contact.ts`).
- **Trava do lançamento:** passa a ser "política revisada pelo titular com base na LGPD (este ADR)" (ADR-024, `docs/launch-domain.md`).

**Pendências do titular** (fora do repositório; não bloqueiam o lançamento):
- **(a)** Verificar se o DPA da Cloudflare inclui as cláusulas-padrão contratuais da ANPD (Resolução nº 19/2024) e, se não, qual mecanismo do art. 33 cobre os dados técnicos.
- **(b)** Avaliar trocar o Gmail pessoal por um serviço com contrato de operador (DPA).
- **(c)** Manter um registro simplificado das operações de tratamento (planilha interna, fora do repositório).
- **(d)** Rotina de exclusão das mensagens após 12 meses no Gmail e no WhatsApp.
- **(e)** Revisão por advogado quando houver CNPJ ou dados de clientes em sistemas.

**Alternativas.**
- **Esperar a revisão por advogado:** adiaria o lançamento sem prazo, para um tratamento pequeno (formulário de contato, sem dados sensíveis, sem perfis). Fica como pendência (e).
- **Manter os invocation logs e declarar o IP no texto:** preterida. Os logs não são necessários (art. 6º, III), e o `logEvent` já cobre o diagnóstico do `/api/contact`.

**Consequências.**
- Mudar o texto = editar `src/data/privacy.ts` (inclusive `updatedAt`) e registrar aqui. O `e2e/structure.spec.ts` falha se sobrar "a revisar" ou um `{placeholder}` não renderizado.
- **Recurso novo que grave algo no navegador, colete dados ou envie dados a um terceiro novo:** revisar a política antes do deploy.
- Sem invocation logs, os Events do painel deixam de listar cada requisição e ficam só as linhas do `logEvent`; as métricas agregadas do Worker (requisições, erros, CPU) continuam. Para depurar ao vivo, `wrangler tail` (mostra a requisição na hora e não grava nada).
