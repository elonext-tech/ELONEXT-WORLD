# Registro de progresso · Progress log

Registro público de continuidade entre agentes. Sem credenciais, dados de clientes ou instruções privadas.

## Objetivo

Vitrine oficial da EloNext Tech: universo 3D com os 20 departamentos do EloNext AI-LABS, demonstrações funcionais, conteúdo institucional, indicadores verificáveis, testes reais e publicação gratuita no GitHub Pages.

## Estado atual

- Atualizado em 2026-12-15 por Claude (Opus 5.5).
- Versão 1.1.0. Dados do AI-LABS no commit registrado em `src/data/labs.json`.
- Feito: universo 3D, 20 regiões e 20 demonstrações, conteúdo institucional, páginas de departamento, PWA, SEO, modo leve, testes unitários e ponta a ponta, CI e workflow do Pages, matriz de cobertura, auditoria por quatro perfis de auditor do AI-LABS com todos os achados corrigidos.

- 1.1.0: prévias `/conceito-a/` (Digital Universe) e `/conceito-b/` (Cinematic Experience), sem substituir a página principal. A comparação está em [conceitos.md](conceitos.md), e o uso do AI-LABS em [ai-labs-usage.json](ai-labs-usage.json).

## Decisões

- Arquitetura e ADRs em [arquitetura.md](arquitetura.md).
- Repositório criado como privado (o ambiente de criação só permite privado). Publicação no Pages depende de o mantenedor tornar o repositório público e escolher a fonte GitHub Actions.

## Pendências

1. Mantenedor: escolher entre os conceitos A e B. Só depois o design principal é substituído.
1. Mantenedor: trocar Settings → Pages → Source para GitHub Actions. Enquanto estiver em "Deploy from a branch", cada push no `main` republica os arquivos crus. A solução provisória é disparar o workflow `pages.yml` depois do merge.
2. Medir FPS e memória em aparelhos reais (Android de entrada, iPhone, notebook sem GPU dedicada); as medições atuais usam renderização por software.
3. Testes com leitor de tela (NVDA, VoiceOver) e com pessoas.
4. Revisão jurídica da política de privacidade.
5. Versão em inglês da interface.
6. Confirmar no Firefox e no WebKit pelo CI (localmente só o Chromium estava instalado).

7. Desempenho do Lighthouse abaixo de 90 sem GPU. Medir em aparelhos reais e reduzir o JavaScript inicial (three.js separado do texto).

## Próxima ação

Depois do merge e da ativação do Pages, conferir o site publicado, rodar `BROWSERS=chromium,firefox,webkit npm run test:e2e` contra o build e registrar os resultados em [testes.md](testes.md).
