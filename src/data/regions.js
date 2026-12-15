/**
 * The 20 regions of EloNext World, one per AI-LABS department.
 *
 * Every name must exist in src/data/labs.json; tests/unit/data.test.mjs checks it.
 */
export const REGIONS = [
  {
    id: 'ai', hue: 212,
    pitch: 'Roteamento de tarefas entre departamentos, avaliação de modelos e orquestração com aprovação humana.',
    capabilities: ['Seleção de skills por busca BM25 e roteamento por departamento', 'Orquestração entre provedores com revisão cruzada', 'Avaliação, custo e observabilidade de LLMs'],
    demo: { title: 'Roteador de skills', text: 'Descreva uma tarefa. O roteador procura no catálogo de skills do AI-LABS, no seu navegador, e indica departamentos e skills.' },
  },
  {
    id: 'software', hue: 222,
    pitch: 'Arquitetura, requisitos e preservação de código para sistemas que duram.',
    capabilities: ['Arquitetura modular e registros de decisão', 'Refatoração segura e migração de legado', 'Análise de causa raiz'],
    demo: { title: 'Grafo de módulos', text: 'Edite as dependências entre módulos. A ordem de build é calculada e ciclos são apontados.' },
  },
  {
    id: 'frontend', hue: 200,
    pitch: 'Interfaces rápidas, responsivas e instaláveis, do protótipo à produção.',
    capabilities: ['Sites e PWAs responsivos', 'Listas grandes, roteamento e armazenamento no cliente', 'Compatibilidade entre navegadores'],
    demo: { title: 'Lista virtual de 100 mil linhas', text: 'Só as linhas visíveis existem no DOM. Role e veja quantos nós estão montados.' },
  },
  {
    id: 'backend', hue: 230,
    pitch: 'APIs, autenticação, filas e integrações com contratos claros.',
    capabilities: ['APIs REST, GraphQL e gRPC', 'Validação de entrada e autorização', 'Webhooks, filas e cache'],
    demo: { title: 'API simulada com limite de taxa', text: 'Envie requisições para uma API simulada no navegador, com validação de entrada e token bucket.' },
  },
  {
    id: 'database', hue: 190,
    pitch: 'Modelagem, desempenho de consultas, backup e retenção de dados.',
    capabilities: ['Modelagem relacional e documental', 'Ajuste de consultas e índices', 'Backup, replicação e retenção'],
    demo: { title: 'Índice contra varredura', text: 'Busca em 200 mil registros sintéticos com e sem índice ordenado, medida no seu aparelho.' },
  },
  {
    id: 'design', hue: 205,
    pitch: 'Design de interface, acessibilidade e sistemas visuais consistentes.',
    capabilities: ['Design system e tipografia', 'Acessibilidade WCAG 2.2', 'Pesquisa e testes de usabilidade'],
    demo: { title: 'Verificador de contraste WCAG', text: 'Escolha texto e fundo. A razão de contraste e os níveis AA e AAA são calculados.' },
  },
  {
    id: 'graphics', hue: 218,
    pitch: 'Three.js, shaders, materiais físicos e animação com orçamento de quadro.',
    capabilities: ['Cenas 3D com Three.js e WebGL', 'Shaders e materiais PBR', 'Animação cinematográfica e rolagem'],
    demo: { title: 'Material PBR ao vivo', text: 'Ajuste rugosidade, metal e transmissão de um material físico iluminado por ambiente.' },
  },
  {
    id: 'mobile', hue: 196,
    pitch: 'Apps Android, iOS e híbridos com desempenho, acessibilidade e privacidade.',
    capabilities: ['Android, iOS, Flutter e React Native', 'Notificações, links profundos e modo offline', 'Publicação nas lojas'],
    demo: { title: 'Diagnóstico do aparelho', text: 'Veja o que o seu navegador oferece: tela, toque, orientação, memória, rede e instalação como app.' },
  },
  {
    id: 'security', hue: 225,
    pitch: 'Segurança defensiva: modelagem de ameaças, cabeçalhos, segredos e cadeia de suprimentos.',
    capabilities: ['Modelagem de ameaças e auditoria', 'Prevenção de XSS, injeção e SSRF', 'Gestão de segredos e dependências'],
    demo: { title: 'Laboratório defensivo isolado', text: 'Compare saída escapada e não escapada, meça a força de uma senha e gere SHA-256, tudo local.' },
  },
  {
    id: 'cloud', hue: 208,
    pitch: 'Implantação, escalabilidade e custo sob controle.',
    capabilities: ['Contêineres, Kubernetes e infraestrutura como código', 'Autoescala e balanceamento', 'Custo e recuperação de desastres'],
    demo: { title: 'Simulador de autoescala', text: 'Uma carga sintética de 24 horas. Ajuste os limites e veja instâncias, utilização e requisições perdidas.' },
  },
  {
    id: 'communication', hue: 235,
    pitch: 'Chamadas, streaming e processamento de áudio e vídeo em tempo real.',
    capabilities: ['WebRTC, SFU e TURN', 'Streaming adaptativo e transcodificação', 'Processamento de voz'],
    demo: { title: 'Sintetizador e espectro', text: 'Gere um sinal com Web Audio e veja o espectro em tempo real. Nenhum microfone é usado.' },
  },
  {
    id: 'games', hue: 215,
    pitch: 'Mecânicas, física, entrada e desempenho para jogos e experiências.',
    capabilities: ['Game loop e física', 'Controles por teclado, toque e controle', 'Acessibilidade em jogos'],
    demo: { title: 'Órbita', text: 'Desvie dos fragmentos em órbita. Passo fixo de simulação, teclado ou toque, pausa a qualquer momento.' },
  },
  {
    id: 'automation', hue: 202,
    pitch: 'Fluxos automáticos com novas tentativas, monitoramento e aprovação humana.',
    capabilities: ['GitHub Actions, filas e agendamentos', 'Automação de navegador', 'Aprovação humana em etapas críticas'],
    demo: { title: 'Fluxo com aprovação', text: 'Execute um fluxo de cinco etapas com falha simulada, novas tentativas e uma etapa que espera a sua aprovação.' },
  },
  {
    id: 'quality', hue: 228,
    pitch: 'Testes automatizados, regressão visual e desempenho medido.',
    capabilities: ['Testes unitários, de API e ponta a ponta', 'Regressão visual e de desempenho', 'Testes de carga e de memória'],
    demo: { title: 'Testes ao vivo', text: 'Rode no seu navegador as mesmas verificações das bibliotecas deste site e acompanhe quadros por segundo e memória.' },
  },
  {
    id: 'delivery', hue: 210,
    pitch: 'Planejamento, fluxo de trabalho e publicação com previsibilidade.',
    capabilities: ['Kanban e Scrum', 'Previsão de entrega e riscos', 'Engenharia de releases'],
    demo: { title: 'Quadro e previsão', text: 'Mova tarefas entre colunas com limite de WIP e preveja a entrega por Monte Carlo.' },
  },
  {
    id: 'education', hue: 198,
    pitch: 'Cursos, avaliações e aprendizagem com evidência.',
    capabilities: ['Desenho de aulas e currículo', 'Avaliação e feedback formativo', 'Prática espaçada'],
    demo: { title: 'Quiz com prática espaçada', text: 'Perguntas sobre as tecnologias deste site. Acertos sobem de caixa (sistema de Leitner), com feedback imediato.' },
  },
  {
    id: 'marketing', hue: 220,
    pitch: 'SEO técnico, conteúdo e campanhas mensuráveis com consentimento.',
    capabilities: ['SEO técnico e dados estruturados', 'Estratégia de conteúdo e marca', 'Campanhas e atribuição'],
    demo: { title: 'Construtor de UTM e prévia', text: 'Monte um link de campanha validado e veja a prévia de compartilhamento.' },
  },
  {
    id: 'business', hue: 232,
    pitch: 'Processos, qualidade, conformidade e atendimento.',
    capabilities: ['Planejamento estratégico e processos', 'LGPD e conformidade', 'Satisfação de clientes'],
    demo: { title: 'Painel de NPS', text: 'Respostas sintéticas de pesquisa. Altere as notas e veja promotores, neutros, detratores e o NPS.' },
  },
  {
    id: 'data', hue: 192,
    pitch: 'Análise exploratória, estatística e qualidade de dados.',
    capabilities: ['Análise exploratória e estatística', 'Previsão e regressão', 'Pesquisa de mercado'],
    demo: { title: 'Análise de CSV local', text: 'Use os dados sintéticos ou envie um CSV. A análise roda no navegador e nada é enviado.' },
  },
  {
    id: 'finance', hue: 214,
    pitch: 'Fluxo de caixa, análise de investimentos e controles financeiros.',
    capabilities: ['Fluxo de caixa e orçamento', 'Análise de investimentos', 'Controles e fechamento'],
    demo: { title: 'Investimento e financiamento', text: 'Calcule VPL, TIR e payback, e compare tabelas Price e SAC. Valores de exemplo, sem recomendação financeira.' },
  },
];
