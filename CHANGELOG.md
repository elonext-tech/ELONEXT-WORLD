# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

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
