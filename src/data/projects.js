/**
 * Public EloNext projects (problem, goal, solution, technology, result, links). Results must be verifiable: numbers come from
 * labs.json through template variables, links point to public sources.
 */
export const PROJECTS = [
  {
    id: 'ai-labs', title: 'EloNext AI-LABS', image: 'projetos/ai-labs.jpg',
    alt: 'Núcleo do universo EloNext com os 20 departamentos em órbita',
    problem: 'Conhecimento técnico espalhado em conversas e repositórios, aplicado de um jeito diferente em cada projeto.',
    goal: 'Reunir o conhecimento de engenharia da empresa para que cada equipe e cada agente aplique o mesmo padrão.',
    solution: 'Biblioteca com {{own_skills}} skills e {{agents}} agentes em {{departments}} departamentos, orquestrador mestre e seis funções centrais.',
    tech: ['Python', 'Markdown estruturado', 'Busca BM25', 'MCP', 'GitHub Actions'],
    result: '{{python_tests}} testes automatizados no repositório e catálogo de {{catalog_items}} itens, em código aberto.',
    links: [['Repositório', '{{labs_url}}']],
  },
  {
    id: 'portal', title: 'Portal do AI-LABS', image: 'projetos/portal.jpg',
    alt: 'Página inicial do portal do AI-LABS',
    problem: 'Um catálogo com centenas de itens é difícil de consultar quando não se sabe o nome exato do que se procura.',
    goal: 'Encontrar a skill certa em segundos, sem instalar nada.',
    solution: 'Portal estático com busca no catálogo e índice gerado no build, servido junto com as páginas.',
    tech: ['HTML', 'JavaScript sem framework', 'Índice BM25 pré-gerado', 'GitHub Pages'],
    result: 'Busca feita no próprio navegador, sem servidor e sem coleta de dados.',
    links: [['Abrir o portal', 'https://elonext-tech.github.io/AI-LABS/']],
  },
  {
    id: 'world', title: 'EloNext World', image: 'projetos/world.jpg',
    alt: 'Logotipo EloNext em vidro tridimensional',
    problem: 'Uma lista de serviços não mostra se a empresa entrega. Faltava um lugar onde o trabalho pudesse ser usado e conferido.',
    goal: 'Mostrar o que a EloNext constrói com demonstrações que o visitante pode usar.',
    solution: 'Este site: universo 3D navegável, 20 demonstrações, modo leve e páginas estáticas para cada departamento.',
    tech: ['Three.js', 'GSAP', 'Vite', 'Playwright', 'axe-core'],
    result: 'Testes automatizados em Chromium, Firefox e WebKit a cada mudança, publicação por pipeline.',
    links: [['Código-fonte', '{{repo}}']],
  },
  {
    id: 'roteador', title: 'Roteador de skills', image: 'projetos/roteador.jpg',
    alt: 'Roteador indicando departamentos e skills para uma tarefa',
    problem: 'Quem descreve uma tarefa raramente sabe qual especialidade técnica procurar.',
    goal: 'Indicar quais departamentos e skills resolvem uma tarefa descrita em português.',
    solution: 'O mesmo método de ranqueamento do AI-LABS, rodando inteiro no navegador sobre as {{own_skills}} skills.',
    tech: ['JavaScript', 'BM25', 'Índice local em JSON'],
    result: 'Resposta em milissegundos; nada do que é digitado sai do aparelho.',
    links: [['Usar agora', '#regiao/ai']],
  },
];
