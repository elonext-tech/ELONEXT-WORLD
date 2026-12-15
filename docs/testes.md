# Testes e evidências

## Como rodar

```bash
npm test                                   # unitários
npm run build && npm run test:e2e          # ponta a ponta (Chromium)
BROWSERS=chromium,firefox,webkit npm run test:e2e
```

A suíte serve `dist/` em `/ELONEXT-WORLD/` (o mesmo caminho do GitHub Pages) e grava `test-results/report.json`, `test-results/summary.md` e capturas de tela. O CI guarda essa pasta como artefato.

## Resultado registrado (2026-12-15, Chromium 1.63 headless, sem GPU)

**Unitários:** 14/14 (`node --test`): busca BM25 e roteamento, ordenação topológica, contraste WCAG, escape de HTML, URLs seguras, força de senha, SHA-256, token bucket, estatística, CSV, VPL, TIR, payback, Price, SAC, autoescala, Monte Carlo, Leitner, NPS, UTM, índice contra varredura, fluxo com novas tentativas e aprovação, consistência dos dados das 20 regiões.

**Ponta a ponta:** 17/17.

| Tipo pedido | Teste | Resultado |
|---|---|---|
| Navegação | Home sem erros de console e sem requisições externas; 22 links internos e todas as âncoras | ok |
| Funcionalidade | As 20 regiões abrem, montam a demonstração, mudam o endereço e fecham com Esc devolvendo o foco | ok |
| Funcionalidade | Resultado correto de cada demonstração (roteador, ciclo, lista virtual, 201 e 429 da API, índice 277× mais rápido que a varredura neste teste, contraste, escape, autoescala, jogo, aprovação humana, testes ao vivo, limite de WIP, quiz, UTM, NPS, regressão, VPL e SAC, diagnóstico, áudio) | ok |
| Acessibilidade | axe-core WCAG 2.0/2.1/2.2 A e AA: 0 violações na home (3D e leve), no diálogo, na privacidade e numa página de departamento; teclado: link de pular, rótulos das regiões e foco no diálogo | ok |
| Responsividade | 360×740, 768×1024 e 1440×900 sem rolagem horizontal, diálogo dentro da tela, menu móvel | ok |
| Mobile | Emulação de iPhone 13 e Pixel 7 com toque no jogo | ok |
| Compatibilidade | Sem WebGL: modo leve automático com o mesmo conteúdo | ok |
| Segurança | CSP estrita em 4 tipos de página, nenhum script inline executável, varredura de segredos em 63 arquivos do build, `npm audit` sem vulnerabilidades | ok |
| Gráficos | Quadro do universo não vazio: 88 draw calls, 53.670 triângulos, 2.600 partículas | ok |
| Regressão de memória | 3 ciclos de abrir e fechar a região 3D: geometrias 67→67, texturas 4→4 | ok |
| Carregamento | DOMContentLoaded 154 ms e load 156 ms locais; 9 requisições, 854 KB de JS sem compressão (Three.js é a maior parte) | ok |
| Rede lenta | 1,6 Mbps, 150 ms de latência e CPU 4× mais lenta: título visível em 1.130 ms, LCP 952 ms | ok |
| PWA | Manifesto válido e recarga offline depois da primeira visita | ok |

**FPS e memória:** 7 FPS (p95 167 ms por quadro) e 15 MB de heap JS no Chromium headless com renderização por software (SwiftShader, sem GPU). Esse número é um piso do ambiente de teste, não uma medição de aparelho. O universo reduz a resolução sozinho quando o p90 do quadro passa de 30 ms.

## Auditoria independente (perfis de auditor do AI-LABS)

Quatro perfis do AI-LABS revisaram o código só por leitura, sem participar da implementação: `graphics_auditor`, `frontend_auditor`, `udp_security` e `udp_accessibility`. Foram 24 achados, nenhum crítico. Todos foram corrigidos antes do PR; a suíte acima foi rodada depois das correções.

Principais correções:
- Rotas: `popstate` e `hashchange` abriam a região duas vezes e vazavam a demonstração anterior. Agora há um token por abertura e o encerramento acontece no evento `close` do diálogo.
- Mundo 3D: inicialização duplicada protegida; contexto WebGL das demonstrações liberado com `forceContextLoss`; perda de contexto leva ao modo leve; giro de câmera pelo menor ângulo; tweens encerrados antes de novos; ouvintes removidos com `AbortController`; projeção dos rótulos só quando visíveis.
- Shaders: `pow` com base negativa trocado por multiplicação; alfa aplicado uma só vez no blending aditivo.
- Acessibilidade: contraste do botão principal ajustado para 4,5:1 ou mais; o HUD do jogo não anuncia mais 60 vezes por segundo; conteúdo inerte durante a introdução; foco no título ao trocar de região.
- Robustez: `localStorage` e `sessionStorage` bloqueados não quebram mais o site; o service worker só guarda respostas `ok` e sem query string.

## Prévias dos conceitos A e B (1.1.0)

Suíte local no Chromium: 23 de 23 aprovados, contando os 6 testes novos das prévias. Firefox e WebKit rodam no CI do PR.

| Teste | O que verifica | Resultado |
|---|---|---|
| Carga e medição | Sem erros de console nem requisições externas. O conceito A desenha 400 skills, 60 agentes e 40 perfis. O conceito B tem 20 capítulos. O quadro não fica vazio. | ok |
| Conceito A: atlas | Painel do núcleo, Esc devolve o foco, setas no atlas, `#regiao/<id>`, busca "pbr-materials" deixa 1 destino | ok |
| Conceito B: diálogo | A demonstração de finanças monta, 20 skills e selos com evidência, Esc devolve o foco ao botão | ok |
| Larguras | 320, 390, 768, 1024, 1440 e 1920 px sem rolagem horizontal | ok |
| axe-core | As duas prévias e os painéis abertos, sem violações sérias ou críticas | ok (a primeira rodada achou contraste nos capítulos inativos do B, corrigido) |
| Sem WebGL | As duas prévias mudam para o modo leve com todo o conteúdo | ok |
| CSP e links | As prévias entram na checagem de CSP e de links internos | ok |

Lighthouse 12 rodou localmente (Chromium sem GPU, servidor sem compressão). Acessibilidade e boas práticas deram 100 nas três páginas. O SEO das prévias deu 63 porque elas usam `noindex` de propósito. O desempenho ficou entre 31 e 73, e o detalhe está em [conceitos.md](conceitos.md). A meta de 90 não foi atingida neste ambiente.

A auditoria independente das prévias rodou com quatro perfis em dois revisores separados do autor (`graphics_auditor` com `frontend_auditor`, e `udp_security` com `udp_accessibility`). Foram 30 achados. O único ponto sem achado foi XSS.

Os achados altos e médios foram corrigidos:
- Contraste dos capítulos inativos.
- Lista recolhida do atlas que ainda recebia foco.
- `gsap.from` que fixava a opacidade.
- Liberação de recursos na perda de contexto.
- Alocações por quadro.
- Material mais leve no tier médio.
- Cena parada sob o modal.
- Modo do painel ao girar a tela.
- Setas com modificadores.
- Toque com pinça disparando clique.
- Selo "validado" só com evidência.
- Números do template vindos dos dados.

## Pendente

- Rodar a suíte no Firefox e no WebKit (configurado no CI; o ambiente local tinha só o Chromium).
- Medir FPS, memória e temperatura em aparelhos reais (Android de entrada, iPhone, notebook sem GPU dedicada).
- Teste com leitores de tela (NVDA, VoiceOver) e com pessoas.
