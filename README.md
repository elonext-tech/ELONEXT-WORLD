<p align="center"><img src="public/logo.svg" alt="EloNext" width="64" height="64"></p>

# EloNext World

<!-- elonext-badges:start -->
[![EloNext Tech](https://img.shields.io/badge/ELONEXT-TECH-111827?style=for-the-badge&logo=github&logoColor=white)](https://github.com/elonext-tech)
[![Linguagem](https://img.shields.io/github/languages/top/elonext-tech/ELONEXT-WORLD?style=for-the-badge&color=2563EB&label=Linguagem)](https://github.com/elonext-tech/ELONEXT-WORLD/search?type=code)
[![Último commit](https://img.shields.io/github/last-commit/elonext-tech/ELONEXT-WORLD/main?style=for-the-badge&color=EA580C&label=%C3%9Altimo%20commit)](https://github.com/elonext-tech/ELONEXT-WORLD/commits/main/)
[![Tamanho](https://img.shields.io/github/repo-size/elonext-tech/ELONEXT-WORLD?style=for-the-badge&color=111827&label=Tamanho)](https://github.com/elonext-tech/ELONEXT-WORLD)
<!-- elonext-badges:end -->

<!-- elonext-navigation:start -->
[Site](https://elonext-tech.github.io/ELONEXT-WORLD/) · [Publicação](#publicação) · [Documentação](#documentação)
<!-- elonext-navigation:end -->


Site institucional da EloNext Tech: apresentação da empresa, soluções, as 20 áreas de atuação (os departamentos do [EloNext AI-LABS](https://github.com/elonext-tech/AI-LABS)), projetos e contato. As demonstrações técnicas ficam numa área separada, em `/demonstracoes/`.

- **Site:** https://elonext-tech.github.io/ELONEXT-WORLD/ (depois que o GitHub Pages for ativado, veja [Publicação](#publicação))
- **Dados:** catálogo do AI-LABS no commit registrado em `src/data/labs.json`
- **Licença:** MIT para o código; nome e logotipo EloNext não são licenciados

## O que tem

| Parte | Descrição |
|---|---|
| Página inicial | Início, Sobre a EloNext, Soluções, Áreas de atuação, Projetos e Contato. Um único elemento 3D: o logotipo em vidro, que aparece primeiro como imagem e só carrega a cena Three.js depois da primeira interação, em aparelhos com WebGL e sem preferência por movimento reduzido |
| Áreas de atuação | 20 páginas estáticas, uma por área, legíveis sem JavaScript |
| Demonstrações técnicas | `/demonstracoes/`: roteador BM25 das skills, grafo de módulos, lista virtual de 100 mil linhas, API simulada com limite de taxa, índice contra varredura, contraste WCAG, material PBR, diagnóstico do aparelho, laboratório XSS isolado, autoescala, Web Audio, jogo com passo fixo, fluxo com aprovação humana, testes ao vivo, Kanban com Monte Carlo, quiz de Leitner, UTM e Open Graph, NPS, análise de CSV, VPL/TIR e Price contra SAC |
| Endereços antigos | `/universo/`, `/conceito-a/`, `/conceito-b/` e `#regiao/<id>` redirecionam para as páginas atuais |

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

EloNext World is the institutional site of EloNext Tech: a minimal home page (about, solutions, the 20 areas, projects, contact) whose only 3D element is the glass logo, loaded after the first interaction over a still poster; static pages for each area; and a separate technical area with one in-browser demo per EloNext AI-LABS department. Figures come from the public AI-LABS catalog. Build with `npm ci && npm run build`; test with `npm test` and `npm run test:e2e`. Deployment to GitHub Pages runs from `.github/workflows/pages.yml` once the repository is public and Pages uses the GitHub Actions source. The interface is in Brazilian Portuguese.

Desenvolvido por EloNext.
