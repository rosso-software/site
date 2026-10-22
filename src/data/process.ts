/** A step of the work process timeline (section 03). */
export type ProcessStep = {
  title: string
  description: string
}

export const processSteps: ProcessStep[] = [
  {
    title: 'Conversa e briefing',
    description:
      'Uma conversa para entender o seu negócio, o público e o objetivo do projeto. Você recebe escopo, prazo e valor antes de qualquer compromisso.',
  },
  {
    title: 'Design e aprovação',
    description:
      'O layout é desenhado e apresentado para você. Ajustes são feitos até a aprovação, antes de começar o código.',
  },
  {
    title: 'Desenvolvimento',
    description:
      'O projeto ganha vida com código, animações e testes no celular e no computador. Você acompanha por um link de prévia.',
  },
  {
    title: 'Entrega e manutenção',
    description:
      'Publicação no seu domínio, orientação de uso e suporte contínuo pela mensalidade, com ajustes e acompanhamento.',
  },
]
