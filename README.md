<p align="center"><img src="public/logo.svg" alt="EloNext" width="64" height="64"></p>

# EloNext World

Universo digital interativo da EloNext Tech. Cada uma das 20 regiões representa um departamento do [EloNext AI-LABS](https://github.com/elonext-tech/AI-LABS) e traz uma demonstração que funciona no navegador.

- **Site:** https://elonext-tech.github.io/ELONEXT-WORLD/ (depois que o GitHub Pages for ativado, veja [Publicação](#publicação))
- **Dados:** catálogo do AI-LABS no commit registrado em `src/data/labs.json`
- **Licença:** MIT para o código; nome e logotipo EloNext não são licenciados

## O que tem

| Parte | Descrição |
|---|---|
| Universo 3D | Three.js com núcleo de vidro, 20 cristais com materiais físicos (PBR), shaders próprios de céu, poeira e conexões, voos de câmera com GSAP e rolagem cinematográfica |
| 20 regiões | Capacidades, agentes (planejador, executor, auditor), as 20 skills do departamento e uma demonstração |
| 20 demonstrações | Roteador BM25 das 400 skills, grafo de módulos, lista virtual de 100 mil linhas, API simulada com limite de taxa, índice contra varredura, contraste WCAG, material PBR, diagnóstico do aparelho, laboratório XSS isolado, autoescala, Web Audio, jogo com passo fixo, fluxo com aprovação humana, testes ao vivo, Kanban com Monte Carlo, quiz de Leitner, UTM e Open Graph, NPS, análise de CSV, VPL/TIR e Price contra SAC |
| Conteúdo | Início, sobre, universo, departamentos, serviços, projetos, demonstrações, laboratório, tecnologias, indicadores verificáveis, portfólio, documentação, contato, privacidade e 20 páginas estáticas de departamento |
| Modo leve | Sem WebGL ou por escolha: mapa 2D com o mesmo conteúdo e as mesmas demonstrações |

Dados sintéticos são identificados na interface. Nenhuma simulação é apresentada como serviço em produção.

## Comandos

Requer Node.js 20 ou mais recente.

```bash
npm ci                 # dependências travadas no package-lock.json
npm run dev            # servidor local de desenvolvimento
npm test               # testes unitários (node:test)
npm run build          # build de produção em dist/ + páginas de departamento e sitemap
npm run test:e2e       # testes ponta a ponta com Playwright (depois do build)
BROWSERS=chromium,firefox,webkit npm run test:e2e
npm run coverage:matrix  # regenera docs/matriz-cobertura.md
```

Para atualizar os números do AI-LABS, com um clone local dele:

```bash
python3 tools/sync_labs.py ../AI-LABS            # rápido
python3 tools/sync_labs.py ../AI-LABS --quality  # inclui a nota 7.0 (cerca de 3 minutos)
npm run coverage:matrix
```

O script exporta só metadados públicos (nomes, títulos, primeira frase da descrição, contagens). Procedimentos das skills, instruções dos agentes e a orquestração não são copiados.

## Publicação

O workflow `.github/workflows/pages.yml` publica `dist/` no GitHub Pages a cada push na `main`. Para ativar:

1. O repositório precisa ser público (o Pages em repositório privado exige plano pago).
2. Em **Settings → Pages**, escolha **Source: GitHub Actions**.
3. Rode o workflow **Publicar no GitHub Pages** (aba Actions) ou faça um push na `main`.

O CI (`ci.yml`) roda auditoria de dependências, testes unitários, build e a suíte ponta a ponta em Chromium, Firefox e WebKit, e guarda capturas e métricas como artefato.

## Documentação

- [Arquitetura e decisões](docs/arquitetura.md)
- [Testes e evidências](docs/testes.md)
- [Segurança](docs/seguranca.md)
- [Matriz de cobertura das skills](docs/matriz-cobertura.md)
- [Registro de progresso](docs/progress.md)
- [Changelog](CHANGELOG.md) · [Avisos de terceiros](THIRD_PARTY_NOTICES.md)

---

## English

EloNext World is the interactive showcase of EloNext Tech: a Three.js universe with one region per EloNext AI-LABS department, each with a working in-browser demo, verifiable indicators read from the AI-LABS catalog, a light 2D mode, and static department pages for search engines. Build with `npm ci && npm run build`; test with `npm test` and `npm run test:e2e`. Deployment to GitHub Pages runs from `.github/workflows/pages.yml` once the repository is public and Pages uses the GitHub Actions source. The interface is in Brazilian Portuguese.

Desenvolvido por EloNext.
