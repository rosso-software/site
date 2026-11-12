# Lançamento — `rossosoftware.com`

> ✅ **Concluído em 2026-11-12.** O site está no ar em `https://rossosoftware.com`, com todas as conferências pós-lançamento aprovadas (seção "Lançamento (2026-11-12)").

## Objetivo
Pôr o site no ar no domínio, em dois PRs, nesta ordem:
1. **`lancamento/pre-dominio`:** política de privacidade revisada, favicons finais e trava do lançamento atualizada. Vai para a `main` e é conferido no `workers.dev` **antes** do domínio.
2. **`lancamento/dominio`:** só o Custom Domain no `wrangler.jsonc` (`docs/launch-domain.md`, passo 2). Só é aberto no dia, e **o merge dele é o lançamento**.

## Pré-requisitos
- [x] Sprint 5b mergeada (`main` = `origin/main` em `4ef28f5`, árvore idêntica à `sprint-5/lancamento`). Branches abertas no remoto: só Dependabot (`package.json`/lock), sem conflito.
- [x] Texto da política revisado pelo titular (LGPD, Resoluções CD/ANPD nº 2/2022 e nº 19/2024).
- [x] Favicons finais em `public/` (titular).

## Checklist (PR 1, `lancamento/pre-dominio`)

### Política de privacidade (ADR-025)
- [x] Verificações técnicas antes de editar (cookies/storage e logs). Duas divergências foram reportadas e decididas pelo titular.
- [x] Aviso "Texto em revisão…" e etiquetas "A revisar" removidos; texto final em `src/data/privacy.ts` (decidido em 2026-11-03; última atualização 2026-11-10).
- [x] Frase do `cf.turnstile.u`; Cloudflare como controladora no Turnstile, com link para o addendum.
- [x] Invocation logs desligados (`wrangler.jsonc`, produção e previews).
- [x] "responder ao seu contato" em `src/data/contact.ts` e `docs/brief.md` (o `sprint-4.md` fica como histórico).
- [x] `/privacidade` revisada em 1440 e 390 px; e2e (axe, estrutura, alvos, CSP) verde.
- [x] ADR-025; trava atualizada no ADR-024, no `launch-domain.md` e no `CLAUDE.md`.

### Favicons e ícones (ADR-012)
- [x] Dimensões, formato e opacidade conferidos; PNG convertidos para RGB (pixels idênticos).
- [x] `favicon.svg` removido (arquivo, `<link>` nas três páginas, manifest).
- [x] Manifest com `icon-512.png` em `any` + `maskable`; `apple-touch-icon` com `sizes="180x180"`.
- [x] Guarda no build para ícones declarados; e2e confere que respondem como PNG.
- [x] Checklist do lançamento: OG ✔, logo do JSON-LD ✔, favicons ✔.

## Registro de execução (PR 1)
- **Data:** 2026-11-03
- **Verificações técnicas (antes de editar):**
  - **Armazenamento** (Playwright no `workers.dev` de produção, site key real, `POST /api/contact` abortado):
    - nenhum cookie em nenhum domínio (CDP `Network.getAllCookies`, `context.cookies()` e cabeçalhos `Set-Cookie`);
    - `sessionStorage`: só `rosso:intro-seen = "1"`;
    - `localStorage` do site: vazio;
    - iframe `challenges.cloudflare.com`: `localStorage["cf.turnstile.u"]`, só depois que o widget carrega (abrindo `/` e `/privacidade` sem rolar até o formulário, nada é gravado);
    - IndexedDB: vazio nas duas origens;
    - a finalidade do `cf.turnstile.u` não é documentada pela Cloudflare (a página de cookies cita só `cf_clearance`, `__cf_bm` e `cf_chl_*`, nenhum presente).
  - **Logs:**
    - o `logEvent` não registra IP nem dados do visitante;
    - os invocation logs da plataforma (`observability.enabled`) gravavam `request.headers` e `request.cf`;
    - não deu para ver um evento real (wrangler sem login): a conferência é no painel, depois do merge.
- **Decisões do titular (2026-11-03):**
  1. Frase do `cf.turnstile.u` no parágrafo de cookies.
  2. Opção A: invocation logs desligados, justificados pelo art. 6º, III; conferência no painel depois do merge.
  3. Frase da Cloudflare como controladora no Turnstile, com o link; abertura da seção de compartilhamento ajustada ("com a exceção indicada abaixo").
  4. `favicon.svg` removido; 404 sem apple-touch-icon nem manifest; `any` + `maskable` em entradas separadas; PNG para RGB.
  5. Regência corrigida fora do histórico (`sprint-4.md` intacto).
- **Ícones:**

  | Arquivo | Tamanho | Antes → depois | Bytes |
  |---|---|---|---|
  | `favicon-32.png` | 32×32 | RGBA opaco → RGB | 763 → 652 |
  | `apple-touch-icon.png` | 180×180 | RGBA opaco → RGB | 2937 → 2590 |
  | `icon-512.png` | 512×512 | RGBA opaco → RGB | 8173 → 6835 |
  | `logo-light.png` | 512×512 | RGBA opaco → RGB | 8346 → 7336 |
  | `og-image.png` | 1200×630 | RGBA opaco → RGB | 27877 → 25630 |

  - Área segura maskable do `icon-512.png`: o símbolo vai até 35,9% da largura a partir do centro (limite de 40%).
  - **Guarda do build testada** com arquivos trocados em `dist/client`: PNG com alfa → "must be opaque"; tamanho errado → "must be a 180×180 PNG"; SVG no manifest → "icon must be a PNG with sizes". Com os arquivos corretos, a execução passa da guarda.
  - **Chrome (`Page.getAppManifest`):** manifest sem erros, duas entradas do `icon-512.png` (`any`, `maskable`). Requisições: `favicon-32.png` e `apple-touch-icon.png` 200 `image/png` em `/` e `/privacidade`; `favicon-32.png` na 404; manifest 200 `application/manifest+json`.
- **`/privacidade`** (1440×900 e 390×844):
  - sem scroll horizontal;
  - h1 e 11 h2, sem salto;
  - três listas legíveis (16px, entrelinha 26px);
  - coluna de leitura com 580px no desktop e 350px no mobile;
  - glifos `nº`, `º` e `—` renderizados pelo Inter recortado.
  - Screenshots no scratchpad (não versionadas).
- **Desvios do plano:**
  - Guarda de ícones no build e dois testes e2e novos (`privacy: final text, links rendered`, `icons and manifest are served`): não pedidos, mas são o "falhe se algum estiver errado" permanente.
  - Bloco `observability` repetido em `previews` (que não herda configuração).
  - Rótulo da data trocado para "Última atualização:", como no texto do titular.
- **Build / lint / testes / audit (2026-11-03):**
  - `npm run build`: OK; mount 147,7 KB gz, main 18,3, ContactForm 25,9 (iguais à 5b); `check:secrets` sem segredos; `wrangler.json` gerado com `invocation_logs: false` nos dois blocos.
  - `npm run lint`: ESLint, `tsc -b` e Prettier sem erros.
  - `npm test`: 8 arquivos, 110 testes.
  - `npm run test:e2e`: 52 passando, 6 pulados (só valem no outro viewport).
  - `npm audit --omit=dev`: 0. `npm audit`: 17 em dev (16 moderadas, 1 alta), iguais à 5b (Dependabot, quarentena).
- **Revalidação (2026-11-10, sessão retomada):**
  - Auditoria do working tree contra as decisões do titular. Dois ajustes:
    - "O navegador guarda ~~apenas~~ uma marcação da sessão": o "apenas" ficaria falso com o item do Turnstile no armazenamento;
    - `updatedAt` passou para `2026-11-10`, o dia do deploy do PR 1. As decisões continuam datadas de 2026-11-03.
  - Texto renderizado comparado linha a linha com o texto do titular: idêntico.
  - PNG: `logo-light` e `og-image` com 0 pixels RGB diferentes da `main`. Os originais RGBA dos três favicons não foram versionados, então a comparação deles fica a de 2026-11-03.
  - `npm run build`: OK; mount 147,7 KB gz, main 18,3, ContactForm 25,9; `check:secrets` sem segredos; `invocation_logs: false` nos dois blocos do `wrangler.json` gerado.
  - `npm run lint`: sem erros.
  - `npm test`: 8 arquivos, 110 testes.
  - `npm run test:e2e`: 52 passando, 6 pulados (axe, teclado, movimento, alvos, estrutura e CSP; `POST /api/contact` abortado).
  - `npm audit --omit=dev`: 0. `npm audit`: 15 em dev (14 moderadas, 1 alta), as mesmas famílias de antes (`minimatch` na cadeia do ESLint/typescript-eslint e `undici` no `@cloudflare/vite-plugin`/miniflare). Ficam com o Dependabot (quarentena).
  - **`/privacidade` em 1440×900 e 390×844:**
    - sem scroll horizontal;
    - "Última atualização: 10 de novembro de 2026";
    - frase do Turnstile no armazenamento e link para a política do Turnstile visíveis nos dois tamanhos.
    - Screenshots no scratchpad (não versionadas).
  - **Ícones (Chrome 156 em headless real, eventos de rede via CDP):**
    - `/`, `/privacidade` e `/nao-existe` pedem só `/favicon-32.png` (200 `image/png`);
    - nenhum pedido de `favicon.svg` nem `favicon.ico`, nenhum 4xx;
    - manifest sem erros (`Page.getAppManifest`), com `icon-512.png` em `any` e `maskable`;
    - `apple-touch-icon.png` e `icon-512.png` respondem 200 `image/png` (e2e `icons and manifest are served`).
- **Pendências:**
  - **Depois do merge do PR 1:** conferência no `workers.dev` (`docs/launch-domain.md`, passo 0), incluindo a Observability. Se o deploy não for em 2026-11-10, ajustar `updatedAt` em `src/data/privacy.ts` e rebuildar antes.
  - **Titular (ADR-025, a–e):** DPA da Cloudflare × cláusulas-padrão da ANPD; e-mail com contrato de operador; registro das operações de tratamento; rotina de exclusão após 12 meses; revisão por advogado quando houver CNPJ ou dados de clientes.
  - **Titular (outras):** perfis do `sameAs`, artes finais do portfólio, leitor de tela e aparelhos, site key `…Qhc8` no painel, Dependabot #7.

## Commits previstos (PR 1)
```bash
git add public/favicon-32.png public/apple-touch-icon.png public/icon-512.png public/logo-light.png public/og-image.png public/favicon.svg public/site.webmanifest public/404.html index.html privacidade.html scripts/prerender.ts
git commit -m "feat: troca os favicons pelos finais e confere ícones no build"

git add wrangler.jsonc
git commit -m "chore: desliga os invocation logs do worker"

git add src/data/privacy.ts src/privacy/PrivacyPage.tsx src/data/contact.ts e2e/structure.spec.ts
git commit -m "feat: publica a política de privacidade revisada"

git add docs/decisions.md docs/launch-domain.md docs/brief.md docs/sprints/lancamento.md CLAUDE.md README.md
git commit -m "docs: registra revisão da política e atualiza trava do lançamento"
```

## Conferência pós-merge (PR 1)
- **Data:** 2026-11-10.
- **Merge:** "Rebase and merge"; os 4 commits estão na `main` (`ad62e83`, `87b19e5`, `94ed938`, `50693ce`). A árvore da `main` é idêntica à da branch, e a `lancamento/pre-dominio` foi apagada no remoto (pelo titular) e no local.
- **Deploy = `main`:** os hashes de script da CSP em produção são os mesmos do `_headers` gerado localmente a partir da mesma árvore.
- **Produção (`https://rosso-site.rosso-software.workers.dev`):**
  - **`/privacidade`:**
    - "Última atualização: 10 de novembro de 2026" (`datetime="2026-11-10"`);
    - frase do Turnstile no armazenamento e link "política de privacidade do Turnstile" presentes;
    - sem "a revisar" e sem "guarda apenas";
    - a home mostra "responder ao seu contato" no formulário.
  - **Ícones** (Chrome headless real, cache desligado, eventos de rede via CDP):
    - `/`, `/privacidade` e `/nao-existe` pedem só `/favicon-32.png` (200 `image/png`);
    - nenhum pedido de `favicon.svg` (o arquivo responde 404) e nenhum outro 4xx;
    - manifest sem erros, com `icon-512.png` em `any` e `maskable`;
    - `apple-touch-icon.png` e `icon-512.png` respondem 200 `image/png`.
  - **Cabeçalhos** (GET em `/`, `/privacidade`, `/nao-existe` e `/api/health`): CSP, HSTS (`max-age=31536000; includeSubDomains`), `nosniff`, Referrer-Policy, Permissions-Policy e `X-Robots-Tag: noindex, nofollow` em todos. A 404 responde com status 404, e o `/api/health` usa a CSP da API (`default-src 'none'`). `HEAD /api/health` → 405 (esperado: a rota só aceita GET).
  - **`POST /api/contact` sem `Origin`:** 403 `{"ok":false,"error":"Origem não permitida."}`. Nenhum e-mail sai, porque a checagem de origem vem antes de tudo.
- **Observability (titular, no painel, 2026-11-10):** em Workers & Pages → `rosso-site` → Observability → Events, o evento do POST (~19:45, horário de Brasília) traz só a linha do `logEvent` (`origin_denied`) e os metadados da plataforma, **sem `request.headers` nem `request.cf`**. Desligar os invocation logs bastou (ADR-025). ✔
- **Pré-condições do lançamento** (`docs/launch-domain.md`, passo 0) cumpridas. O único commit novo depois da conferência é o registro abaixo, só de docs, que entra na branch `lancamento/dominio` como commit separado.

## Registro de execução (PR 2, `lancamento/dominio`)

### Preparação (2026-11-10)
- **Branch:** `lancamento/dominio`, criada da `main` atualizada (`50693ce`). Ainda sem push: o titular faz primeiro os passos do painel que vêm antes do merge.
- **Única mudança de código:** `wrangler.jsonc`, com o Custom Domain `rossosoftware.com` mais `workers_dev: true` e `preview_urls: true` explícitos (`docs/launch-domain.md`, passo 2).
  - Documentação do Wrangler reconferida em 2026-11-10: `workers_dev` "defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise", e `preview_urls`, se omitido, não muda a configuração existente. Os dois explícitos continuam sendo o certo.
  - Doc de Custom Domains: não é possível criar o domínio sobre um hostname com `CNAME`. O deploy cria o registro DNS e um Advanced Certificate, e esse certificado não é apagado se o domínio sair.
- **Commits de docs no mesmo PR:** este registro (conferência pós-merge do PR 1) e as duas pré-condições marcadas no `launch-domain.md`.
- **Branches antigas** (`sprint-2/…` a `sprint-5/…`): nenhuma aparece em `git branch --merged main`, porque o "Rebase and merge" gera SHAs novos. O último estado de cada uma existe no histórico da `main`, e o único commit sem equivalente (`a824015` na `sprint-4/contato`) é vazio. Mantidas até a decisão do titular.
- **Build / testes:**
  - `npm run build`: OK; `check:secrets` sem segredos; `wrangler.json` gerado com `routes` (custom domain), `workers_dev: true`, `preview_urls: true` e `invocation_logs: false` nos dois blocos.
  - `npx wrangler deploy --dry-run`: configuração válida (não publica nada).
  - `npm run lint`: sem erros. `npm test`: 110. `npm run test:e2e`: 52 passando, 6 pulados.

### Lançamento (2026-11-12)
Executado pelo titular, seguindo o `docs/launch-domain.md`. Status: **concluído**.

**A. Painel, antes do merge**
- **A1 DNS** (passo 1): sem `A`/`AAAA`/`CNAME` no domínio raiz nem no `www`, e sem `CAA`. Print da lista guardado pelo titular, fora do repositório.
- **A2 Turnstile** (passo 5):
  - `rossosoftware.com` adicionado ao widget;
  - entrada do `workers.dev` mantida, para as previews;
  - a site key publicada termina em `Qhc8` (pendência antiga resolvida).
- **A3 Always Use HTTPS:** ligado. O HSTS do painel **não** foi ligado, porque o site envia o próprio (ADR-019).
- **A4 Workers Builds:** branch de produção `main`, sem alterações.

**B. Merge do PR 2 (o lançamento)**
- `lancamento/dominio` mergeado com "Rebase and merge": `668b747` (docs) e `0e37bd1` (`feat: publica o site em rossosoftware.com`).
- O deploy criou o registro **Worker** do domínio raiz. Custom domain e certificado ativos.

**C. `www` → domínio raiz** (passo 3)
- DNS: `AAAA www 100::`, **Proxied**.
- Redirect Rule (template "Redirect from WWW to root", que na interface atual usa **Wildcard pattern**):
  - **Request URL:** `https://www.rossosoftware.com/*`;
  - **Target URL:** `https://rossosoftware.com/${1}`;
  - **Status:** 301, com **Preserve query string** marcado.
- **Incidente:**
  - Na primeira configuração, o Target URL ficou sem o `.com` (`https://rossosoftware/${1}`).
  - O `curl -sI` mostrou o `location` errado, e a regra foi corrigida no painel antes de o passo ser dado como concluído.
  - **Lição:** conferir todo redirect com `curl -sI` e comparar o `location` exato antes de encerrar o passo. Um 301 errado fica em cache no navegador; teste no navegador só em janela anônima. O runbook ganhou essa conferência.

**D. Conferências pós-lançamento** (passo 7): todas ✔
- **D1:** `https://rossosoftware.com` abre com cadeado válido.
- **D2:** `https://www.rossosoftware.com/qualquer?x=1` → 301 para `https://rossosoftware.com/qualquer?x=1` (caminho e query preservados).
- **D3:** `http://` → `https://`.
- **D4:** cabeçalhos em `/`, `/privacidade`, `/nao-existe` e `/api/health`:
  - status 200, 200, 404 e 200;
  - HSTS (`max-age=31536000; includeSubDomains`), CSP, `nosniff`, Referrer-Policy e Permissions-Policy em todos;
  - nenhum `X-Robots-Tag` no domínio;
  - o `/api/health` tem a CSP própria da API (`default-src 'none'; frame-ancestors 'none'`).
- **D5:** o `workers.dev` continua no ar com `X-Robots-Tag: noindex, nofollow`.
- **D6:** o `robots.txt` tem `Allow: /` e `Sitemap: https://rossosoftware.com/sitemap.xml`; o `sitemap.xml` lista as URLs do domínio.
- **D7:** um envio real pelo formulário, com o ok do titular: e-mail recebido.
- **D8:** um e-mail externo para `contato@rossosoftware.com` chegou no Gmail (Email Routing intacto).
- **D9:** DNS comparado com o print do A1. Só entraram o registro Worker do domínio raiz, o `AAAA www` e o `TXT` de verificação do Search Console. Os registros de e-mail estão inalterados.
- **D10:** securityheaders.com deu **A+**.
- **D11:** Google Search Console:
  - propriedade de **Domínio** verificada por `TXT`;
  - sitemap enviado com a **URL completa** (`https://rossosoftware.com/sitemap.xml`, exigência da propriedade de Domínio), status "Processado".
- **D12:** Rich Results Test: Organization sem erros.
- **D13:** preview do OG com imagem, título e descrição corretos no WhatsApp e no LinkedIn Post Inspector. Os avisos de "author" e "publish date" do LinkedIn são de artigos e não se aplicam.
- **D14:** PageSpeed Insights mobile (Moto G Power emulado, Lighthouse 13.x):

  | Performance | Accessibility | Best Practices | SEO |
  |---|---|---|---|
  | 94 | 100 | 92 | 100 |

  - **Métricas:** FCP 2,1 s · LCP 2,1 s · TBT 0 ms · CLS 0 · Speed Index 4,3 s.
  - O Speed Index e o FCP em laranja vêm da intro de marca e das entradas do hero, uma decisão de design (ADR-018). Não alterar sem uma decisão de design futura.

**Pendências depois do lançamento**
- **Titular:** confirmar se o aviso "Siteverify isn't being called" do painel do Turnstile sumiu depois do envio real do D7.
- **Opcional:** o item do runbook "Observability → Events com `reason: "sent"`, sem `request.headers`/`cf`" não foi registrado em 2026-11-12. A mesma conferência, com `origin_denied`, foi feita em 2026-11-10.
- As demais pendências abertas estão no `CLAUDE.md`, em "Pendências abertas".

## Commits previstos (PR 2)
```bash
git add docs/sprints/lancamento.md docs/launch-domain.md
git commit -m "docs: registra conferência pós-merge do pré-lançamento"

git add wrangler.jsonc
git commit -m "feat: publica o site em rossosoftware.com"
```
