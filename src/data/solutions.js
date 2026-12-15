/** Solution lines shown on the home page. Every department belongs to exactly one line. */
export const SOLUTIONS = [
  {
    id: 'produtos', title: 'Produtos digitais',
    text: 'Sites, PWAs e aplicativos rápidos, acessíveis e prontos para crescer, do protótipo à publicação.',
    departments: ['design', 'frontend', 'backend', 'database', 'mobile'],
  },
  {
    id: 'experiencias', title: 'Experiências 3D e interativas',
    text: 'Universos, apresentações e jogos que rodam no navegador, com desempenho medido em cada aparelho.',
    departments: ['graphics', 'games', 'communication'],
  },
  {
    id: 'ia', title: 'Inteligência artificial aplicada',
    text: 'Busca, roteamento e automações com revisão humana nos pontos que importam, sem enviar dados sem necessidade.',
    departments: ['ai', 'automation', 'data'],
  },
  {
    id: 'confianca', title: 'Segurança, qualidade e operação',
    text: 'Revisão de segurança, testes automatizados, infraestrutura e publicação contínua com reversão planejada.',
    departments: ['security', 'quality', 'cloud', 'delivery', 'software'],
  },
  {
    id: 'negocio', title: 'Gestão e crescimento',
    text: 'Ferramentas de finanças, administração, educação e marketing para operar melhor e decidir com números.',
    departments: ['finance', 'business', 'education', 'marketing'],
  },
];

/** How an engagement runs, from the first conversation to the release. */
export const PROCESS = [
  ['Diagnóstico', 'Entendemos o objetivo, o público, o que já existe e o que precisa ser provado.'],
  ['Projeto', 'Definimos escopo, arquitetura, critérios de aceite e o plano de reversão antes do código.'],
  ['Construção', 'A equipe do departamento executa com as skills e os padrões da biblioteca EloNext.'],
  ['Revisão independente', 'Quem revisa não é quem fez: segurança, acessibilidade e desempenho são conferidos à parte.'],
  ['Publicação', 'Entrega por pipeline, com testes em navegadores reais e acompanhamento depois do lançamento.'],
];
