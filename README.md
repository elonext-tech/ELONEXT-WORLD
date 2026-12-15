<p align="center"><img src="public/logo.svg" alt="EloNext" width="64" height="64"></p>

# EloNext World

Universo digital interativo da EloNext Tech. Cada uma das 20 regiões representa um departamento do [EloNext AI-LABS](https://github.com/elonext-tech/AI-LABS) e traz uma demonstração que funciona no navegador.

- **Site:** https://elonext-tech.github.io/ELONEXT-WORLD/ (depois que o GitHub Pages for ativado, veja [Publicação](#publicação))
- **Dados:** catálogo do AI-LABS no commit registrado em `src/data/labs.json`
- **Licença:** MIT para o código; nome e logotipo EloNext não são licenciados

## O que tem

| Parte | Descrição |
|---|---|
| Página inicial | Apresentação da EloNext com o logotipo em vidro 3D, linhas de solução, universo navegável, processo de trabalho, projetos com objetivo, solução, tecnologia e resultado, diferenciais, departamentos e contato |
| Universo 3D | Three.js com o núcleo do AI-LABS e 20 departamentos, cada um com emblema próprio, cristais das skills, faróis dos agentes e anéis dos perfis sob demanda; iluminação de estúdio gerada no navegador; versão em tela cheia em `/universo/` |
| 20 demonstrações | Roteador BM25 das 400 skills, grafo de módulos, lista virtual de 100 mil linhas, API simulada com limite de taxa, índice contra varredura, contraste WCAG, material PBR, diagnóstico do aparelho, laboratório XSS isolado, autoescala, Web Audio, jogo com passo fixo, fluxo com aprovação humana, testes ao vivo, Kanban com Monte Carlo, quiz de Leitner, UTM e Open Graph, NPS, análise de CSV, VPL/TIR e Price contra SAC |
| Páginas estáticas | 20 páginas de departamento, privacidade e 404, legíveis sem JavaScript |
| Modo leve | Sem WebGL ou por escolha: o mesmo conteúdo e as mesmas demonstrações, sem a cena 3D |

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
```

Para atualizar os números do AI-LABS, com um clone local dele:

```bash
python3 tools/sync_labs.py ../AI-LABS
```

O script exporta só metadados públicos (nomes, títulos, primeira frase da descrição, contagens). Notas de qualidade, auditorias, resultados de testes, procedimentos das skills, instruções dos agentes e a orquestração não são copiados.

## Publicação

O workflow `.github/workflows/pages.yml` publica `dist/` no GitHub Pages a cada push na `main`. Para ativar:

1. O repositório precisa ser público (o Pages em repositório privado exige plano pago).
2. Em **Settings → Pages**, escolha **Source: GitHub Actions**.
3. Rode o workflow **Publicar no GitHub Pages** (aba Actions) ou faça um push na `main`.

O CI (`ci.yml`) roda auditoria de dependências, testes unitários, build e a suíte ponta a ponta em Chromium, Firefox e WebKit.

## Documentação

- [Arquitetura e decisões](docs/arquitetura.md)
- [Testes](docs/testes.md)
- [Segurança](docs/seguranca.md)
- [Changelog](CHANGELOG.md) · [Avisos de terceiros](THIRD_PARTY_NOTICES.md)

---

## English

EloNext World is the showcase of EloNext Tech: a cinematic home page with a 3D glass mark, solutions, projects and an embedded Three.js universe with one district per EloNext AI-LABS department, each with a working in-browser demo, figures read from the public AI-LABS catalog, a light mode without WebGL, and static department pages for search engines. Build with `npm ci && npm run build`; test with `npm test` and `npm run test:e2e`. Deployment to GitHub Pages runs from `.github/workflows/pages.yml` once the repository is public and Pages uses the GitHub Actions source. The interface is in Brazilian Portuguese.

Desenvolvido por EloNext.
