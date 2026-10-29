/**
 * Privacy policy (/privacidade), LGPD. Proposed text: it will be reviewed by a
 * professional before launch. Sections with `underReview` show an "a revisar"
 * label until then.
 */

/** A paragraph or a bullet list. `{email}` in any text becomes the contact e-mail link. */
export type PrivacyBlock = { kind: 'paragraph'; text: string } | { kind: 'list'; items: string[] }

export type PrivacySection = {
  /** Anchor of the section heading. */
  id: string
  title: string
  blocks: PrivacyBlock[]
  /** Still pending professional review: shows an "a revisar" label. */
  underReview?: boolean
}

export type PrivacyData = {
  title: string
  intro: string
  /** Date of the last change, `YYYY-MM-DD`. */
  updatedAt: string
  /** Shown while any section is under review. */
  reviewNotice: string
  reviewLabel: string
  sections: PrivacySection[]
}

export const privacy: PrivacyData = {
  title: 'Política de Privacidade',
  intro:
    'Esta política explica quais dados pessoais o site rossosoftware.com coleta, para que eles servem, com quem são compartilhados e como você pode exercer os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, LGPD).',
  updatedAt: '2026-10-28',
  reviewNotice:
    'Texto em revisão: os trechos marcados com "a revisar" ainda vão passar por um profissional antes do lançamento oficial do site.',
  reviewLabel: 'A revisar',
  sections: [
    {
      id: 'controlador',
      title: 'Quem é o responsável pelos seus dados',
      blocks: [
        {
          kind: 'paragraph',
          text: 'O controlador dos dados é Renzo Soares Silva (Rosso Software), pessoa física. Para qualquer assunto sobre privacidade e dados pessoais, o contato é {email}.',
        },
      ],
    },
    {
      id: 'dados-coletados',
      title: 'Quais dados coletamos',
      blocks: [
        { kind: 'paragraph', text: 'Pelo formulário de contato, só o que você preenche:' },
        {
          kind: 'list',
          items: ['nome;', 'e-mail;', 'WhatsApp (opcional);', 'tipo de projeto;', 'mensagem.'],
        },
        {
          kind: 'paragraph',
          text: 'Para proteger o formulário contra spam e abuso, também são tratados dados técnicos: o endereço IP e informações do navegador e do dispositivo usadas pelo Cloudflare Turnstile para verificar que o envio não é automatizado, e o endereço IP para limitar o número de tentativas em pouco tempo.',
        },
        {
          kind: 'paragraph',
          text: 'O site não usa cookies de publicidade nem ferramentas de análise de navegação. O navegador guarda apenas uma marcação da sessão para não repetir a animação de abertura, sem nenhum dado pessoal. Os registros técnicos do servidor contêm só informações como horário, endereço acessado e resultado da requisição, nunca o seu nome, e-mail, WhatsApp ou mensagem.',
        },
        {
          kind: 'paragraph',
          text: 'Se você preferir falar pelo WhatsApp, a conversa acontece no aplicativo do WhatsApp, sob a política de privacidade dele. O site apenas abre o aplicativo com uma mensagem inicial.',
        },
      ],
    },
    {
      id: 'finalidade',
      title: 'Para que usamos os seus dados',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Os dados do formulário servem para responder o seu contato e, se você quiser, conversar sobre o projeto e preparar uma proposta. Eles não são usados para marketing, não entram em listas de e-mail e não são vendidos.',
        },
      ],
    },
    {
      id: 'base-legal',
      title: 'Base legal',
      underReview: true,
      blocks: [
        {
          kind: 'paragraph',
          text: 'O tratamento dos dados do formulário se apoia no art. 7º, V, da LGPD: procedimentos preliminares relacionados a um contrato, feitos a pedido do titular (você entra em contato para conversar sobre um projeto).',
        },
        {
          kind: 'paragraph',
          text: 'Os dados técnicos usados contra spam e abuso (IP e verificação do Turnstile) se apoiam no legítimo interesse de manter o formulário seguro (art. 7º, IX, da LGPD).',
        },
      ],
    },
    {
      id: 'compartilhamento',
      title: 'Com quem os dados são compartilhados',
      underReview: true,
      blocks: [
        {
          kind: 'paragraph',
          text: 'Os dados não são compartilhados com ninguém para outros fins. Para o site funcionar, eles passam por operadores, empresas que prestam serviços técnicos e tratam os dados só para isso:',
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
          text: 'Essas empresas podem tratar os dados em servidores fora do Brasil. A transferência internacional segue as garantias previstas na LGPD (art. 33) e as políticas de cada operador.',
        },
      ],
    },
    {
      id: 'retencao',
      title: 'Por quanto tempo os dados ficam guardados',
      underReview: true,
      blocks: [
        {
          kind: 'paragraph',
          text: 'As mensagens do formulário ficam guardadas por até 12 meses após o último contato e depois são excluídas. Se o contato virar um projeto, os dados necessários para o contrato seguem os prazos dele e os exigidos por lei.',
        },
      ],
    },
    {
      id: 'direitos',
      title: 'Seus direitos',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Pela LGPD (art. 18), você pode pedir a qualquer momento:',
        },
        {
          kind: 'list',
          items: [
            'confirmação de que tratamos os seus dados e acesso a eles;',
            'correção de dados incompletos, inexatos ou desatualizados;',
            'anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade com a lei;',
            'portabilidade dos dados;',
            'eliminação dos dados;',
            'informação sobre com quem os dados foram compartilhados;',
            'oposição ao tratamento, quando cabível.',
          ],
        },
        {
          kind: 'paragraph',
          text: 'Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).',
        },
      ],
    },
    {
      id: 'como-pedir',
      title: 'Como pedir acesso ou exclusão',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Envie o pedido para {email}, de preferência a partir do mesmo e-mail usado no formulário. A resposta vem em até 15 dias.',
        },
      ],
    },
    {
      id: 'seguranca',
      title: 'Segurança',
      blocks: [
        {
          kind: 'paragraph',
          text: 'O site usa conexão criptografada (HTTPS), não guarda as mensagens em banco de dados próprio e protege as chaves de acesso aos serviços. Nenhuma medida é infalível, mas o tratamento é limitado ao mínimo necessário para responder o seu contato.',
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
