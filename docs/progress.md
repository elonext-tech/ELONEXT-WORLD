# Registro de progresso · Progress log

Registro público de continuidade entre agentes. Sem credenciais, dados de clientes ou instruções privadas.

## Objetivo

Vitrine oficial da EloNext Tech: universo 3D com os 20 departamentos do EloNext AI-LABS, demonstrações funcionais, conteúdo institucional, indicadores verificáveis, testes reais e publicação gratuita no GitHub Pages.

## Estado atual

- Atualizado em 2026-12-15 por Claude (Opus 5.5).
- Versão 1.0.0. Dados do AI-LABS no commit registrado em `src/data/labs.json`.
- Feito: universo 3D, 20 regiões e 20 demonstrações, conteúdo institucional, páginas de departamento, PWA, SEO, modo leve, testes unitários e ponta a ponta, CI e workflow do Pages, matriz de cobertura, auditoria por quatro perfis de auditor do AI-LABS com todos os achados corrigidos.

## Decisões

- Arquitetura e ADRs em [arquitetura.md](arquitetura.md).
- Repositório criado como privado (o ambiente de criação só permite privado). Publicação no Pages depende de o mantenedor tornar o repositório público e escolher a fonte GitHub Actions.

## Pendências

1. Mantenedor: tornar o repositório público e ativar o Pages (Settings → Pages → Source: GitHub Actions).
2. Medir FPS e memória em aparelhos reais (Android de entrada, iPhone, notebook sem GPU dedicada); as medições atuais usam renderização por software.
3. Testes com leitor de tela (NVDA, VoiceOver) e com pessoas.
4. Revisão jurídica da política de privacidade.
5. Versão em inglês da interface.
6. Confirmar no Firefox e no WebKit pelo CI (localmente só o Chromium estava instalado).

## Próxima ação

Depois do merge e da ativação do Pages, conferir o site publicado, rodar `BROWSERS=chromium,firefox,webkit npm run test:e2e` contra o build e registrar os resultados em [testes.md](testes.md).
