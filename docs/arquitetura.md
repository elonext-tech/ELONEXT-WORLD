# Arquitetura e decisões

## Visão geral

Site estático gerado pelo Vite, publicado no GitHub Pages. Não há servidor, banco de dados nem serviços de terceiros.

```
index.html, privacidade.html, 404.html   páginas (conteúdo estático completo)
src/main.js                               inicialização: modo, menu, intro, mundo, diálogo das regiões, rotas
src/world/                                universo 3D (Three.js) e shaders GLSL
src/demos/<departamento>.js               uma demonstração por região, carregada sob demanda
src/lib/                                  funções puras testadas (busca BM25, finanças, estatística, segurança...)
src/data/regions.js                       identidade, textos e skills usadas/demonstradas de cada região
src/data/labs.json                        números e listas exportados do AI-LABS (tools/sync_labs.py)
public/data/skills.json                   títulos e descrições curtas das 400 skills (roteador da região de IA)
tools/templates.mjs                       HTML gerado no build (cartões, rótulos, mapa leve, páginas de departamento)
tools/build_pages.mjs                     páginas de departamento, sitemap, version.json e versão do service worker
tests/unit, tests/e2e                     node:test e Playwright
```

## Decisões

**ADR-1 · Vite com JavaScript puro, sem framework de UI.** O conteúdo é majoritariamente estático e as demonstrações são pequenas. Um framework aumentaria o pacote inicial sem ganho. O builder `h()` em `src/ui/dom.js` grava texto só com `textContent`.

**ADR-2 · Conteúdo no HTML, 3D como melhoria progressiva.** Cartões, indicadores, rótulos e páginas de departamento são gerados no build (`tools/templates.mjs`). Sem JavaScript ou sem WebGL, todo o texto continua acessível e indexável.

**ADR-3 · WebGL 2 em vez de WebGPU.** O `WebGPURenderer` do Three.js ainda exige testes em mais aparelhos e mudaria os materiais personalizados para TSL. O site detecta e informa se o navegador tem WebGPU, mas renderiza com WebGL 2, que funciona em Android, iOS e computadores.

**ADR-4 · Três níveis de renderização.** `high` (ponteiro fino, sem movimento reduzido): pixel ratio até 2, transmissão física no núcleo, 2.600 partículas. `medium` (toque ou movimento reduzido): pixel ratio até 1,25, sem transmissão, 1.100 partículas. `lite`: sem WebGL. Durante a execução, a cada 90 quadros o percentil 90 do tempo de quadro é medido e o pixel ratio cai 0,5 quando passa de 30 ms. Perda de contexto WebGL muda para o modo leve.

**ADR-5 · Rótulos das regiões como botões reais.** Os 20 rótulos são `<button>` posicionados sobre a cena pela projeção de câmera. Isso dá navegação por Tab, nomes acessíveis e foco visível sem um leitor de cena 3D separado. A projeção só roda quando a seção do universo está visível.

**ADR-6 · Carregamento sob demanda.** O pacote inicial tem o CSS, o `main.js` e os dados do AI-LABS. Three.js, GSAP e o mundo carregam depois da primeira pintura; cada demonstração é um módulo separado (`import.meta.glob`). O índice das skills (127 KB sem compressão) só é baixado ao abrir a região de IA.

**ADR-7 · Renderização pausada fora da tela.** O laço para quando a seção de conteúdo cobre a tela, quando a aba fica oculta e quando nenhuma região está aberta.

**ADR-8 · Dados do AI-LABS por exportação, não por cópia.** `tools/sync_labs.py` lê um clone local do AI-LABS e grava só metadados públicos, com o commit de origem. Nenhuma skill, instrução de agente ou código de orquestração entra neste repositório.

**ADR-9 · Hospedagem gratuita.** GitHub Pages via Actions. Sem domínio próprio, CDN pago ou analytics.

## Limitações conhecidas

- Cabeçalhos HTTP não são configuráveis no GitHub Pages: a CSP vai em `<meta>` e `frame-ancestors`, HSTS e `X-Content-Type-Options` dependem do GitHub.
- A interface está em português do Brasil; só o README tem versão em inglês.
- O desempenho do 3D foi medido em navegador sem GPU (renderização por software). Medições em aparelhos reais estão pendentes.
