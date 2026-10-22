/** A service offered by Rosso Software (section 01). */
export type Service = {
  id: string
  title: string
  description: string
  /** Short list of what the service covers. */
  items: string[]
}

export const services: Service[] = [
  {
    id: 'landing-pages',
    title: 'Landing pages animadas',
    description:
      'Páginas de alta conversão, com animações de scroll que prendem a atenção e levam o visitante até o contato.',
    items: [
      'Design exclusivo para a sua marca',
      'Animações suaves e leves',
      'Botão de WhatsApp e SEO básico',
    ],
  },
  {
    id: 'sistemas-web',
    title: 'Sistemas web',
    description:
      'Sistemas financeiros, de agendamento, e-commerce e sob medida, para organizar a operação e vender on-line.',
    items: [
      'Painel administrativo',
      'Acesso pelo navegador, no computador ou no celular',
      'Hospedagem e backups',
    ],
  },
  {
    id: 'automacoes',
    title: 'Automações',
    description:
      'Fluxos que trabalham sozinhos: atendimento no WhatsApp, integrações entre sistemas e tarefas repetitivas com n8n.',
    items: [
      'Respostas e avisos automáticos no WhatsApp',
      'Integração entre ferramentas',
      'Monitoramento dos fluxos',
    ],
  },
]
