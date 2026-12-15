# Arquitetura e decisões

## Visão geral

Site estático gerado pelo Vite, publicado no GitHub Pages. Não há servidor, banco de dados nem serviços de terceiros.

```
index.html, privacidade.html, 404.html   páginas (conteúdo estático completo)
demonstracoes/index.html                  área técnica com as 20 demonstrações
src/main.js                               página inicial: menu, revelação ao rolar, logotipo 3D sob demanda
src/demos-page.js                         área técnica: diálogo das demonstrações e rotas #regiao/<id>
src/scenes/mark.js, studio.js             logotipo em vidro (Three.js) e ambiente de estúdio
src/demos/<departamento>.js               uma demonstração por área, carregada sob demanda
src/lib/                                  funções puras testadas (busca BM25, finanças, estatística, segurança...)
src/data/                                 áreas, soluções, projetos e números do AI-LABS (tools/sync_labs.py)
public/data/skills.json                   títulos e descrições curtas das skills (roteador)
public/universo, conceito-a, conceito-b   redirecionamentos dos endereços antigos
tools/templates.mjs                       HTML gerado no build (soluções, áreas, projetos, páginas das áreas)
tools/build_pages.mjs                     páginas das áreas, sitemap, version.json e versão do service worker
tests/unit, tests/e2e                     node:test e Playwright
```

## Decisões

**ADR-1 · Vite com JavaScript puro, sem framework de UI.** O conteúdo é majoritariamente estático e as demonstrações são pequenas. Um framework aumentaria o pacote inicial sem ganho. O builder `h()` em `src/ui/dom.js` grava texto só com `textContent`.

**ADR-2 · Conteúdo no HTML, 3D como melhoria progressiva.** Soluções, áreas, projetos e páginas das áreas são gerados no build (`tools/templates.mjs`). Sem JavaScript ou sem WebGL, todo o texto continua acessível e indexável.

**ADR-3 · Um único elemento 3D (3.0).** A página institucional tem só o logotipo em vidro. O universo navegável e os conceitos A e B foram retirados: pesavam no carregamento e tiravam o foco da apresentação. As demonstrações continuam numa área técnica separada.

**ADR-4 · Imagem primeiro, cena depois da interação.** A página abre com uma imagem renderizada da mesma cena (`public/projetos/hero-poster*.jpg`). O Three.js só é baixado depois do primeiro movimento, toque, rolagem ou tecla com o topo da página visível, em aparelhos com WebGL, sem movimento reduzido e sem economia de dados. Assim o texto e a imagem aparecem de imediato e quem não interage não paga o custo do 3D. Ferramentas de medição automática que não interagem com a página veem só a primeira visita, sem o 3D.

**ADR-5 · Vidro com refração real.** Material físico com transmissão (uma passagem extra), resolução de transmissão reduzida em telas de toque e pixel ratio limitado (1,75 com mouse, 1,25 com toque). A cada 90 quadros o percentil 90 do tempo de quadro é medido e o pixel ratio cai quando passa de 30 ms. Perda de contexto volta para a imagem estática.

**ADR-6 · Carregamento sob demanda.** A página inicial carrega só o CSS e um script de cerca de 3 KB. O CSS e o código das demonstrações só são baixados na área técnica; cada demonstração é um módulo separado (`import.meta.glob`).

**ADR-7 · Renderização pausada fora da tela.** O laço do logotipo para quando o topo da página sai da tela e quando a aba fica oculta.

**ADR-8 · Dados do AI-LABS por exportação, não por cópia.** `tools/sync_labs.py` lê um clone local do AI-LABS e grava só metadados públicos, com o commit de origem. Nenhuma skill, instrução de agente ou código de orquestração entra neste repositório.

**ADR-9 · Hospedagem gratuita.** GitHub Pages via Actions. Sem domínio próprio, CDN pago ou analytics.

## Limitações conhecidas

- Cabeçalhos HTTP não são configuráveis no GitHub Pages: a CSP vai em `<meta>` e `frame-ancestors`, HSTS e `X-Content-Type-Options` dependem do GitHub.
- A interface está em português do Brasil; só o README tem versão em inglês.
- O desempenho do 3D foi medido em navegador sem GPU (renderização por software). Medições em aparelhos reais estão pendentes.
