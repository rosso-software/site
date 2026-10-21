# Sprint 4 — Contato

## Objetivo
Colocar o canal de conversão para funcionar de ponta a ponta: formulário com Zod (cliente e servidor), Worker `POST /api/contact` enviando e-mail pelo Resend, anti-spam com Turnstile + honeypot e estados de feedback. Também: a página `/privacidade` (LGPD), a página 404 final e os primeiros testes automatizados.

## Pré-requisitos
- [ ] Sprint 3 concluído e aprovado. Ler o Registro de execução dele.
- [ ] `git switch main && git pull && git switch -c sprint-4/contato`.
- [ ] **Do titular:**
  - [ ] Número real do WhatsApp (`55` + DDD + número), para `.env` e para a variável de build do Workers Builds.
  - [ ] **Resend:** criar uma API key nova, só para o site, com permissão "Sending access" restrita ao domínio `rossosoftware.com`.
  - [ ] **Turnstile:** criar o widget no painel da Cloudflare (modo *Managed*), com hostnames `rossosoftware.com`, `www.rossosoftware.com`, `rosso-site.<conta>.workers.dev` e `localhost`. Anotar site key e secret.
  - [ ] Preencher **localmente** `.dev.vars` (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) e `.env` (`PUBLIC_*`). Os segredos não devem ser colados no chat.
- Para desenvolvimento sem chaves reais: Turnstile de teste (site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`; o secret `2x0000000000000000000000000000000AA` sempre falha, útil para testar o 403).

## Checklist

### Schema compartilhado
- [ ] `src/lib/contact/schema.ts` (Zod 4):
  - `name`: string trim, 2–80.
  - `email`: e-mail válido, até 254.
  - `whatsapp`: opcional; só dígitos depois de normalizar; 10–13 dígitos.
  - `projectType`: enum `landing | sistema | automacao | outro` (rótulos pt-BR mapeados em `data/`).
  - `message`: trim, 10–2000.
  - `website`: honeypot (string, aceita vazio). No servidor, se preenchido → descartar.
  - `turnstileToken`: string não vazia (só no payload do servidor).
- [ ] Mensagens de erro em pt-BR. Exportar os tipos `ContactInput` / `ContactPayload`.

### Worker (`worker/`)
- [ ] `index.ts`: roteamento (`POST /api/contact`, `GET /api/health`, 405 para método errado, 404 JSON para o resto); `Content-Type: application/json` obrigatório (415); limite de tamanho do corpo (ex.: 10 KB → 413).
- [ ] `turnstile.ts`: `verifyTurnstile(token, secret, ip)` → `POST https://challenges.cloudflare.com/turnstile/v0/siteverify`; usa `CF-Connecting-IP`; trata falha de rede como inválido.
- [ ] `email.ts`: `buildContactEmail(input)` → `{ subject, html, text }`. Assunto `[Site] {tipo} — {nome}`; corpo com todos os campos; **escape de HTML** em tudo que vem do usuário; data/hora em `America/Sao_Paulo`.
- [ ] `contact.ts`: fluxo honeypot → 200 silencioso; `safeParse` → 422 `{ ok: false, errors: { campo: msg } }`; Turnstile → 403; Resend (`from: "Site Rosso <" + CONTACT_FROM_EMAIL + ">"`, `to: CONTACT_TO_EMAIL`, `replyTo: email`) → 200 `{ ok: true }`; erro do Resend → `console.error` + 500 genérico.
- [ ] `npm run cf-typegen` atualizado com os secrets/vars.

### Front (`src/components/contact/`)
- [ ] `ContactForm.tsx` via `React.lazy`, carregado com `useInView` (rootMargin generosa) e `Suspense` com o `ContactFormSkeleton` (mesma altura, sem CLS).
- [ ] `FormField.tsx`: label visível, `aria-invalid`, `aria-describedby` para o erro, `autocomplete` correto (`name`, `email`, `tel`).
- [ ] Validação no cliente com o mesmo schema (no blur e no submit); foco vai ao primeiro campo inválido.
- [ ] Honeypot fora da tela (não `display: none`), `tabIndex={-1}`, `autocomplete="off"`, `aria-hidden`.
- [ ] `TurnstileWidget.tsx`: injeta o script `api.js?render=explicit` só quando monta, renderiza com a site key, tema escuro, `language: 'pt-BR'`, `reset` depois de cada envio, cleanup no unmount.
- [ ] Estados `idle | submitting | success | error`: botão desabilitado + texto "Enviando…"; sucesso com mensagem e opção de enviar outra; erro com mensagem + botão "Falar no WhatsApp"; região `aria-live="polite"`.
- [ ] Abaixo do form: `contato@rossosoftware.com` (link `mailto:`).

### Página de privacidade
- [ ] Texto LGPD **proposto para revisão**: controlador (Rosso Software, pessoa física, sem CNPJ), dados coletados (nome, e-mail, WhatsApp opcional, tipo de projeto, mensagem, IP e dados técnicos do Turnstile), finalidade (responder o contato), base legal (consentimento/legítimo interesse, a revisar), operadores (Resend para o envio de e-mail, Cloudflare para hospedagem/anti-spam), não compartilhamento para outros fins, retenção, direitos do titular e como pedir a exclusão (`contato@rossosoftware.com`), data de atualização.
- [ ] `src/privacy/PrivacyPage.tsx` com Header/Footer, tipografia de leitura e meta tags próprias em `privacidade.html`.
- [ ] Link "Política de Privacidade" ao lado do botão de envio do form.

### 404
- [ ] `public/404.html` final: visual da marca (estático, sem React), link para a home e status 404 real (via `not_found_handling`).

### Testes (Vitest)
- [ ] `vitest.config.ts` + script `npm test`.
- [ ] `tests/contact-schema.test.ts`: casos válidos/inválidos de cada campo e normalização do WhatsApp.
- [ ] `tests/contact-email.test.ts`: escape de HTML, assunto, campos opcionais.
- [ ] `tests/whatsapp.test.ts` e `tests/format.test.ts`: URL/mensagem e formatação BRL.
- [ ] (Opcional) teste do handler do Worker com `Request` simulado e `fetch` mockado.

### Fechamento
- [ ] `npm run build` + `npm run lint` + `npm test` sem erros.
- [ ] Registro de execução, verificação de segredos (atenção especial: `.dev.vars` e `.env` fora do commit), lista de commits.
- [ ] **Produção (titular):** `npx wrangler secret put RESEND_API_KEY` e `npx wrangler secret put TURNSTILE_SECRET_KEY`; adicionar `PUBLIC_WHATSAPP_NUMBER` e `PUBLIC_TURNSTILE_SITE_KEY` às variáveis de build do Workers Builds.

## Arquivos
**Criar:** `src/lib/contact/schema.ts`, `worker/{contact,turnstile,email}.ts`, `src/components/contact/{ContactForm,TurnstileWidget,FormField}.tsx`, `src/hooks/useInView.ts`, `vitest.config.ts`, `tests/*.test.ts`.
**Atualizar:** `worker/index.ts`, `worker-configuration.d.ts`, `wrangler.jsonc` (se necessário), `src/components/contact/Contact.tsx`, `src/privacy/PrivacyPage.tsx`, `privacidade.html`, `public/404.html`, `package.json`, `.env.example` (só comentários, se necessário), `CLAUDE.md` (comando de teste), este arquivo.

## Critérios de aceite
- [ ] Em dev (`npm run dev`), um envio válido chega em `contato@rossosoftware.com` com `Reply-To` = e-mail do visitante e todos os campos legíveis.
- [ ] `curl` com payload inválido → 422 com erros por campo; honeypot preenchido → 200 sem e-mail; token Turnstile inválido → 403; método GET em `/api/contact` → 405.
- [ ] Erros do servidor não vazam detalhes ao cliente.
- [ ] O form é totalmente operável por teclado, os erros são anunciados por leitor de tela e o foco vai ao primeiro erro.
- [ ] O JS do formulário não está no bundle inicial (conferir os chunks do build).
- [ ] `/privacidade` acessível, com o texto proposto, e o link no footer e no form.
- [ ] Rota inexistente → 404 com a página da marca.
- [ ] `npm test` verde; build e lint sem erros.
- [ ] Nenhum segredo commitado.

## Commits previstos
```bash
git switch -c sprint-4/contato

git add src/lib/contact/
git commit -m "feat: adiciona schema de validação do contato"

git add worker/ worker-configuration.d.ts wrangler.jsonc
git commit -m "feat: adiciona endpoint de contato com resend e turnstile"

git add src/components/contact/ src/hooks/useInView.ts
git commit -m "feat: adiciona formulário de contato"

git add src/privacy/ privacidade.html
git commit -m "feat: adiciona política de privacidade"

git add public/404.html
git commit -m "feat: adiciona página 404"

git add vitest.config.ts tests/ package.json package-lock.json
git commit -m "test: adiciona testes do contato e utilitários"

git add docs/sprints/sprint-4.md docs/decisions.md CLAUDE.md
git commit -m "docs: registra execução do sprint 4"

git push -u origin sprint-4/contato
# depois: abrir o PR sprint-4/contato → main
```

## Registro de execução
> Preenchido ao fim do sprint.

- **Data:**
- **Feito:**
- **Texto da privacidade para revisão:**
- **Testes manuais (curl) e resultados:**
- **Secrets/variáveis configurados em produção (sem valores):**
- **Desvios do plano:**
- **Pendências para o próximo sprint:**
- **Build / lint / testes:**
- **URL de preview:**
