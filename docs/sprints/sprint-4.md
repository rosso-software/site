# Sprint 4 — Contato

## Objetivo
Colocar o canal de conversão para funcionar de ponta a ponta: formulário com Zod (cliente e servidor), Worker `POST /api/contact` enviando e-mail pelo Resend, anti-spam com Turnstile + honeypot + rate limit, checagem de `Origin` e estados de feedback. Também: cabeçalhos de segurança (CSP e afins) em todas as respostas, verificação de segredos no build, a página `/privacidade` (LGPD), a página 404 final e os primeiros testes automatizados.

## Pré-requisitos
- [x] Sprint 3 concluído e aprovado. Registro de execução lido.
- [x] `git switch main && git pull && git switch -c sprint-4/contato` (rodado pelo titular).
- [ ] **Do titular** (nenhum valor secreto é colado no chat):
  - [x] **Subdomínio `workers.dev` da conta:** `rosso-software` (Worker em `https://rosso-site.rosso-software.workers.dev`).
  - [ ] **Deploy inicial (pendente desde o Sprint 1):** o painel mostra "No projects found", então o Worker e as URLs de preview ainda não existem. Conectar o repositório ao Workers Builds pelo passo a passo da seção "Deploy inicial" (abaixo), a partir da `main` atual (Sprints 1–3), **antes** de cadastrar os secrets do Worker.
  - [x] **Resend:** criar uma API key nova, só para o site, com permissão "Sending access" restrita ao domínio `rossosoftware.com`.
  - [x] **Turnstile:** criar o widget no painel da Cloudflare (modo *Managed*) com estes hostnames:
    - `rossosoftware.com`;
    - `www.rossosoftware.com` (redundante, já que o apex cobre os subdomínios, mas deixa a intenção explícita);
    - `rosso-software.workers.dev`, que cobre `rosso-site.rosso-software.workers.dev` e as URLs de preview (`<preview>-rosso-site.rosso-software.workers.dev`).

    A documentação atual confirma: "adding a hostname automatically authorizes all of its subdomains", e curingas (`*`) não são aceitos. **`localhost` fica fora** do widget de produção, como a Cloudflare recomenda: no dev usamos as chaves de teste.
  - [x] **Local:** preencher `.dev.vars` (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) e `.env` (`PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_WHATSAPP_NUMBER`).
  - [ ] **Produção e previews** (depois do deploy inicial, antes do merge deste sprint):
    - [ ] **Secrets de produção:** `npx wrangler secret put RESEND_API_KEY` e `npx wrangler secret put TURNSTILE_SECRET_KEY`, digitados no terminal pelo próprio titular.
    - [ ] **Secrets das previews:** `npx wrangler preview base-config secret put RESEND_API_KEY` e `npx wrangler preview base-config secret put TURNSTILE_SECRET_KEY`. As Worker Previews **não herdam** as configurações de produção, e o base config só vale para previews criadas depois.
    - [ ] **Variáveis de build** (Settings → Build → Variables and secrets): `PUBLIC_TURNSTILE_SITE_KEY` e `PUBLIC_WHATSAPP_NUMBER`. Valem para os builds de produção e de preview (é a mesma configuração de build). Os valores `PUBLIC_*` entram no JS no build (ADR-014); variáveis só de runtime não chegam ao front.
  - [ ] **Contas:** 2FA ativo em Gmail, Resend, Cloudflare e GitHub (fora do escopo do código, ver ADR-019).
- **Dev sem chaves reais:** Turnstile de teste (site `1x00000000000000000000AA`; secret `1x0000000000000000000000000000000AA` sempre passa; `2x0000000000000000000000000000000AA` sempre falha, útil para testar o 403). Com a chave real do Resend e o secret de teste do Turnstile, o envio real funciona em `localhost` sem cadastrar `localhost` no widget.

## Deploy inicial (Workers Builds, pendente desde o Sprint 1)
Conferido na documentação atual da Cloudflare (2026-10-27). O nome do Worker no `wrangler.jsonc` é **`rosso-site`** e precisa ser idêntico ao nome do projeto no painel, senão o build falha.

1. **Workers & Pages → Create application → GitHub** (autorizar o app da Cloudflare na organização `rosso-software`, se pedir) → escolher `rosso-software/site`.
2. **Configurar o projeto:**
   - **Project name:** `rosso-site`
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy` (padrão)
   - **Root directory:** vazio (raiz do repositório)
   - **Build variables** (se a tela de criação oferecer, em *Advanced settings*; senão, no passo 4): `PUBLIC_WHATSAPP_NUMBER`.
   - **Node:** o build image lê o `.nvmrc` da raiz ("Add the specified file name to the root directory and set the desired version number as the file's content", com exemplo só do major) e já vem com o Node 24.22.1 instalado. O `.nvmrc` do repositório tem `24`, então o CI usa Node 24, a mesma major do ambiente local (24.20). **Não definir `NODE_VERSION` no painel:** a doc não diz qual dos dois vence quando os dois existem, e o `.nvmrc` versionado é a fonte única. Para conferir, o log do build mostra a versão do Node logo no início.
   - **npm:** o `package.json` fixa `"packageManager": "npm@11.19.0"`, a única forma de trocar o npm 10.9.2 padrão do build image (a doc pede versão exata, sem faixa).
3. **Save and Deploy.** Conferir `https://rosso-site.rosso-software.workers.dev` no ar (Sprints 1–3, form ainda como esqueleto).
4. **Settings → Build:**
   - **Git branch** (produção): `main`;
   - **Branch control → Enable Preview Builds**: marcado. Cada push numa branch que não é a `main` gera um build de preview;
   - **Preview command:** `npx wrangler preview` (padrão das Worker Previews). A URL fica em `<preview>-rosso-site.rosso-software.workers.dev` e aparece em **Previews** e no check do PR;
   - **Variables and secrets** (de build, só existem durante o build): `PUBLIC_WHATSAPP_NUMBER` e, neste sprint, `PUBLIC_TURNSTILE_SITE_KEY`.
5. **Secrets de runtime** (o Worker já existe a partir do passo 3): os comandos `wrangler secret put` e `wrangler preview base-config secret put` dos pré-requisitos. Alternativa pelo painel: **Settings → Variables & Secrets** (produção).
6. **Depois do merge deste sprint:** conferir os cabeçalhos em securityheaders.com. O domínio próprio (`rossosoftware.com` + redirect do `www`) continua no Sprint 5.

**Observação:**
- Os secrets declarados em `secrets.required` precisam existir **antes** do primeiro deploy com o código deste sprint.

## Decisões deste sprint (resumo)
- **Rate limit (aprovado):** binding nativo `ratelimits` do Workers, chave `contact:<CF-Connecting-IP>`, **2 requisições a cada 60 s** por IP. O binding só aceita período de 10 ou 60 s; a justificativa fica no ADR-008. Excedeu → 429 com `Retry-After: 60`. O ADR-008 registra como evolução futura um **contador global diário com Durable Object** (teto rígido de envios por dia, protegendo a cota do Resend).
- **Origin:** allowlist em `ALLOWED_ORIGINS` (`wrangler.jsonc`). Aceita origem exata ou curinga de subdomínio (`https://*.rosso-software.workers.dev`, para o Worker e as URLs de preview). `http://localhost:<porta>` / `127.0.0.1` só valem quando o próprio Worker responde em localhost (dev/preview), então não precisam de configuração e nunca valem em produção. Origem ausente ou fora da lista → 403. Sem cabeçalhos CORS.
- **Ordem do handler:** método → `Origin` → rate limit → `Content-Type` (415) → tamanho (413) → parse do JSON (400) → honeypot (200 silencioso) → Zod (422) → Turnstile (403) → Resend (200/500). O rate limit vem antes de qualquer leitura do corpo. A checagem de origem vem antes dele, para que requisições cross-site não gastem a cota do IP.
- **Sem auto-resposta ao visitante** (ADR-008): o form não pode virar disparador de e-mails para terceiros e a cota do Resend é compartilhada com o Gmail do titular.
- **Logs sem dados pessoais:** só rota, status, motivo (`honeypot`, `origin_denied`, `rate_limited`, `invalid_body`, `validation_failed`, `turnstile_failed`, `resend_error`, `unhandled`) + código do erro e timestamp. Exceções inesperadas logam só o `name`, porque a mensagem de um `SyntaxError` do JSON pode trazer trechos do corpo.
- **Cabeçalhos de segurança:**
  - **Assets:** um passo pós-build gera `dist/client/_headers` com CSP + HSTS + nosniff + Referrer-Policy + Permissions-Policy, com os hashes dos scripts/estilos inline calculados do HTML final. Um hash escrito à mão no `public/_headers` quebraria em silêncio a cada mudança no script do `<head>`.
  - **API:** a doc confirma que o `_headers` não se aplica a respostas geradas pelo Worker, então a API recebe os mesmos cabeçalhos no `json()` (com `default-src 'none'`).
- **Verificação de segredos (aprovado):** `npm run check:secrets` também roda no fim do `npm run build`, para o Workers Builds falhar antes de publicar se algum segredo vazar para o `dist/`.
- **`X-Robots-Tag: noindex, nofollow` fora de `rossosoftware.com`** (pedido do titular): `rosso-site.rosso-software.workers.dev` e as URLs de preview nunca aparecem no Google. Assets via regra de host no `_headers` (`https://:host.rosso-software.workers.dev/*`); API no Worker (todo host diferente de `rossosoftware.com`). Em `rossosoftware.com`, o site continua indexável.
- **Ambiente deste sprint:** o deploy é só em `rosso-site.rosso-software.workers.dev` (testes). O domínio `rossosoftware.com` continua no Sprint 5.
- **Worker Previews:** não herdam vars, secrets nem bindings de produção. O `wrangler.jsonc` ganha um bloco `previews` com os mesmos `vars`, `secrets.required` e `ratelimits` (com `namespace_id` próprio, para não dividir o contador com a produção).

## Checklist

### Dependências
- [x] `zod` 4.6.x e `resend` 6.35.x (dependências), `vitest` 5.0.x (dev). Conferir com `npm view` na instalação; atualizar a tabela do `CLAUDE.md` e o ADR-002.

### Schema compartilhado
- [x] `src/lib/contact/schema.ts` (Zod 4, arquivo puro, só importa `zod`; o Worker importa por caminho relativo):
  - `name`: string trim, 2–80.
  - `email`: e-mail válido, até 254.
  - `whatsapp`: opcional; só dígitos depois de normalizar; 10–13 dígitos.
  - `projectType`: enum `landing | sistema | automacao | outro` (rótulos pt-BR em `src/data/contact.ts`, `PROJECT_TYPE_LABELS`).
  - `message`: trim, 10–2000.
  - `website`: honeypot (string, aceita vazio). No servidor, se preenchido → descartar.
  - `turnstileToken`: string não vazia (só no payload do servidor, `contactPayloadSchema`).
- [x] Mensagens de erro em pt-BR. Exportar `ContactInput` / `ContactPayload` e `fieldErrors(error)` (`z.flattenError` → `{ campo: msg }`), usado pelo cliente e pelo Worker.
- [x] `tsconfig.worker.json` com acesso a `src/lib/contact/schema.ts` e `src/data/contact.ts` (feito com `paths` `@/*`; ver Desvios).

### Worker (`worker/`)
- [x] `index.ts`:
  - roteamento: `POST /api/contact`, `GET /api/health`, 405 (com `Allow`) para método errado, 404 JSON para o resto;
  - `try/catch` com 500 genérico.
- [x] `http.ts`: `json(body, status, init?)` com `Cache-Control: no-store` + cabeçalhos de segurança da API (`Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, HSTS, nosniff, Referrer-Policy, Permissions-Policy).
- [x] `log.ts`: `logEvent({ route, status, reason, code? })` → uma linha JSON com `ts`. **Nunca** recebe dados do visitante (o tipo só aceita esses campos).
- [x] `origin.ts`: `isAllowedOrigin(origin, allowlist, requestUrl)`, com match exato, curinga `https://*.dominio` (um ou mais rótulos) e localhost só com o Worker em localhost.
- [x] `turnstile.ts`: `verifyTurnstile(token, secret, ip)` → `POST https://challenges.cloudflare.com/turnstile/v0/siteverify`; usa `CF-Connecting-IP`; falha de rede ou resposta inválida = inválido; devolve os `error-codes` para o log.
- [x] `email.ts`: `buildContactEmail(input, now?)` → `{ subject, html, text }`:
  - assunto `[Site] {tipo} — {nome}`, com **`\r`, `\n` e caracteres de controle removidos** de nome e tipo (sem injeção de cabeçalho, sem assunto quebrado);
  - corpo com todos os campos, com **escape de HTML** em tudo que vem do usuário (quebras de linha da mensagem preservadas);
  - data/hora em `America/Sao_Paulo`; WhatsApp ausente → "não informado".
- [x] `contact.ts`: `handleContact(request, env)` no fluxo da seção "Decisões":
  - origem → 403;
  - rate limit → 429 (`Retry-After`);
  - 415;
  - 413 (`Content-Length` > 10 KB ou corpo lido > 10 KB);
  - JSON inválido → 400;
  - honeypot → 200 sem envio;
  - `safeParse` → 422 `{ ok: false, errors }`;
  - Turnstile → 403;
  - Resend (`from: "Site Rosso <" + CONTACT_FROM_EMAIL + ">"`, `to: CONTACT_TO_EMAIL`, `replyTo: email`) → 200 `{ ok: true }`;
  - erro do Resend → log `resend_error` + `name`/`statusCode` → 500 genérico.

  O `env` é tipado por um `ContactEnv` mínimo e estrutural (o `Env` gerado o satisfaz), o que deixa o handler testável no Node.
- [x] `wrangler.jsonc`:
  - `ratelimits`: `CONTACT_RATE_LIMITER`, `namespace_id` `"1001"`, `simple: { limit: 2, period: 60 }`;
  - `vars.ALLOWED_ORIGINS`: `https://rossosoftware.com,https://www.rossosoftware.com,https://*.rosso-software.workers.dev`;
  - `secrets.required`: `["RESEND_API_KEY", "TURNSTILE_SECRET_KEY"]`, para os tipos não dependerem do `.dev.vars` e o dev avisar se faltar;
  - `previews`: `vars` (iguais), `secrets.required` (iguais) e `ratelimits` (`namespace_id` `"1002"`). Conferir que o `wrangler.json` gerado em `dist/rosso_site/` mantém o bloco.
- [x] `npm run cf-typegen` atualizado.

### Front (`src/components/contact/`)
- [x] `hooks/useInView.ts`: IntersectionObserver no `useEffect` (SSR-safe), `rootMargin` generosa, `once`.
- [x] `Contact.tsx`:
  - `ContactForm` via `React.lazy`, montado quando `useInView` dispara, dentro de `Suspense` com o `ContactFormSkeleton` (o pré-render e a hidratação ficam com o esqueleto);
  - `mailto:contato@rossosoftware.com` sai do card do WhatsApp e vai para baixo do form, fora do chunk lazy.
- [x] `ContactFormSkeleton.tsx`: mesma altura do form real (campos, espaço do Turnstile, botão + link de privacidade) → sem CLS. Resolve a pendência do Sprint 2 (espaço vazio no card do WhatsApp).
- [x] `FormField.tsx`: label visível, `aria-invalid`, `aria-describedby` para o erro, `autoComplete` correto (`name`, `email`, `tel`); variantes input/select/textarea com os tokens.
- [x] Validação no cliente com o mesmo schema (no blur e no submit); foco vai ao primeiro campo inválido; erros 422 do servidor mapeados nos campos.
- [x] Honeypot fora da tela (não `display: none`), `tabIndex={-1}`, `autoComplete="off"`, `aria-hidden`.
- [x] `TurnstileWidget.tsx`:
  - injeta o script `api.js?render=explicit` só quando monta (uma vez, promise compartilhada);
  - renderiza com a site key, `theme: 'dark'`, `language: 'pt-br'`, altura reservada;
  - `reset` depois de cada envio e cleanup (`remove`) no unmount.
- [x] `lib/env.ts`: `turnstileSiteKey`. Sem a chave, o form mostra um aviso com WhatsApp/e-mail em vez de quebrar.
- [x] **Aviso de build** (plugin no `vite.config.ts`): sem `PUBLIC_TURNSTILE_SITE_KEY` no `vite build`, imprime um bloco destacado no log (no Workers Builds, `WORKERS_CI=1`: "formulário de contato DESATIVADO neste deploy"). O build continua.
- [x] Estados `idle | submitting | success | error`:
  - botão desabilitado + texto "Enviando…";
  - sucesso com mensagem e opção de enviar outra;
  - erro com mensagem + botão "Falar no WhatsApp", com texto próprio para **429** ("muitas tentativas, tente em 1 minuto ou chame no WhatsApp") e para 403;
  - região `aria-live="polite"`.
- [x] Textos do form (labels, placeholders, mensagens) em `src/data/contact.ts`.
- [x] Link "Política de Privacidade" ao lado do botão de envio.

### Cabeçalhos de segurança
- [x] `scripts/security-headers.ts` (pós-build, depois do pré-render): lê `dist/client/*.html`, calcula `sha256` de cada `<script>` inline executável e de cada `<style>` inline, e escreve `dist/client/_headers` com regra `/*`:
  - `Content-Security-Policy`:
    - `default-src 'self'`;
    - `script-src 'self' https://challenges.cloudflare.com 'sha256-…'` (sem `'unsafe-inline'`);
    - `style-src 'self' 'sha256-…'` (o `<style>` da 404);
    - `style-src-attr 'unsafe-inline'` (**exceção justificada:** o HTML pré-renderizado tem atributos `style` do React, como as posições da grade do hero, e o `api.js` do Turnstile ajusta `style` no container. Estilo inline não executa código; scripts continuam sem `unsafe-inline`);
    - `frame-src https://challenges.cloudflare.com`;
    - `connect-src 'self'`;
    - `img-src 'self' data:`;
    - `object-src 'none'`;
    - `frame-ancestors 'none'`;
    - `base-uri 'self'`;
    - `form-action 'self'`.
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (sem `preload`).
  - `X-Robots-Tag: noindex, nofollow` só nos hosts `*.rosso-software.workers.dev` (regra de host no `_headers`) e em toda resposta da API cujo host não seja `rossosoftware.com` (`worker/index.ts`).
  - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
  - Os valores base ficam num módulo só (`worker/securityHeaders.ts`), usado pelo script e pelo `json()` do Worker.
- [x] Dev (`npm run dev`) sem CSP: o Vite injeta scripts inline de HMR. A CSP é testada no `npm run preview`.
- [x] Conferir no preview se o `_headers` vale para a resposta da 404 (`not_found_handling`). Se não valer, registrar e documentar.

### Verificação de segredos
- [x] `scripts/check-secrets.ts` + `npm run check:secrets`: procura em `dist/` os padrões do `CLAUDE.md` (`\bre_[A-Za-z0-9_]{16,}`, `0x4[A-Za-z0-9_-]{20,}`, `RESEND_API_KEY=.`, `SECRET_KEY=.`) e falha com código ≠ 0, sem imprimir o valor encontrado (só o arquivo e o padrão).
  - **Valores exatos:** quando `RESEND_API_KEY` / `TURNSTILE_SECRET_KEY` estiverem disponíveis localmente (`.dev.vars` ou ambiente), procura também os valores exatos deles em `dist/`.
  - **Única exceção a um padrão:** uma ocorrência de `0x4…` é ignorada só se for **igual ao valor exato** de `PUBLIC_TURNSTILE_SITE_KEY`, lido do ambiente do build (`process.env`, com o `.env` local carregado pelo `loadEnv` do Vite). Nunca pelo formato: o secret do Turnstile tem o mesmo prefixo. Sem `PUBLIC_TURNSTILE_SITE_KEY` definida, nenhuma ocorrência de `0x4…` é ignorada.
  - **Arquivo excluído:** `dist/rosso_site/.dev.vars`, que o `@cloudflare/vite-plugin` gera para o `vite preview`. Ele nunca é publicado (o `wrangler deploy` não envia esse arquivo, e no CI ele nem existe) e o `dist/` está no `.gitignore`.
- [x] Encadeado no fim do `npm run build`.

### Página de privacidade
- [x] Texto em `src/data/privacy.ts` (seções tipadas), **proposto para revisão**:
  - **controlador:** Renzo Soares Silva (Rosso Software), pessoa física, sem CNPJ, contato `contato@rossosoftware.com`;
  - **dados coletados:** nome, e-mail, WhatsApp opcional, tipo de projeto, mensagem, IP e dados técnicos do Turnstile;
  - **finalidade:** responder o contato;
  - **base legal:** art. 7º, V da LGPD (procedimentos preliminares relacionados a contrato, a pedido do titular), **a revisar**;
  - **operadores:** Cloudflare (hospedagem, anti-spam e roteamento de e-mail) e Resend (envio), que mantém logs dos e-mails enviados por período limitado; a mensagem chega à caixa de e-mail do controlador (Google/Gmail, via Cloudflare Email Routing), **a revisar**;
  - sem compartilhamento para outros fins e sem uso para marketing;
  - **retenção:** até 12 meses após o último contato, **a revisar**;
  - direitos do titular (art. 18) e como pedir acesso/exclusão (`contato@rossosoftware.com`);
  - data de atualização.
- [x] `src/privacy/PrivacyPage.tsx` com Header/Footer e tipografia de leitura; meta tags próprias em `privacidade.html` (`title`, `description`, `canonical`; OG/Twitter das duas páginas no Sprint 5, ver Desvios).
- [x] Link "Política de Privacidade" no footer (já existe) e no form.

### 404
- [x] `public/404.html` final: visual da marca (estático, sem React e sem assets do build), com símbolo vazado inline, link para a home e status 404 real (via `not_found_handling`, conferir com `curl -I`).

### Testes (Vitest)
- [x] `vitest.config.ts` próprio (sem o plugin da Cloudflare, alias `@`, `environment: 'node'`) + `npm test` (`vitest run`). `tsconfig.test.json` nas references, ESLint com globals de Node em `tests/`.
- [x] `tests/contact-schema.test.ts`: casos válidos/inválidos de cada campo e normalização do WhatsApp.
- [x] `tests/contact-email.test.ts`: escape de HTML, assunto (inclusive a remoção de `\r`/`\n`/caracteres de controle), campos opcionais.
- [x] `tests/origin.test.ts`: origem exata, curinga, localhost só em localhost, ausente/negada.
- [x] `tests/contact-handler.test.ts` (**obrigatório**), com `Request` simulado, `fetch` mockado (siteverify), Resend mockado (`vi.mock('resend')`) e um `Env` mínimo de teste:
  - 415;
  - 413;
  - 429;
  - 403 por Turnstile e 403 por `Origin`;
  - 422 com erros por campo;
  - honeypot → 200 sem envio;
  - 200 com envio (from/to/replyTo/assunto conferidos);
  - erro do Resend → 500 genérico;
  - em todos os casos, os logs sem dados do visitante (o spy do `console` não contém nome/e-mail/mensagem).
- [x] `tests/whatsapp.test.ts` e `tests/format.test.ts`: URL/mensagem e formatação BRL.

### Dependências e manutenção
- [x] `.github/dependabot.yml`: `npm`, semanal, minor/patch agrupados, limite de PRs abertos.
- [x] `npm audit` no fechamento, com o resultado no Registro.

### Documentação
- [x] `README.md` (versão inicial; o final é do Sprint 5): o que é, como rodar, variáveis de ambiente e deploy, deixando explícito:
  - `PUBLIC_TURNSTILE_SITE_KEY` (e `PUBLIC_WHATSAPP_NUMBER`) nas **variáveis de build** do Workers Builds, em produção e preview;
  - `RESEND_API_KEY` / `TURNSTILE_SECRET_KEY` via `wrangler secret put`.

  Mais a seção "Licença" (ADR-006).
- [x] `docs/decisions.md`:
  - ADR-008 (implementação, rate limit, sem auto-resposta, Durable Object como evolução futura);
  - ADR-002 (versões e APIs);
  - **ADR-019, segurança do formulário e do site** (modelo de ameaças).
- [x] `CLAUDE.md`:
  - tabela de stack;
  - comandos (`npm test`, `npm run check:secrets`, build encadeado);
  - estrutura (`tests/`, `.github/`);
  - seção "Segurança" (logs sem PII, cabeçalhos/CSP, `check:secrets` no ritual, `dist/rosso_site/.dev.vars` nunca publicado);
  - ritual de fim de sprint (`check:secrets` + `npm audit`).
- [x] `.env.example`: comentários sobre as chaves de teste do Turnstile e sobre as variáveis de build.

### Fechamento
- [x] `npm run build` + `npm run lint` + `npm test` + `npm run check:secrets` sem erros; `npm audit` registrado.
- [ ] Registro de execução, verificação de segredos (atenção especial: `.dev.vars` e `.env` fora do commit), lista de commits.
- [ ] **Titular, depois do deploy:** conferir os cabeçalhos em securityheaders.com (produção e preview) e o `X-Robots-Tag` com `curl -I https://rosso-site.rosso-software.workers.dev/`.
- [ ] **Titular:** deploy inicial feito (seção "Deploy inicial") e secrets de produção e de preview cadastrados antes do merge.

## Arquivos
**Criar:**
- `src/lib/contact/schema.ts`
- `worker/{contact,turnstile,email,origin,http,log,securityHeaders}.ts`
- `src/components/contact/{ContactForm,TurnstileWidget,FormField}.tsx`
- `src/hooks/useInView.ts`, `src/data/privacy.ts`
- `scripts/{security-headers,check-secrets}.ts`
- `vitest.config.ts`, `tsconfig.test.json`, `tests/*.test.ts`
- `.github/dependabot.yml`, `README.md`

**Atualizar:**
- Worker e config: `worker/index.ts`, `worker-configuration.d.ts`, `wrangler.jsonc`, `tsconfig.json`, `tsconfig.worker.json`, `eslint.config.js`, `vite.config.ts`, `package.json`
- Contato: `src/components/contact/{Contact,ContactFormSkeleton}.tsx`, `src/data/contact.ts`, `src/lib/env.ts`
- Páginas: `src/privacy/PrivacyPage.tsx`, `privacidade.html`, `public/404.html`
- Docs: `.env.example`, `CLAUDE.md`, `docs/decisions.md`, este arquivo

## Critérios de aceite
- [x] Em dev (`npm run dev`), um envio válido chega em `contato@rossosoftware.com` com `Reply-To` = e-mail do visitante e todos os campos legíveis.
- [x] `curl` (com `Origin` permitido):
  - payload inválido → 422 com erros por campo;
  - honeypot preenchido → 200 sem e-mail;
  - token Turnstile inválido → 403;
  - `GET /api/contact` → 405;
  - `text/plain` → 415;
  - corpo > 10 KB → 413.
- [x] Sem `Origin` ou com origem não permitida → 403; nenhuma resposta tem `Access-Control-Allow-Origin`.
- [x] `X-Robots-Tag: noindex, nofollow` em páginas, 404 e API servidas por `*.rosso-software.workers.dev` (local: `Host` simulado; depois do deploy: `curl -I` na URL real e numa preview); ausente em `rossosoftware.com`.
- [x] Rate limit: a 3ª requisição do mesmo IP em 60 s → 429 com `Retry-After`; no form, mensagem pt-BR + WhatsApp.
- [x] Erros do servidor não vazam detalhes ao cliente; os logs não contêm nome, e-mail, WhatsApp nem mensagem.
- [x] O assunto do e-mail nunca contém `\r`, `\n` ou caracteres de controle.
- [x] O form é totalmente operável por teclado, os erros são anunciados por leitor de tela e o foco vai ao primeiro erro.
- [x] O JS do formulário (Zod, Turnstile) não está no bundle inicial (conferir os chunks do build e a rede).
- [x] No `npm run preview`:
  - `/`, `/privacidade`, a 404 e `/api/*` respondem com CSP, HSTS, nosniff, Referrer-Policy e Permissions-Policy;
  - o Playwright não registra nenhuma violação de CSP no console, com o Turnstile, a intro e as animações funcionando.
- [x] `npm run check:secrets` passa no build e falha com um segredo plantado de propósito (teste manual).
- [x] `/privacidade` acessível, com o texto proposto, e o link no footer e no form.
- [x] Rota inexistente → 404 com a página da marca.
- [x] `npm test` verde (inclusive o handler); build e lint sem erros; `npm audit` registrado.
- [ ] Nenhum segredo commitado.

## Commits previstos
Feitos durante o sprint (pelo titular), na ordem:

```bash
git commit -m "chore: adiciona dependências do contato e dos testes"
git commit -m "chore: atualiza wrangler e vite-plugin"
git commit -m "feat: adiciona schema de validação do contato"
git commit -m "feat: adiciona endpoint de contato com resend e turnstile"
git commit -m "fix: corrige link direto para seção com o lenis"
git commit -m "feat: adiciona formulário de contato"
git commit -m "feat: adiciona cabeçalhos de segurança e verificação de segredos"
git commit -m "test: adiciona testes do contato e utilitários"
```

Fechamento:

```bash
git add scripts/security-headers.ts
git commit -m "fix: ignora comentários html no cálculo dos hashes da csp"

git add src/privacy/ src/data/privacy.ts src/lib/format.ts tests/format.test.ts
git commit -m "feat: adiciona política de privacidade"

git add public/404.html
git commit -m "feat: adiciona página 404"

git add .github/dependabot.yml
git commit -m "chore: configura dependabot"

git add README.md .env.example CLAUDE.md docs/brief.md docs/decisions.md docs/sprints/sprint-4.md
git commit -m "docs: registra execução do sprint 4"

git push -u origin sprint-4/contato
# depois: abrir o PR sprint-4/contato → main (contexto longo na descrição)
```

## Registro de execução
> Preenchido ao fim do sprint.

- **Data:** 2026-10-27 a 2026-10-28
- **Feito:**
  - **Dependências:** zod, resend, vitest, `packageManager` npm 11.19; atualização isolada do wrangler (4.154) e do vite-plugin (1.65).
  - **Schema compartilhado** (`src/lib/contact/schema.ts`): Zod 4 `jitless`, mensagens pt-BR, `ContactApiResponse`.
  - **Worker `POST /api/contact`:** Origin, rate limit (binding nativo, 2/60 s), 415/413/400, honeypot, Zod (422), Turnstile (403), Resend (200/500), cabeçalhos de segurança, `noindex` fora de `rossosoftware.com`, logs sem dados pessoais; bloco `previews` no `wrangler.jsonc`.
  - **Formulário:** carregado sob demanda, esqueleto sem CLS, Turnstile explícito, validação no blur/envio, foco no primeiro erro, `aria-live`, estados e WhatsApp no erro, `noscript`; card do WhatsApp `sticky` no desktop; e-mail abaixo do form.
  - **Cabeçalhos:** CSP com hashes gerada no build (`_headers`), HSTS, nosniff, Referrer-Policy, Permissions-Policy e `X-Robots-Tag` por host. **`check:secrets`** no fim do build.
  - **Páginas:** `/privacidade` com o texto LGPD proposto (`src/data/privacy.ts`) e a 404 final da marca.
  - **Testes:** Vitest (6 arquivos, 94 testes), inclusive o handler.
  - **Manutenção e docs:** Dependabot, README inicial, `.env.example`, ADR-002/008 atualizados e ADR-019 (modelo de ameaças), `CLAUDE.md`, `brief.md`.
  - **Correção fora do escopo:** links diretos para seções (`/#contato`) com o Lenis (commit `fix:`).
- **Texto da privacidade para revisão:** (nota: o texto será revisado por um profissional antes do lançamento)
  - Fonte: `src/data/privacy.ts`, publicado em `/privacidade` com aviso de revisão no topo e selo "a revisar" nas seções pendentes.
  - **Seções:** controlador (Renzo Soares Silva, Rosso Software, pessoa física, `contato@rossosoftware.com`); dados coletados (campos do form, IP e dados do Turnstile, rate limit; sem cookies de publicidade/análise; logs sem dados pessoais; WhatsApp fora do site); finalidade; **base legal** (art. 7º, V; e art. 7º, IX para os dados anti-spam), **a revisar**; **compartilhamento/operadores** (Cloudflare, Resend com logs por período limitado, Google/Gmail; transferência internacional, art. 33), **a revisar**; **retenção** de 12 meses após o último contato, **a revisar**; direitos (art. 18) e ANPD; como pedir (resposta em até 15 dias); segurança; alterações.
  - **Para o revisor:** confirmar a base legal dos dados anti-spam (legítimo interesse, acrescentada à proposta do titular), a menção ao Gmail como local de guarda e o prazo de 15 dias.
- **Testes manuais (curl) e resultados:**
  - **Worker, contra o `vite dev`** (secrets de teste só no ambiente do processo; Turnstile `2x…`, que sempre falha):
    - `GET` → 405 com `Allow: POST`;
    - sem `Origin` → 403; `Origin: https://evil.example` → 403;
    - `text/plain` → 415;
    - corpo de 12 KB → 413;
    - `{oops` → 400;
    - honeypot preenchido → 200 `{ok:true}` (log `honeypot`);
    - payload inválido → 422 com erro em pt-BR por campo;
    - token recusado → 403 (log `turnstile_failed`, código `invalid-input-response`);
    - 3ª requisição do mesmo IP em 60 s → 429 com `Retry-After: 60`;
    - `/api/x` → 404 JSON.
    - Cabeçalhos da API: CSP `default-src 'none'; frame-ancestors 'none'`, HSTS, nosniff. Logs só com rota/status/motivo/código.
  - **`vite preview`** (Turnstile `1x…`, que sempre passa, + chave falsa do Resend): 500 genérico, log `resend_error` com código `validation_error:401`. Nada é enviado. Sem `Access-Control-*` depois de desligar o CORS do Vite.
  - **Formulário (Playwright/Chromium, contra o `vite preview` com site key e secret de teste):**
    - **Carregamento:** sem requisição do chunk `ContactForm` nem do Turnstile no load inicial; os dois carregam ao chegar perto da seção. Bundle: `ContactForm` 25,9 KB gzip (Zod + Turnstile); nada de Zod/Turnstile no `mount`/`main`.
    - **Sem CLS:** esqueleto e form com a mesma altura (827px a 1440, 887px a 390) e nenhum `layout-shift` na troca. (A primeira medição deu 6px de diferença: o `<textarea>` inline ganhava o espaço da linha de base; virou `block`.)
    - **Teclado:** Tab percorre nome → e-mail → WhatsApp → tipo → mensagem → Turnstile → botão; o honeypot fica fora (`tabindex=-1`, `aria-hidden`).
    - **Envio vazio:** foco no nome, "Revise os campos destacados." na região `aria-live`, cada campo com `aria-invalid` e `aria-describedby` apontando para a mensagem.
    - **Blur:** e-mail inválido acusa erro ao sair; corrigido, o erro some.
    - **Worker real (500)**, **429** e **422** (mockados): mensagem certa + botão "Falar no WhatsApp"; no 422, foco no campo do erro. **200** (mockado): foco no título "Mensagem enviada!"; "Enviar outra mensagem" volta ao form vazio com foco no nome. Payload enviado com os dados normalizados (WhatsApp só dígitos).
    - **Sem JS:** sem form, aviso do `<noscript>` visível, link de e-mail presente. **Reduced motion:** form carregado, nada escondido.
    - **Link direto:** `/#precos`, `/#contato` e `/#faq` param com a seção a 72px do topo (logo abaixo do header), no desktop e no mobile.
    - **Console:** sem erros nem avisos (só os registros do navegador dos status 500/429/422 provocados).
  - **Envio real (2026-10-29, com o ok do titular):** um único envio pelo form no `npm run dev` (Turnstile de teste + chave real do Resend), com dados identificados ("Teste Sprint 4", `teste-sprint4@example.com`, WhatsApp `(11) 90000-0000`, landing page, mensagem de duas linhas). Resultado: 1 `POST /api/contact`, 200, tela "Mensagem enviada!" e log `{"route":"/api/contact","status":200,"reason":"sent",…}`, sem dados pessoais. **Titular:** confirmar no Gmail a chegada, o `Reply-To` (`teste-sprint4@example.com`), o assunto `[Site] Landing page — Teste Sprint 4` e os campos legíveis.
- **Cabeçalhos e CSP (preview):**
  - **`_headers` gerado:** 2 hashes de script (o script inline do `<head>` de cada página), 1 hash de estilo (o `<style>` da 404), regra `/*` com CSP + HSTS + nosniff + Referrer-Policy + Permissions-Policy e regra de host do `workers.dev` com `X-Robots-Tag`.
  - **`curl -I` no `vite preview`:** `/`, `/privacidade`, a 404 (`/nao-existe`, status 404 real) e `/assets/` (404) com todos os cabeçalhos; `/api/*` com CSP `default-src 'none'`, HSTS, nosniff etc.
  - **Por host** (hosts liberados só no teste com `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS`): `rosso-site.rosso-software.workers.dev` e `sprint-4-contato-rosso-site.rosso-software.workers.dev` → `X-Robots-Tag: noindex, nofollow` em página, 404 e API; `rossosoftware.com` → sem `X-Robots-Tag`. **Confirmado: o `_headers` vale também para a resposta da 404 (`not_found_handling`).**
  - **Playwright (1440 e 390), primeira visita com intro + rolagem com a roda (Lenis, reveals, pin, timeline) + Turnstile + envio + `/privacidade` + 404:** nenhuma violação de CSP (depois do `jitless` do Zod); intro e animações funcionando, nada escondido na tela.
- **Verificação de segredos (`check:secrets`):**
  - `dist` limpo → passa (2 valores exatos conferidos; o `dist/rosso_site/.dev.vars` com os valores reais foi ignorado, como previsto).
  - Testes negativos (arquivo plantado e removido): padrão `re_…` → falha; `0x4…` diferente da site key → falha; `0x4…` igual à site key → tolerado (mas outro `0x4…` no mesmo build → falha); **valor exato da chave real do Resend** (copiado por script, sem exibir) → falha; a mesma chave invertida → passa (a busca é pelo valor exato); `SECRET_KEY=…` → falha. A saída nunca mostra o valor.
  - Com a site key falsa forçada no ambiente, o check acusou a site key real que estava no bundle: a tolerância é mesmo só pelo valor exato.
- **Secrets/variáveis configurados em produção (sem valores):** nenhum ainda. O Worker não existe (deploy inicial pendente). Local: `.env` com `PUBLIC_TURNSTILE_SITE_KEY` de teste e `PUBLIC_WHATSAPP_NUMBER`; `.dev.vars` com `RESEND_API_KEY` real e `TURNSTILE_SECRET_KEY` de teste (conferido só pelo prefixo). Widget real do Turnstile criado (hostnames `rossosoftware.com` e `rosso-software.workers.dev`).
- **`npm audit` (antes/depois da atualização do wrangler e do vite-plugin, e no fechamento):**
  - **Antes** (wrangler 4.151.3, vite-plugin 1.64.0): 4 vulnerabilidades (3 moderadas, 1 alta). Todas vêm do `undici` 7.29.1 (7.0.0–7.30.0, alta: DoS, bypass de SRI, validação de TLS…), puxado pelo `miniflare` do wrangler e do plugin.
  - **Depois** (wrangler 4.154.0, vite-plugin 1.65.0): continuam as 4. O wrangler de topo já usa miniflare 5.20261023.1 com undici 7.30.1 (corrigido), mas o vite-plugin 1.65.0, que é o `latest`, fixa internamente `wrangler` 4.152.0 e `miniflare` 5.20261019.2-beta, ainda com o undici 7.29.1. O audit só sugere `--force` com downgrade para o plugin 1.12 (inaceitável).
  - **Impacto:** só nas ferramentas de dev/build (runtime local do `vite dev`/`preview`), nada no Worker publicado nem no bundle do site. Ficar de olho no próximo vite-plugin (o Dependabot vai abrir o PR).
  - **`compatibility_date`:** continua `2026-10-12`. O plugin agora roda o workerd `1.20261019.1` (antes `1.20261012.1`), e a regra do ADR-002 (a data não passa o workerd do plugin) continua satisfeita. A data não foi adiantada, para este commit não mudar o comportamento do runtime.
  - **`wrangler types` 4.154:** sem `.dev.vars`, passou a inferir variáveis do `.env` e colocou `PUBLIC_WHATSAPP_NUMBER` (só o nome e o tipo `string`) no `Env` do Worker. O `worker-configuration.d.ts` foi mantido como estava neste commit (os tipos do runtime não mudaram) e é regenerado no commit do Worker, em que o `secrets.required` substitui essa inferência.
  - **Verificação:** `npm run build` OK (mesmos tamanhos: `mount` 147,3 KB gzip, `main` 15,1 KB gzip), `npm run lint` OK, `npm test` ainda é o placeholder. No `vite preview` e no `vite dev`: `/api/health` 200, `/` 200, rota inexistente 404.
  - **Fechamento (2026-10-28):** 4 vulnerabilidades conhecidas (3 moderadas, 1 alta), todas em **ferramentas de dev**: `undici` 7.29.1 via `@cloudflare/vite-plugin` 1.65 → `wrangler` 4.152 / `miniflare`. **Sem impacto no Worker publicado nem no bundle do site** (o undici é usado só pelo runtime local do `vite dev`/`preview`).
  - **Correção disponível** no `@cloudflare/vite-plugin` 1.66.0 (publicado em 2026-10-28 17:21 UTC, com miniflare `5.20261023.1-beta` e `undici` 7.30.1). **Decisão do titular:** aguardar o PR do Dependabot, que serve de período de quarentena para a versão recém-publicada (regra nova no `CLAUDE.md`).
- **Desvios do plano:**
  - **OG/Twitter do `privacidade.html` no Sprint 5:** o `index.html` ainda não tem OG (SEO do Sprint 5). As duas páginas recebem juntas; hoje a privacidade tem `title`, `description` e `canonical` próprios.
  - **Hash da CSP na 404:** o primeiro teste deu violação de `style-src-elem` porque o comentário do `<head>` da 404 mencionava a tag `<style>` e a regex do script começava a capturar ali. O script passou a remover comentários HTML antes de calcular os hashes (commit `fix:`).
  - **404 com segundo botão** ("Falar com a Rosso" → `/#contato`), que funciona com a correção dos links diretos.
  - **Chaves locais trocadas no meio do sprint:** o `.env`/`.dev.vars` tinham primeiro as chaves reais do Turnstile. Um `vite preview` usou a chave real do Resend (o build copia o `.dev.vars` para `dist/`), mas o envio parou no Turnstile (403, `turnstile_failed`): **nenhum e-mail saiu**. Depois disso, todo teste automatizado do form usa resposta simulada.
  - **`formatLongDate`** em `lib/format.ts` (data por extenso da política, em UTC para servidor e navegador concordarem), com teste.
  - **`previews.secrets` recusado:** o JSON schema do wrangler 4.154 lista a chave, mas a validação avisa "Unexpected fields found in previews field: \"secrets\"". O bloco `previews` ficou só com `vars` e `ratelimits`; os secrets das previews vêm do `wrangler preview base-config secret put`.
  - **CORS do Vite desligado** (`server.cors` / `preview.cors: false` no `vite.config.ts`): o padrão do Vite repetia `Access-Control-Allow-Origin` para origens localhost em todas as respostas, inclusive `/api/*`. O Worker nunca envia CORS; agora o dev e o preview se comportam como a produção.
  - **`worker/http.ts`, `worker/log.ts`, `worker/securityHeaders.ts`** saíram de `index.ts`/`contact.ts` (helper `json` com cabeçalhos, log sem PII e cabeçalhos compartilhados com o script do `_headers`).
  - **Imports do Worker com `@/`:** o `tsconfig.worker.json` ganhou `paths` em vez de `include` dos arquivos de `src/`. Os arquivos importados são checados no projeto do Worker (sem DOM). O alias do `vite.config.ts` já vale para o environment do Worker.
  - **E-mail:** o WhatsApp vem com link `wa.me` (10–11 dígitos recebem o `55`) para responder com um clique.
  - **Formulário:**
    - **Card do WhatsApp `sticky` no desktop:** com o e-mail fora dele, o card ficaria com espaço vazio ao lado do form (pendência do Sprint 2); fixo, o canal principal fica à vista enquanto o form é preenchido.
    - **`FormLoadBoundary`** (error boundary): se o chunk do form não carregar (offline, deploy trocou o hash), só o espaço do form cai para o esqueleto com aviso, em vez de desmontar a página.
    - **Esqueleto com os textos reais em tinta transparente** (rótulos, botão, nota de privacidade): larguras e quebras iguais às do form, troca sem deslocamento. `<noscript>` com o aviso para quem está sem JS.
    - **`required`** nos campos obrigatórios (leitor de tela anuncia "obrigatório"; `noValidate` mantém os balões nativos desligados; o select vazio usa `:invalid` para ficar com cara de placeholder).
    - **Validação no blur só em campo preenchido ou que já mostra erro** (passar com Tab por um campo vazio não acusa erro); no `change`, o erro some assim que o campo fica válido; no envio, valida tudo.
    - **Aviso de build** num plugin do `vite.config.ts` limitado ao environment `client` (`buildStart`): com `configResolved`, saía uma vez por environment.
    - **Sem fallback de `IntersectionObserver`** no `useInView` (todos os navegadores suportados têm; o lint não aceita `setState` síncrono no efeito).
  - **Correção fora do escopo (bug do Sprint 3):** abrir `/#contato` (ou qualquer `/#secao`) com JS e movimento deixava a página no topo. O primeiro `ScrollTrigger.refresh()` rola para 0 para medir e restaura a posição gravada antes de o navegador aplicar o fragmento, o que cancela o salto nativo. O `SmoothScrollProvider` agora refaz o salto (`lenis.scrollTo(alvo, { immediate, force })`) depois de cada refresh de carregamento, até o visitante rolar por conta própria. Commit `fix:` separado.
  - **Zod `jitless`** (`z.config({ jitless: true })` no schema): o teste de CSP acusou `script-src eval` no chunk do form. O Zod 4 testa `new Function` ao iniciar (o erro é capturado, mas o navegador registra a violação). Com `jitless`, o teste nem roda (conferido no código do Zod). A CSP continua sem `'unsafe-eval'`.
  - **`check:secrets` no `npm run build`** (depois do `security-headers.ts`). O script lê a site key com o `loadEnv` do Vite (mesma fonte do build: `.env` + `process.env`).
  - **`_headers` gerado, nunca versionado:** o script falha se já existir um `dist/client/_headers` (um `public/_headers` seria sobrescrito sem aviso).
  - **`wrangler types`/`vite dev`** também aceitam os secrets declarados vindos do `.env` ou do `process.env` (o aviso "Missing required secrets" aparece se faltarem). O padrão do projeto continua `.dev.vars`.
- **Pendências para o próximo sprint:**
  - **Titular:** deploy inicial no Workers Builds; secrets de produção e de previews; variáveis de build; 2FA nas contas; securityheaders.com e `curl -I` (cabeçalhos e `X-Robots-Tag`) depois do deploy.
  - **Revisão profissional da política de privacidade** antes do lançamento; tirar os selos "a revisar" depois.
  - **Sprint 5:** OG/Twitter das duas páginas, domínio `rossosoftware.com`, Lighthouse com o form, testes no Android e no Safari.
  - **vite-plugin 1.66** (resolve o `npm audit`): entra pelo PR do Dependabot, depois da quarentena.
  - **Evolução futura:** contador global diário com Durable Object (ADR-008).
- **Testes (Vitest 5):** 6 arquivos, 94 testes (92 + 2 do `formatLongDate`): `contact-schema` (cada campo, normalização do WhatsApp, mensagens pt-BR), `contact-email` (escape de HTML, assunto sem `\r`/`\n`/controle, campos opcionais, horário de São Paulo), `origin` (exata, curinga, lookalikes, localhost só em localhost), `contact-handler` (200 com envio, cabeçalhos, 403 por origem e por Turnstile, 429 sem ler o corpo, 415, 413 por cabeçalho e por corpo, 400, honeypot, 422, 500 do Resend e exceção; logs sem dados pessoais em todos os casos), `whatsapp`, `format`. Resend mockado (`vi.mock`), `fetch` mockado (siteverify) e `Env` mínimo de teste (`ContactEnv`).
- **Build / lint / testes / check:secrets:**
  - `npm run build`: OK. Worker `index.js` 342,1 KB (82,1 KB gzip; Zod + SDK do Resend); client: `mount` 147,8 KB gzip, `main` 17,2 KB gzip (antes 15,1: esqueleto, `useInView` e textos do form), `ContactForm` 25,9 KB gzip (chunk sob demanda), `privacidade` 3,0 KB gzip; `prerender: index.html`, `prerender: privacidade.html`; `security-headers: _headers (2 script hash(es), 1 style hash(es))`; `check:secrets: nenhum segredo em dist/`.
  - `npm run lint`: ESLint sem erros/avisos, `tsc -b` OK, Prettier OK.
  - `npm test`: 6 arquivos, 94 testes, todos passando.
- **URL de preview:** ainda não existe (deploy inicial pendente).
