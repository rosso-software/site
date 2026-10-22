/** A frequently asked question (section 05). */
export type FaqItem = {
  question: string
  answer: string
}

export const faq: FaqItem[] = [
  {
    question: 'O domínio e a hospedagem estão inclusos?',
    answer:
      'A hospedagem está inclusa na mensalidade. O domínio fica registrado no seu nome e é pago por você (um .com.br custa cerca de R$ 40 por ano no Registro.br); a configuração fica por conta da Rosso.',
  },
  {
    question: 'O que a mensalidade cobre?',
    answer:
      'Hospedagem, certificado de segurança (HTTPS), backups, monitoramento, pequenos ajustes de texto e imagem e suporte pelo WhatsApp.',
  },
  {
    question: 'Em quanto tempo o site fica pronto?',
    answer:
      'Uma landing page fica pronta de 7 a 15 dias úteis depois do briefing e do envio do conteúdo (textos, fotos e logo). Para sistemas, o prazo é definido no orçamento, conforme o escopo.',
  },
  {
    question: 'Posso pedir alterações depois?',
    answer:
      'Sim. Ajustes pequenos, como trocar textos, fotos e preços, estão inclusos na mensalidade. Mudanças maiores, como novas seções ou funcionalidades, são orçadas à parte.',
  },
  {
    question: 'O site funciona bem no celular?',
    answer:
      'Sim. Todo projeto é pensado primeiro para o celular, onde está a maior parte dos visitantes, e testado em vários tamanhos de tela antes da entrega.',
  },
  {
    question: 'Como funciona o pagamento?',
    answer:
      'Pelo Asaas, com Pix, boleto ou cartão. A implantação é paga em duas partes: 50% na aprovação do projeto e 50% na entrega. A mensalidade é cobrada todo mês a partir da entrega.',
  },
]
