# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [Não publicado]

### Alterado
- Selos informativos do README, com metadados públicos atualizados pelo GitHub e identidade visual EloNext.
- Cabeçalho documental alinhado à marca existente, com navegação rápida e selos verificáveis.


## [3.0.0] - 2026-12-15

### Alterado
- Página inicial simplificada para seis seções: Início, Sobre a EloNext, Soluções, Áreas de atuação, Projetos e Contato. Textos reescritos em linguagem institucional.
- O único elemento 3D é o logotipo em vidro, agora com refração real. A página abre com uma imagem da mesma cena (versões para computador e celular) e a cena só é carregada depois da primeira interação, em aparelhos com WebGL e sem movimento reduzido.
- Projetos com nome, imagem, descrição curta e um botão, sob o título "Projetos e soluções".
- As 20 áreas aparecem como índice simples, com link para a página de cada uma. As páginas das áreas ficaram mais curtas: descrição, capacidades e demonstração.
- O CSS e o código das demonstrações só são baixados na área técnica; o service worker guarda só os arquivos da página inicial.

### Adicionado
- Área técnica em `/demonstracoes/` com as 20 demonstrações, que saíram da página comercial.
- Redirecionamentos de `/universo/`, `/conceito-a/`, `/conceito-b/` e dos endereços `#regiao/<id>`.
- Testes ponta a ponta para a nova estrutura: seis seções, projetos sem a estrutura antiga, área técnica, redirecionamentos, nenhum 3D antes da interação e orçamento de tamanho da primeira visita.

### Removido
- Universo 3D navegável, conceitos A e B, cristais e demais estruturas geométricas, processo de trabalho, diferenciais, botão de modo leve e a dependência `gsap`.
- Imagens de teste antigas (`public/portfolio`) e renderizações do universo.

## [2.0.0] - 2026-12-15

### Alterado
- Nova página inicial comercial: logotipo em vidro 3D com iluminação de estúdio gerada no navegador, cinco linhas de solução, universo navegável incorporado, processo de trabalho, projetos, diferenciais, sobre, tecnologias, departamentos e contato.
- Universo 3D: cada departamento tem uma estrutura própria (núcleo de processamento, módulos, telas, rack de servidores, discos, lente, dispositivos, escudo, nuvem, laboratório, quadro de planejamento, livro, farol, edifício, barras, moedas e outras), núcleo de vidro facetado e controles que não prendem a rolagem da página. Versão em tela cheia em `/universo/`.
- Projetos com problema, objetivo, solução, tecnologia, resultado e link, ilustrados com imagens renderizadas da própria cena em vez de capturas de teste.
- Código reorganizado em `src/scenes`, `src/ui`, `src/data`, `src/styles` e `src/previews`.

### Removido
- Registros internos do repositório público e do site publicado: resultados de testes, notas de qualidade, achados de auditoria, matriz de uso das skills, planos do orquestrador e registro de continuidade. Eles ficam no repositório privado da EloNext. O histórico do Git continua intacto.
- Campos `quality7`, `testing_lab` e de auditoria em `src/data/labs.json`.

### Adicionado
- Teste da camada pública (`tests/unit/public-layer.test.mjs`): impede que registros internos voltem ao repositório ou ao build.
- O workflow de publicação espera o build legado do Pages terminar antes de publicar `dist/`.
- Testes ponta a ponta para a nova página: soluções, projetos, atlas, universo em tela cheia, sete larguras de 320 a 1920 px e as prévias.
- Teclado no universo: Enter abre o departamento focado, as setas continuam navegando no universo em tela cheia, e uma região viva anuncia o destino.

### Corrigido
- Texto do universo em tela cheia sobre a cena 3D: agora tem fundo próprio e contraste legível.
- Menu móvel: o foco vai para o primeiro link e o conteúdo atrás fica inerte.
- Página 404 e páginas de departamento com a mesma identidade da página inicial.
- Workflows com permissões por job e sem credenciais persistidas no checkout.

## [1.1.0] - 2026-12-15

### Adicionado
- Prévia do Conceito A, EloNext Digital Universe (`/conceito-a/`). É um universo navegável com o núcleo do AI-LABS e 20 distritos:
  - 400 cristais (skills), 60 faróis (agentes), 40 anéis (perfis temporários) e 6 satélites (funções centrais), desenhados em lotes instanciados.
  - Atlas acessível com busca local, painel do núcleo com o Testing Lab, e seletor de qualidade.
  - Modo leve sem WebGL.
- Prévia do Conceito B, EloNext Cinematic Experience (`/conceito-b/`):
  - Rolagem cinematográfica com GSAP ScrollTrigger e o logotipo em vidro 3D.
  - 20 capítulos de departamento, projetos, e alternativa sem WebGL.
- Painel de departamento comum às prévias, com selos que separam o que está no catálogo, o que é simulação com dados sintéticos e o que é validado por teste automatizado. Os selos aparecem só com evidência.
- `docs/ai-labs-usage.json` registra as skills e os agentes do AI-LABS usados em cada tarefa, com o resultado. As saídas do orquestrador mestre ficam em `docs/orquestracao/`.
- Testes ponta a ponta das prévias:
  - Carga e métricas.
  - Teclado e busca.
  - Diálogos.
  - Larguras de 320 a 1920 px.
  - axe-core.
  - Alternativa sem WebGL.
  - CSP.
- Testes unitários que ligam os selos às evidências.
- `tools/sync_labs.py` exporta os perfis temporários e o resultado das suítes do Testing Lab.

### Corrigido
- Demonstrações que buscam arquivos (roteador de skills, Open Graph) funcionam também em páginas de subpasta (`siteUrl`).

## [1.0.0] - 2026-12-15

### Adicionado
- Universo 3D com Three.js: núcleo, 20 regiões com materiais PBR, shaders de céu, poeira e conexões, rótulos acessíveis por teclado, voos de câmera e rolagem cinematográfica.
- Introdução opcional (pular com botão ou Esc, desligada com movimento reduzido).
- Modo leve automático (sem WebGL, pouca memória, economia de dados) ou manual.
- 20 demonstrações funcionais, uma por departamento, carregadas sob demanda.
- Conteúdo institucional, indicadores verificáveis do AI-LABS e 20 páginas estáticas de departamento.
- PWA (manifesto e service worker), sitemap, Open Graph, dados estruturados e política de privacidade.
- Testes unitários, suíte ponta a ponta (navegação, demonstrações, teclado, responsividade, axe-core, modo leve, segurança, gráficos, desempenho, rede lenta, offline e aparelhos móveis), CI e publicação no GitHub Pages.
- Matriz de cobertura das 400 skills do AI-LABS.
