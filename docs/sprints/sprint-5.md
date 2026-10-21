# Sprint 5 — Polimento e lançamento

## Objetivo
Deixar o site pronto para o público: SEO completo (meta, OG, JSON-LD, sitemap, robots), favicons e OG finais do Figma, Lighthouse mobile **≥ 90** nas 4 categorias, revisão de acessibilidade e mobile, README caprichado e o domínio `rossosoftware.com` (+ redirect do `www`) apontando para o Worker, **sem tocar nos registros de e-mail**.

## Pré-requisitos
- [ ] Sprint 4 concluído e aprovado. Ler o Registro de execução dele.
- [ ] `git switch main && git pull && git switch -c sprint-5/polimento`.
- [ ] **Arquivos exportados do Figma pelo titular**, colocados em `public/` com estes nomes exatos (substituem os placeholders):
  - [ ] `favicon-32.png` (32×32)
  - [ ] `apple-touch-icon.png` (180×180, sem transparência)
  - [ ] `icon-512.png` (512×512)
  - [ ] `og-image.png` (1200×630: fundo preto, símbolo e nome "rosso software")
  - [ ] (Opcional) `favicon.svg` revisado, se o titular preferir o do Figma ao derivado do SVG solid.
- [ ] (Opcional) Prints reais dos projetos em `src/assets/projects/`, na proporção 16:10.
- [ ] (Opcional) URLs de Instagram, LinkedIn e GitHub para `src/data/site.ts`.
- [ ] Textos revisados pelo titular: FAQ (Sprint 2) e privacidade (Sprint 4).
- [ ] Acesso ao painel da Cloudflare (zona `rossosoftware.com`) para o domínio e a Redirect Rule.

## Checklist

### SEO
- [ ] `index.html`: `<title>` e `description` finais em pt-BR; canonical; Open Graph (`og:type`, `og:url`, `og:title`, `og:description`, `og:image` absoluta com `og:image:width/height/alt`, `og:locale=pt_BR`, `og:site_name`); Twitter Card `summary_large_image`.
- [ ] JSON-LD `Organization` (`name`, `url`, `logo`, `email`, `sameAs` só com as redes existentes). Validar no Rich Results Test.
- [ ] `privacidade.html`: title/description próprios e canonical.
- [ ] `public/robots.txt` (permite tudo + `Sitemap: https://rossosoftware.com/sitemap.xml`).
- [ ] `public/sitemap.xml` com `/` e `/privacidade` (estático: são só 2 URLs).
- [ ] `site.webmanifest` final (nome, `theme_color` e `background_color` `#000000`, ícones 192/512).

### Performance (Lighthouse mobile ≥ 90)
- [ ] Rodar o Lighthouse mobile no build de preview e registrar as notas iniciais.
- [ ] LCP: hero pré-renderizado, fontes críticas com preload, nada bloqueando o render.
- [ ] Bundle: analisar os chunks; o form já é lazy; avaliar se GSAP/Lenis podem ser adiados sem atrasar o hero.
- [ ] Imagens: AVIF/WebP, `sizes` corretos, lazy fora da dobra.
- [ ] CLS ≈ 0 (dimensões explícitas, esqueleto do form, fontes com métricas de fallback se necessário).
- [ ] Headers de cache: assets com hash → `immutable` (padrão do static assets; conferir); HTML sem cache longo. Se precisar, `public/_headers`.
- [ ] **Se o pré-render foi para o Plano C no Sprint 1:** reavaliar agora com o Lighthouse em mãos (ADR-004).

### Acessibilidade e mobile
- [ ] Navegação completa por teclado (skip link, header, menu mobile, portfólio, accordion, form).
- [ ] Foco sempre visível (`brand-light`); contraste AA verificado (axe/Lighthouse).
- [ ] `alt` em todas as imagens; ícones decorativos com `aria-hidden`.
- [ ] Leitor de tela (Orca/NVDA ou VoiceOver): landmarks, headings e anúncios do form.
- [ ] Teste em celular real (Android/iOS): scroll do Lenis, pin desativado, menu, form, Turnstile e WhatsApp abrindo o app.
- [ ] Zoom 200% e texto ampliado sem quebrar o layout.

### README
- [ ] O que é o projeto (com link para o site) e um screenshot/GIF.
- [ ] Stack (com versões) e **decisões de arquitetura** (resumo + link para `docs/decisions.md`).
- [ ] Estrutura de pastas.
- [ ] Como rodar (Node 24, `npm ci`, `.env`/`.dev.vars` a partir do `.env.example`, chaves de teste do Turnstile).
- [ ] Scripts disponíveis.
- [ ] Variáveis de ambiente (tabela: onde vive cada uma, build vs runtime).
- [ ] Deploy (Workers Builds, secrets com `wrangler secret put`, domínio).
- [ ] Como editar conteúdo (`src/data/*`).
- [ ] **Créditos:** componentes de terceiros (shadcn/Radix, 21st.dev, se houver), `simple-icons`, fontes, com origem e licença.
- [ ] **Licença:** o código é público para fins de portfólio; a marca Rosso Software, o logo e os textos são de uso exclusivo. Sem arquivo LICENSE.

### Domínio (após o merge na `main` e o deploy de produção)
> ⚠️ **Não remover nem alterar** os registros de **Email Routing** (MX, SPF/TXT) nem os do **Resend** (`send.*`, DKIM, `_dmarc`). Só adicionar.

- [ ] Antes, o titular confere no DNS que **não existe** registro A/AAAA/CNAME no apex `rossosoftware.com` nem em `www` (os MX/TXT do apex continuam lá e não conflitam). Se existir algum, avisar antes de mexer.
- [ ] `wrangler.jsonc`: `routes: [{ "pattern": "rossosoftware.com", "custom_domain": true }]`. No deploy, a Cloudflare cria o registro do apex e o certificado.
- [ ] `www`: o titular cria um registro `AAAA www 100::` **proxied** e uma **Redirect Rule** (Rules → Redirect Rules, modelo "Redirect from WWW to root"): `https://www.rossosoftware.com/*` → `https://rossosoftware.com/${1}`, 301, preservando a query string.
- [ ] Turnstile: confirmar os hostnames do widget (apex e `www`).
- [ ] Atualizar canonical/OG/sitemap, se ainda apontarem para o `workers.dev`.

### Fechamento
- [ ] `npm run build` + `npm run lint` + `npm test` sem erros.
- [ ] Registro de execução com as notas do Lighthouse antes/depois.
- [ ] Verificação de segredos e lista de commits.

## Arquivos
**Atualizar/criar:** `index.html`, `privacidade.html`, `public/{favicon-32.png,apple-touch-icon.png,icon-512.png,og-image.png,robots.txt,sitemap.xml,site.webmanifest,_headers?}`, `wrangler.jsonc` (routes), `src/data/site.ts` (redes), `src/assets/projects/*` (prints reais, se houver), `README.md`, `CLAUDE.md`, `docs/decisions.md`, este arquivo.

## Critérios de aceite
- [ ] Lighthouse mobile ≥ 90 em Performance, Acessibilidade, Boas Práticas e SEO (registrar as notas e a URL testada).
- [ ] JSON-LD válido no Rich Results Test; o preview do OG correto (opengraph.xyz / debug do LinkedIn / WhatsApp).
- [ ] `https://rossosoftware.com` servindo o site com HTTPS; `https://www.rossosoftware.com/qualquer?x=1` → 301 para `https://rossosoftware.com/qualquer?x=1`.
- [ ] **E-mail continua funcionando:** enviar um e-mail de fora para `contato@rossosoftware.com` (Email Routing) e um envio pelo formulário (Resend) depois da mudança de DNS.
- [ ] `/sitemap.xml` e `/robots.txt` acessíveis.
- [ ] README completo, com Créditos e Licença.
- [ ] Build, lint e testes sem erros; nenhum segredo commitado.

## Commits previstos
```bash
git switch -c sprint-5/polimento

git add index.html privacidade.html public/robots.txt public/sitemap.xml public/site.webmanifest
git commit -m "feat: adiciona seo, open graph e json-ld"

git add public/favicon-32.png public/apple-touch-icon.png public/icon-512.png public/og-image.png
git commit -m "feat: adiciona favicons e imagem og finais"

git add src/
git commit -m "perf: otimiza carregamento e acessibilidade"

git add README.md
git commit -m "docs: adiciona readme do projeto"

git add wrangler.jsonc
git commit -m "chore: configura domínio rossosoftware.com"

git add docs/sprints/sprint-5.md docs/decisions.md CLAUDE.md
git commit -m "docs: registra execução do sprint 5"

git push -u origin sprint-5/polimento
# depois: abrir o PR sprint-5/polimento → main; o merge publica em produção
```

Os grupos de `src/` serão quebrados por assunto conforme as mudanças reais (ex.: `perf: carrega gsap sob demanda`, `fix: corrige foco do menu mobile`).

## Registro de execução
> Preenchido ao fim do sprint.

- **Data:**
- **Feito:**
- **Lighthouse mobile (antes → depois):** Perf __ → __ · A11y __ → __ · BP __ → __ · SEO __ → __
- **Testes em dispositivos reais:**
- **Domínio / DNS (registros adicionados, sem valores sensíveis):**
- **Verificação de e-mail pós-DNS:**
- **Desvios do plano:**
- **Pendências pós-lançamento:**
- **Build / lint / testes:**
- **URL de produção:**
