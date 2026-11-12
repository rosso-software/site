# Lançamento do domínio `rossosoftware.com`

Passo a passo do dia em que o site passa a responder em `https://rossosoftware.com`. Preparado na Sprint 5b (2026-11-01); decisão no ADR-024 (`docs/decisions.md`). Pré-condições atualizadas no pré-lançamento (2026-11-03, ADR-025).

> ✅ **Executado em 2026-11-12:** o site está no ar em `https://rossosoftware.com`, e o registro está em `docs/sprints/lancamento.md`. Este documento fica como **runbook**, para referência (refazer o domínio, um domínio novo) e para o rollback (passo 8). As caixas marcadas registram a execução de 2026-11-12.

> ⚠️ **DNS: NÃO remover nem alterar** nenhum destes registros, nem "para testar" (lista conferida na conta real em 2026-11-12):
> - **Email Routing:** os registros `MX` do domínio raiz e o `TXT` de SPF (`v=spf1 …`).
> - **Resend:**
>   - `CNAME send` → `send.forge.rmta.net`;
>   - `CNAME rsend` → `rsend-sae1.forge.rmta.net`;
>   - `TXT resend._domainkey` (DKIM);
>   - `TXT _dmarc`.
>   - Na regra geral: nenhum `TXT` com nome terminado em `._domainkey`.
> - **GitHub:** o `TXT _gh-rosso-software…`, que verifica o domínio na organização do GitHub.
> - **Google Search Console:** o `TXT google-site-verification=…` no domínio raiz. Apagá-lo desfaz a verificação da propriedade.
>
> O lançamento **só adicionou** registros: o do domínio raiz (tipo Worker, criado pelo deploy), o `AAAA www` e o `TXT` do Search Console. Se algum passo pedir para editar ou apagar um desses registros, pare.

## 0. Pré-condições (todas obrigatórias)

- [x] **Política de privacidade revisada pelo titular com base na LGPD** (ADR-025), sem trechos "a revisar". A revisão por advogado é pendência futura (ADR-025, item e) e não bloqueia o lançamento.
- [x] OG: `public/og-image.png` (1200×630), entregue na Sprint 5b. ✔
- [x] Logo do JSON-LD: `public/logo-light.png` (512×512), entregue na Sprint 5b. ✔
- [x] Favicons finais: `favicon-32.png`, `apple-touch-icon.png` e `icon-512.png` (maskable), entregues em 2026-11-03; `favicon.svg` removido (ADR-012). ✔ O build confere tamanho, formato e opacidade de todos.
- [x] **PR `lancamento/pre-dominio` mergeado na `main`**, com build verde no Workers Builds e conferido em `https://rosso-site.rosso-software.workers.dev` (2026-11-10, registro em `docs/sprints/lancamento.md`):
  - `/privacidade` com o texto final e a data certa ("Última atualização");
  - ícone na aba e `/site.webmanifest` com as duas entradas do `icon-512.png`;
  - **Workers Logs sem cabeçalhos** (ADR-025): gerar uma linha do `logEvent` sem enviar e-mail, com `curl -s -X POST https://rosso-site.rosso-software.workers.dev/api/contact` (sem `Origin`: 403, `reason: "origin_denied"`). Depois, em **Workers & Pages → `rosso-site` → Observability → Events**, confirmar que:
    - o evento novo é só a linha do `logEvent` (`route`, `status: 403`, `reason`, `ts`);
    - nenhum evento novo traz `$workers.event.request.headers` nem `$workers.event.request.cf`;
    - um `GET /api/health` não gera evento (não há mais invocation log).

    Se aparecer cabeçalho, IP ou `cf`, **pare**: desligar os invocation logs não bastou.
- [x] Nenhuma outra mudança na `main` depois da conferência acima (senão, conferir de novo). O registro da conferência vai junto do PR do domínio, como commit só de docs.
- [x] Acesso ao painel da Cloudflare (zona `rossosoftware.com`), com 2FA.
- [x] Um horário em que dá para acompanhar o deploy e os testes do passo 7 (~1 hora).

## 1. Conferir o DNS antes de mexer

No painel: **rossosoftware.com → DNS → Records**.

- [x] **Não existe** registro `A`, `AAAA` ou `CNAME` com nome `rossosoftware.com` (apex) nem `www`. A Cloudflare não cria o Custom Domain sobre um `CNAME` existente.
- [x] Nenhum registro `CAA` (ele poderia bloquear a emissão do certificado).
- [x] Anote (print) a lista de registros **antes** do lançamento, para comparar no passo 7.
- Se existir algum registro no apex ou no `www`, **pare** e avise antes de apagar qualquer coisa.

## 2. Custom domain no `wrangler.jsonc`

> 🚀 **O merge deste PR na `main` É o lançamento.** O Workers Builds publica na hora, e o domínio passa a responder assim que o deploy termina. Por isso esse PR **só é aberto e mergeado no dia**, depois de todas as pré-condições do passo 0 e do passo 1. Antes disso, nenhuma branch deve conter essa mudança.

Numa branch `lancamento/dominio` criada da `main` atualizada, acrescente no `wrangler.jsonc`:

```jsonc
  // Custom Domain (ADR-024): the deploy creates the DNS record and the certificate.
  "routes": [{ "pattern": "rossosoftware.com", "custom_domain": true }],
  // Explicit on purpose: with `routes`, workers_dev defaults to false, which
  // would switch off rosso-site.rosso-software.workers.dev, and preview_urls
  // follows it (Worker Previews of every branch).
  "workers_dev": true,
  "preview_urls": true,
```

- **Por que no `wrangler.jsonc` e não no painel:** fica versionado e revisado no PR, e o `wrangler deploy` passa a ser a única fonte da configuração do Worker (ADR-003).
- **Por que `workers_dev` e `preview_urls` explícitos:** pela documentação do Wrangler, `workers_dev` vale `true` só quando não há `routes`; com o domínio, ele viraria `false` e o endereço de testes e as previews por branch sairiam do ar. (Reconfira a doc no dia: [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/).)
- O PR passa pela preview normalmente (a preview não usa `routes`). Mergear com **"Rebase and merge"**.
- No deploy, a Cloudflare cria o registro DNS do apex apontando para o Worker e emite o certificado (Advanced Certificate). Acompanhe o log do Workers Builds até o fim.

## 3. `www` → 301 para o apex

O `www` não é servido pelo Worker: ele só redireciona.

**Quando:** depois do merge do passo 2, quando `https://rossosoftware.com` já abrir com cadeado. Antes disso, o `www` redirecionaria para um endereço que ainda não existe.

1. **DNS → Records → Add record:**
   - Type `AAAA`, Name `www`;
   - IPv6 address `100::`;
   - Proxy status **Proxied** (nuvem laranja), TTL Auto.
   
   É um endereço "vazio": ele só existe para a requisição chegar à borda da Cloudflare, que responde com o redirect.
2. **Rules → Create rule → Redirect Rule → template "Redirect from WWW to root".** Na interface atual (2026-11), o template usa **Wildcard pattern**:
   - **Request URL:** `https://www.rossosoftware.com/*`;
   - **Target URL:** `https://rossosoftware.com/${1}` (o `${1}` é o que o `*` capturou, ou seja, o caminho);
   - **Status code:** `301`;
   - **Preserve query string:** marcado.
   
   Confira o Target URL caractere por caractere antes de **Deploy**. Em 2026-11-12, ele ficou primeiro sem o `.com` (`docs/sprints/lancamento.md`).
3. **Conferir com `curl`** antes de dar o passo como concluído (nunca só no navegador):
   ```bash
   curl -sI "https://www.rossosoftware.com/qualquer?x=1" | grep -iE '^HTTP|^location'
   # esperado, exatamente:
   # HTTP/2 301
   # location: https://rossosoftware.com/qualquer?x=1
   ```
   Se o `location` vier diferente, corrija a regra e rode de novo. Um 301 errado fica em cache no navegador de quem o recebeu: para testar no navegador, use janela anônima.

**Por que Redirect Rule e não o Worker:** a regra roda na borda antes do Worker, então não gasta requisições do limite diário do plano gratuito, não tem código para manter e continua funcionando mesmo se um deploy do Worker falhar. Fazer no Worker exigiria o `www` como segundo Custom Domain, passar todo o tráfego dele pelo Worker (`run_worker_first`) e código de redirect só para isso.

## 4. `ALLOWED_ORIGINS`

**Nada a mudar.** O `wrangler.jsonc` já tem `https://rossosoftware.com` (e `https://www.rossosoftware.com`, inofensivo: com o redirect, nenhuma página é servida no `www`). As previews continuam só com `https://*.rosso-software.workers.dev`.

## 5. Turnstile

Painel → **Turnstile → widget do site → Hostname Management**:
**Quando:** antes do merge do passo 2. Sem isso, o formulário no domínio falha na verificação (`turnstile_failed`).

- [x] `rossosoftware.com` está na lista (o `www` não precisa: ele redireciona antes de carregar a página).
- [x] `rosso-site.rosso-software.workers.dev` (ou o domínio `rosso-software.workers.dev`) continua lá, para as previews.
- [x] A site key do widget é a publicada (termina em `Qhc8`, conferido em 2026-11-12).
- A site key não muda; o build não precisa ser refeito.

## 6. `X-Robots-Tag`

Sem mudança de código: `noindex` só em `*.rosso-software.workers.dev` (regra do `_headers` e Worker). Conferir:

```bash
curl -sI https://rossosoftware.com/ | grep -i x-robots-tag                        # nada
curl -sI https://rosso-site.rosso-software.workers.dev/ | grep -i x-robots-tag     # noindex, nofollow
```

**Como robots.txt, X-Robots-Tag e canonical convivem (ADR-022):**
- `robots.txt` é o mesmo em todos os hosts e **permite** o rastreamento. Ele controla o rastreamento, não a indexação.
- `X-Robots-Tag: noindex` controla a indexação, e só existe nos endereços de teste. O rastreamento tem de estar liberado lá: com `Disallow`, o Google não veria o `noindex` e poderia indexar a URL "nua", só a partir de links.
- O canonical aponta sempre para `rossosoftware.com`: no `workers.dev` o `noindex` vence, e o canonical só indica qual é a versão oficial.

## 7. Testes pós-lançamento

### Cabeçalhos e rotas
```bash
# GET (não -I): o /api/health só aceita GET, e um HEAD responde 405.
for p in / /privacidade /nao-existe /api/health; do echo "== $p"; curl -s -o /dev/null -D - "https://rossosoftware.com$p" | grep -iE '^HTTP|content-security-policy|strict-transport|x-content-type|referrer-policy|permissions-policy|x-robots-tag|cache-control'; done
curl -sI "https://www.rossosoftware.com/privacidade?x=1" | grep -iE '^HTTP|^location'   # 301 → https://rossosoftware.com/privacidade?x=1
curl -sI "http://rossosoftware.com/" | grep -iE '^HTTP|^location'                       # redirect para https
curl -sI https://rosso-site.rosso-software.workers.dev/ | grep -i x-robots-tag         # noindex, nofollow
curl -s https://rossosoftware.com/robots.txt
curl -s https://rossosoftware.com/sitemap.xml
```
Esperado:
- CSP, HSTS, nosniff, Referrer-Policy e Permissions-Policy em tudo;
- status 200 em `/`, `/privacidade` e `/api/health`, e 404 real em `/nao-existe`;
- **nenhum** `X-Robots-Tag` no domínio; `Cache-Control: … immutable` só em `/assets/*`;
- o `/api/health` com a CSP própria da API (`default-src 'none'; frame-ancestors 'none'`).

Em 2026-11-12, tudo conferiu.

### Formulário e e-mail
- [x] **Um** envio real pelo formulário em `https://rossosoftware.com/#contato`, com o ok do titular, e o e-mail chegando em `contato@rossosoftware.com` (Resend).
- [x] Um e-mail **de fora** (outra conta) para `contato@rossosoftware.com` chegando no Gmail (Email Routing).
- [x] Comparar a lista de registros DNS com o print do passo 1: só o apex (criado pelo deploy), o `www` (passo 3) e o `TXT` do Search Console a mais.
- [ ] Depois do envio real: **Observability → Events** do `rosso-site` mostra a linha do `logEvent` (`route`, `status`, `reason: "sent"`, `ts`) e nenhum evento com `request.headers` ou `request.cf` (ADR-025). Não registrado em 2026-11-12. A conferência equivalente, com `origin_denied`, foi feita em 2026-11-10.
- [ ] Painel do Turnstile: depois do envio real, o aviso "Siteverify isn't being called" deve sumir. A confirmar pelo titular.

### Qualidade e busca
- [x] [securityheaders.com](https://securityheaders.com) em `https://rossosoftware.com`: **A+**.
- [x] Lighthouse mobile nas 4 categorias: Performance, Acessibilidade, Boas práticas e **SEO** (só aqui o SEO é medido sem o `noindex`). Meta: ≥ 90. Resultado: 94 / 100 / 92 / 100 (PageSpeed Insights).
- [x] **Google Search Console:**
  1. Propriedade do tipo **Domínio** (`rossosoftware.com`), verificada por um registro `TXT` **novo** no apex. Só adicionar: o `TXT` de SPF fica como está.
  2. Em **Sitemaps**, enviar a **URL completa** `https://rossosoftware.com/sitemap.xml`. Na propriedade de Domínio, o caminho relativo (`sitemap.xml`) não é aceito.
  3. Esperado: status "Processado".
- [x] **Rich Results Test** na home: Organization sem erros. Opcional: [validator.schema.org](https://validator.schema.org) para o WebSite.
- [x] **Preview do OG:** [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) e um link colado numa conversa do WhatsApp (o WhatsApp guarda cache: teste uma URL ainda não compartilhada, ex. `/?v=1`). Os avisos de "author" e "publish date" do LinkedIn são de artigos e não se aplicam. Opcional: [opengraph.xyz](https://www.opengraph.xyz).

## 8. Rollback

Se algo der errado depois do merge:
1. **Reverter o PR** do passo 2 (`git revert` + PR, ou o botão "Revert" do GitHub) e mergear: o deploy remove o Custom Domain e o registro DNS que ele criou. O certificado avançado fica (remover à mão em SSL/TLS → Edge Certificates, se quiser).
   - Se, depois do deploy do revert, o `rossosoftware.com` continuar em **Workers & Pages → `rosso-site` → Settings → Domains & Routes**, remova por lá.
2. Desativar a Redirect Rule do `www` (e apagar o `AAAA www 100::`, que foi criado no passo 3).
3. O `workers.dev` continua no ar durante tudo isso (por causa do `workers_dev: true`).
4. **Nunca** mexer nos registros de e-mail no rollback, nem nos `TXT` do GitHub e do Search Console (aviso do topo).
5. O HSTS já recebido pelos navegadores continua valendo (até 1 ano). Isso não é problema enquanto o domínio responder em HTTPS.

## Lembretes

- **HSTS** (`max-age=31536000; includeSubDomains`, ADR-019): depois do primeiro acesso, os navegadores passam a exigir HTTPS em **todos** os subdomínios de `rossosoftware.com` por um ano.
  - Todo subdomínio futuro (ex. `blog.`) precisa de HTTPS válido desde o primeiro dia; com Proxied (nuvem laranja), a Cloudflare já entrega.
  - Os registros de e-mail (`send`, `rsend`, MX) não servem páginas, então não são afetados.
- **Redirects:** conferir sempre com `curl -sI` e o `location` exato (passo 3). No navegador, só em janela anônima.
- Depois do lançamento (feito em 2026-11-12): "Pendências abertas" do `CLAUDE.md`, URL de produção no README e resultado em `docs/sprints/lancamento.md`.
