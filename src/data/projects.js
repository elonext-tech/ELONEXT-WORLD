/**
 * Public EloNext projects shown on the home page: name, image, one short description and one link.
 * Numbers come from labs.json through template variables.
 */
export const PROJECTS = [
  {
    id: 'ai-labs', title: 'EloNext AI-LABS', image: 'projetos/portal.jpg',
    alt: 'Página inicial do portal do EloNext AI-LABS',
    text: 'A biblioteca de engenharia da EloNext, com {{own_skills}} skills e {{agents}} agentes em {{departments}} áreas. O portal permite consultar tudo sem instalar nada.',
    action: 'Abrir o portal', href: 'https://elonext-tech.github.io/AI-LABS/',
  },
  {
    id: 'roteador', title: 'Roteador de skills', image: 'projetos/roteador.jpg',
    alt: 'Roteador indicando áreas e skills para uma tarefa descrita em português',
    text: 'Descreva uma tarefa em português e veja quais áreas e skills da biblioteca resolvem. Funciona no navegador, sem enviar o que você digita.',
    action: 'Experimentar', href: 'demonstracoes/#regiao/ai',
  },
];
