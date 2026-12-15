# Testes · Testing

Como rodar e o que a suíte cobre. Os resultados de cada execução, as medições e os relatórios de auditoria são registros internos e não ficam neste repositório.

## Como rodar

```bash
npm test                                   # unitários (node:test)
npm run build && npm run test:e2e          # ponta a ponta (Chromium)
BROWSERS=chromium,firefox,webkit npm run test:e2e
```

A suíte ponta a ponta serve `dist/` em `/ELONEXT-WORLD/`, o mesmo caminho do GitHub Pages. O CI roda tudo em Chromium, Firefox e WebKit a cada pull request.

## O que é verificado

| Área | Verificação |
|---|---|
| Navegação | Página inicial com as seis seções, área técnica, privacidade, 404 e páginas das áreas sem erros de console, sem requisições externas e sem variáveis de template expostas; links internos e âncoras válidos; endereços antigos redirecionados |
| Demonstrações | As 20 demonstrações abrem pelo diálogo da área técnica e pelo endereço `#regiao/<id>`; o resultado de cada demonstração marcada como validada é conferido |
| Logotipo 3D | Nada de 3D é baixado antes da interação; depois dela, a cena renderiza quadros não vazios e pausa fora da tela |
| Acessibilidade | axe-core (WCAG 2.0, 2.1 e 2.2, níveis A e AA) na página inicial (com e sem 3D), na área técnica, no diálogo e numa página de área; teclado e retorno de foco |
| Responsividade | Larguras de 320 a 1920 px sem rolagem horizontal; menu móvel; emulação de iPhone e Pixel com toque |
| Compatibilidade | Sem WebGL ou com movimento reduzido, a imagem estática fica no lugar do 3D, com o mesmo conteúdo |
| Segurança | CSP estrita, nenhum script inline executável, varredura de segredos no build, `npm audit` |
| Camada pública | Nenhum registro interno (resultados de testes, notas de qualidade, auditorias, planos) no repositório publicado nem no build |
| PWA | Manifesto válido e recarga offline depois da primeira visita |

## Limites conhecidos

- O logotipo 3D usa WebGL. Sem WebGL, a página mostra a imagem estática da mesma cena.
- As medições automáticas rodam sem GPU. Desempenho em aparelhos reais depende da placa de vídeo e do navegador.
