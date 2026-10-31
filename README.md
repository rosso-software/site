# Rosso Software · site institucional

Site da **Rosso Software**, empresa de desenvolvimento web: portfólio, serviços com preços transparentes e contato por WhatsApp ou formulário. O próprio site é a peça principal do portfólio, com animações de scroll feitas com GSAP e Lenis.

- **Produção:** `rossosoftware.com` (domínio configurado no Sprint 5).
- **Ambiente de testes:** `https://rosso-site.rosso-software.workers.dev`, com `noindex`.

> Versão inicial do README (Sprint 4). A versão completa, com decisões de arquitetura e capturas, sai no Sprint 5.

## Stack

React 19 + Vite 8 + TypeScript (strict) · Tailwind CSS v4 · GSAP + ScrollTrigger + Lenis · Zod · Cloudflare Workers (static assets + Worker em `/api/*`) · Resend · Cloudflare Turnstile · Vitest.

Versões e regras de trabalho em [`CLAUDE.md`](CLAUDE.md); decisões (ADRs) em [`docs/decisions.md`](docs/decisions.md); escopo em [`docs/brief.md`](docs/brief.md).

## Como rodar

Requisitos: **Node 24** (`.nvmrc`) e **npm 11** (`packageManager` no `package.json`).

```bash
npm ci
cp .env.example .env         # deixe só as linhas da seção ".env"
cp .env.example .dev.vars    # deixe só as linhas da seção ".dev.vars"
npm run dev
```

Para desenvolver, use as **chaves de teste do Turnstile** (indicadas no `.env.example`). Com o secret de teste e uma chave real do Resend, o formulário envia e-mails de verdade.

| Comando                 | O que faz                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `npm run dev`           | Vite + Worker no workerd (via `@cloudflare/vite-plugin`)                               |
| `npm run build`         | typecheck, build (client + Worker), pré-render, `_headers` com a CSP e `check:secrets` |
| `npm run preview`       | serve o build no workerd                                                               |
| `npm test`              | testes (Vitest)                                                                        |
| `npm run lint`          | ESLint + `tsc` + Prettier                                                              |
| `npm run check:secrets` | procura segredos em `dist/` (também roda no fim do build)                              |

## Variáveis de ambiente

| Variável                                                    | Tipo                       | Local                         | Produção e previews                                                                                                               |
| ----------------------------------------------------------- | -------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_TURNSTILE_SITE_KEY`                                 | pública, lida **no build** | `.env` (chave de teste)       | **variável de build** do Workers Builds (Settings → Build → Variables and secrets). Vale para os builds de produção e de preview. |
| `PUBLIC_WHATSAPP_NUMBER`                                    | pública, lida **no build** | `.env`                        | variável de build do Workers Builds                                                                                               |
| `RESEND_API_KEY`                                            | **secret** do Worker       | `.dev.vars`                   | `npx wrangler secret put RESEND_API_KEY` (produção) e `npx wrangler preview base-config secret put RESEND_API_KEY` (previews)     |
| `TURNSTILE_SECRET_KEY`                                      | **secret** do Worker       | `.dev.vars` (secret de teste) | `npx wrangler secret put TURNSTILE_SECRET_KEY` e `npx wrangler preview base-config secret put TURNSTILE_SECRET_KEY`               |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `ALLOWED_ORIGINS` | públicas, de runtime       | `vars` no `wrangler.jsonc`    | `vars` e `previews.vars` no `wrangler.jsonc`                                                                                      |

- As variáveis `PUBLIC_*` são embutidas no JavaScript durante o build: cadastradas só como variável de runtime, elas não chegam ao site. Sem `PUBLIC_TURNSTILE_SITE_KEY`, o build avisa em destaque e o formulário fica desativado.
- Os secrets nunca vão para o repositório nem para o build. As Worker Previews não herdam os secrets de produção: por isso o segundo comando.

## Deploy

Cloudflare **Workers Builds** conectado a este repositório: cada push na `main` publica em produção, e cada push em outra branch gera uma preview (`<preview>-rosso-site.rosso-software.workers.dev`).

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Preview command:** `npx wrangler preview`
- **Node:** lido do `.nvmrc` (24); npm pelo `packageManager`.

Passo a passo completo (conexão do repositório, previews, variáveis e secrets) em [`docs/sprints/sprint-4.md`](docs/sprints/sprint-4.md#deploy-inicial-workers-builds-pendente-desde-o-sprint-1).

## Artes do portfólio

Cada projeto de `src/data/projects.ts` tem uma imagem em `src/assets/projects/<slug>.png`. O build gera as versões AVIF e WebP em 480, 800, 1200, 1600 e 2000 px de largura (`imagetools.config.ts`), e o navegador escolhe a menor que serve: no celular, no máximo a de 1200.

| Item                     | Recomendação                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Dimensões                | **2000 × 1250 px** (16:10). Menor que isso, a versão de 2000 sai ampliada.                                                 |
| Formato do arquivo-fonte | PNG, ou JPEG/WebP de alta qualidade, em sRGB                                                                               |
| Peso do arquivo-fonte    | até **2 MB** (o que vai para o site é o AVIF/WebP gerado no build)                                                         |
| Margem de segurança      | **5% em cada borda, obrigatória em cima e embaixo**: no desktop o card fixado mostra a imagem em 16:9 e corta essas faixas |
| Texto dentro da arte     | evitar texto pequeno: no celular a arte aparece com ~350 px de largura                                                     |
| Nome do arquivo          | o `slug` do projeto (ex.: `mp-kicks.png`)                                                                                  |

Para trocar uma arte, substitua o arquivo mantendo o nome; nenhum componente precisa mudar.

**Tamanho dos textos de cada projeto:** nome até ~25 caracteres, categoria até ~30 (vai numa pílula) e descrição de uma frase, até ~90 caracteres (no desktop o card fixado mostra uma linha e corta o resto com reticências; o texto completo continua na página para leitores de tela). As tecnologias (`stack`) não aparecem no card; ficam para as futuras páginas de case. Para conferir um caso extremo, `npm run dev` e abra `/dev/worst-case.html` (página só de desenvolvimento, fora do build).

## Segurança

Resumo do ADR-019 (modelo de ameaças em [`docs/decisions.md`](docs/decisions.md)):

- **Formulário:**
  - checagem de `Origin` e rate limit por IP;
  - Turnstile validado no servidor e honeypot;
  - validação com Zod no cliente e no Worker;
  - escape de HTML no corpo do e-mail e assunto sem quebras de linha.
- **Cabeçalhos em todas as respostas:**
  - CSP sem `'unsafe-inline'` em scripts (hashes calculados no build);
  - HSTS, `nosniff`, Referrer-Policy e Permissions-Policy;
  - `noindex` fora de `rossosoftware.com`.
- **Logs:** sem dados pessoais. Só rota, status, motivo e código técnico.
- **Segredos:** só como secrets do Worker. O `check:secrets` falha o build se algum aparecer em `dist/`.
- **Dependências:** atualizadas pelo Dependabot toda semana.

## Licença

Sem arquivo LICENSE: todos os direitos reservados. O código é público para fins de portfólio. A marca Rosso Software, o logo e os textos do site são de uso exclusivo e não podem ser reutilizados.

## Créditos

- [shadcn/ui](https://ui.shadcn.com) (MIT): base dos componentes `dialog` e `accordion`, adaptados aos tokens do projeto, sobre [Radix UI](https://www.radix-ui.com) (MIT).
- Fontes [Inter](https://rsms.me/inter/) e [Outfit](https://fonts.google.com/specimen/Outfit) (SIL Open Font License), servidas pelo próprio site via [Fontsource](https://fontsource.org).
