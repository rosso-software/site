/**
 * Privacy policy (/privacidade), LGPD. Text reviewed by the owner on
 * 2026-11-03 (ADR-025); change it only together with that ADR.
 */

/**
 * A paragraph or a bullet list. In any text, `{email}` becomes the contact
 * e-mail link and `{<key>}` becomes the matching entry of `PrivacyData.links`.
 */
export type PrivacyBlock = { kind: 'paragraph'; text: string } | { kind: 'list'; items: string[] }

export type PrivacySection = {
  /** Anchor of the section heading. */
  id: string
  title: string
  blocks: PrivacyBlock[]
}

/** External link referenced in the copy as `{<key>}`. */
export type PrivacyLink = { label: string; href: string }

export type PrivacyData = {
  title: string
  intro: string
  /** Label before the date of the last change. */
  updatedLabel: string
  /** Date of the last change (deploy day), `YYYY-MM-DD`. */
  updatedAt: string
  links: Record<string, PrivacyLink>
  sections: PrivacySection[]
}

export const privacy: PrivacyData = {
  title: 'Política de Privacidade',
  intro:
    'Esta política explica quais dados pessoais o site rossosoftware.com coleta, para que eles servem, com quem são compartilhados e como você pode exercer os seus direitos, conforme a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD).',
  updatedLabel: 'Última atualização:',
  updatedAt: '2026-11-10',
  links: {
    turnstilePolicy: {
      label: 'política de privacidade do Turnstile',
      href: 'https://www.cloudflare.com/turnstile-privacy-policy/',
    },
  },
  sections: [
    {
      id: 'controlador',
      title: 'Quem é o responsável pelos seus dados',
      blocks: [
        {
          kind: 'paragraph',
          text: 'O controlador dos dados é Renzo Soares Silva, pessoa física, que atua sob o nome Rosso Software. Por se enquadrar como agente de tratamento de pequeno porte, o controlador está dispensado de indicar encarregado pelo tratamento de dados pessoais (art. 11 da Resolução CD/ANPD nº 2/2022). O canal de comunicação para titulares e para a Autoridade Nacional de Proteção de Dados (ANPD) é o e-mail {email}.',
        },
      ],
    },
    {
      id: 'dados-coletados',
      title: 'Quais dados coletamos',
      blocks: [
        { kind: 'paragraph', text: 'Pelo formulário de contato, apenas o que você preencher:' },
        {
          kind: 'list',
          items: ['nome;', 'e-mail;', 'WhatsApp (opcional);', 'tipo de projeto;', 'mensagem.'],
        },
        {
          kind: 'paragraph',
          text: 'Para proteger o formulário contra spam e abuso, também são tratados dados técnicos: o endereço IP e informações do navegador e do dispositivo, usados pelo Cloudflare Turnstile para verificar que o envio não é automatizado, e o endereço IP, usado para limitar o número de tentativas em pouco tempo.',
        },
        {
          kind: 'paragraph',
          text: 'Se você preferir falar pelo WhatsApp, recebemos o seu número, o seu nome de perfil e as mensagens que você enviar. Esses dados são usados para a mesma finalidade e seguem o mesmo prazo de guarda dos dados do formulário. O aplicativo é operado pelo WhatsApp, sob a política de privacidade dele; o site apenas abre o aplicativo com uma mensagem inicial.',
        },
        {
          kind: 'paragraph',
          text: 'O site não usa cookies de publicidade nem ferramentas de análise de navegação. O navegador guarda uma marcação da sessão para não repetir a animação de abertura, sem nenhum dado pessoal. Quando o formulário é carregado, o Cloudflare Turnstile também grava um item técnico no armazenamento local do navegador, na área do próprio Cloudflare, necessário para a verificação anti-spam. Os registros técnicos do site contêm apenas informações como horário, endereço acessado e resultado da requisição, nunca o seu nome, e-mail, WhatsApp ou mensagem.',
        },
      ],
    },
    {
      id: 'finalidade',
      title: 'Para que usamos os seus dados',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Os dados do formulário e do WhatsApp servem para responder ao seu contato e, se você quiser, conversar sobre o projeto e preparar uma proposta. Eles não são usados para marketing, não entram em listas de e-mail e não são vendidos.',
        },
      ],
    },
    {
      id: 'base-legal',
      title: 'Base legal',
      blocks: [
        {
          kind: 'paragraph',
          text: 'O tratamento dos dados do formulário e do WhatsApp se apoia no art. 7º, V, da LGPD: procedimentos preliminares relacionados a um contrato, realizados a pedido do titular (você entra em contato para conversar sobre um projeto).',
        },
        {
          kind: 'paragraph',
          text: 'Os dados técnicos usados contra spam e abuso se apoiam no legítimo interesse do controlador em manter o formulário seguro (art. 7º, IX, e art. 10 da LGPD), limitados aos dados estritamente necessários para essa finalidade.',
        },
      ],
    },
    {
      id: 'compartilhamento',
      title: 'Com quem os dados são compartilhados',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Os dados não são compartilhados para nenhuma outra finalidade. Para o site funcionar, eles passam por operadores, empresas que prestam serviços técnicos e tratam os dados para prestar esses serviços, seguindo as instruções do controlador (art. 39 da LGPD), com a exceção indicada abaixo:',
        },
        {
          kind: 'list',
          items: [
            'Cloudflare: hospedagem do site, verificação anti-spam (Turnstile), limite de tentativas e roteamento do e-mail do domínio;',
            'Resend: envio do e-mail com a sua mensagem. O Resend mantém registros dos e-mails enviados por um período limitado, conforme a política dele;',
            'Google (Gmail): caixa de e-mail onde a mensagem é recebida e respondida.',
          ],
        },
        {
          kind: 'paragraph',
          text: 'No caso da verificação anti-spam, o Cloudflare também trata os sinais técnicos coletados pelo Turnstile para aprimorar os próprios serviços de segurança, como controlador, conforme a {turnstilePolicy}.',
        },
      ],
    },
    {
      id: 'transferencia-internacional',
      title: 'Transferência internacional de dados',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Esses operadores tratam os dados em servidores localizados fora do Brasil, principalmente nos Estados Unidos, e podem usar infraestrutura em outros países. A transferência ocorre pela internet, no momento do envio do formulário ou da verificação anti-spam, apenas para as finalidades descritas nesta política e pelo mesmo prazo de guarda. Para os dados do formulário, a transferência é necessária para os procedimentos preliminares a um contrato solicitados por você (art. 33, IX, combinado com o art. 7º, V, da LGPD). Para os dados técnicos, a transferência segue os mecanismos previstos no art. 33 da LGPD e na Resolução CD/ANPD nº 19/2024. Os seus direitos e a forma de exercê-los estão descritos abaixo.',
        },
      ],
    },
    {
      id: 'retencao',
      title: 'Por quanto tempo os dados ficam guardados',
      blocks: [
        {
          kind: 'paragraph',
          text: 'As mensagens recebidas pelo formulário e pelo WhatsApp ficam guardadas por até 12 meses após o último contato e depois são excluídas. Se o contato virar um projeto, os dados necessários para o contrato seguem o prazo dele e os prazos exigidos por lei (art. 16 da LGPD).',
        },
      ],
    },
    {
      id: 'direitos',
      title: 'Seus direitos',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Pela LGPD (art. 18), você pode pedir, a qualquer momento e sem custo:',
        },
        {
          kind: 'list',
          items: [
            'confirmação de que tratamos os seus dados;',
            'acesso aos dados;',
            'correção de dados incompletos, inexatos ou desatualizados;',
            'anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a LGPD;',
            'portabilidade dos dados, nos termos da regulamentação da ANPD;',
            'eliminação dos dados, ressalvadas as hipóteses de conservação previstas no art. 16 da LGPD;',
            'informação sobre as entidades com as quais os dados foram compartilhados.',
          ],
        },
        {
          kind: 'paragraph',
          text: 'Você também pode se opor ao tratamento feito com base em hipótese que dispensa o consentimento, em caso de descumprimento da LGPD (art. 18, § 2º), e pedir a revisão de decisões tomadas unicamente com base em tratamento automatizado que afetem os seus interesses (art. 20) — por exemplo, se a verificação anti-spam impedir o seu envio. Nesse caso, você também pode falar diretamente pelo e-mail ou pelo WhatsApp.',
        },
        {
          kind: 'paragraph',
          text: 'Você pode apresentar reclamação contra o controlador à ANPD (art. 18, § 1º) e aos órgãos de defesa do consumidor (art. 18, § 8º).',
        },
      ],
    },
    {
      id: 'como-exercer',
      title: 'Como exercer os seus direitos',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Envie o pedido para {email}, de preferência a partir do mesmo e-mail usado no contato. A confirmação de existência ou o acesso aos dados são fornecidos em formato simplificado, imediatamente, ou por declaração clara e completa em até 15 dias contados do pedido (art. 19 da LGPD). Nos demais pedidos, você recebe a resposta com as providências tomadas ou, se não for possível atender, com os motivos (art. 18, § 4º).',
        },
      ],
    },
    {
      id: 'seguranca',
      title: 'Segurança',
      blocks: [
        {
          kind: 'paragraph',
          text: 'O site usa conexão criptografada (HTTPS), não guarda as mensagens em banco de dados próprio e protege as chaves de acesso aos serviços (art. 46 da LGPD). O tratamento é limitado ao mínimo necessário para responder ao seu contato. Em caso de incidente de segurança que possa acarretar risco ou dano relevante, a ANPD e os titulares afetados serão comunicados (art. 48 da LGPD).',
        },
      ],
    },
    {
      id: 'alteracoes',
      title: 'Alterações nesta política',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Esta política pode ser atualizada. A data da última alteração fica no topo da página.',
        },
      ],
    },
  ],
}
