# Conceitos A e B · prévias de design

As duas prévias são publicadas ao lado da versão atual. A versão atual continua sendo a página principal até o mantenedor escolher um conceito.

| | Conceito A · Digital Universe | Conceito B · Cinematic Experience |
|---|---|---|
| Endereço | `/conceito-a/` | `/conceito-b/` |
| Navegação | Espacial: arrastar, roda/pinça, setas, atlas com busca | Rolagem em capítulos, índice lateral |
| Núcleo | 3D: 400 cristais, 60 faróis, 40 anéis, 6 satélites, desenhados a partir dos dados | Capítulo com os números do AI-LABS e a fonte |
| Departamentos | Distritos 3D e painel lateral sem cobrir a cena | 20 capítulos com demonstração em diálogo |
| Ponto forte | Mostra a escala e a organização do AI-LABS | Leitura clara, narrativa, leve no celular |
| Risco | Exige mais GPU e mais aprendizado de quem visita | Menos exploração livre |
| Sem WebGL | Atlas vira a página | Página completa com pôster estático |

## Medições (Chromium sem GPU, renderização por software)

O contêiner de testes não tem placa de vídeo, então FPS e TBT medidos aqui são um piso, não a experiência num aparelho real. O servidor local não comprime arquivos, e o GitHub Pages comprime.

| Métrica | Versão atual | Conceito A | Conceito B |
|---|---:|---:|---:|
| Chamadas de desenho | 67 geometrias | 94 | 8 |
| Triângulos | — | 59.184 | 554 |
| FPS (software, 1440×900) | 5 | 22,6 | 11 |
| Heap JS | 15 MB | 8 MB | 11 MB |
| Transferência (sem compressão) | 920 KB | 924 KB | 955 KB |
| Lighthouse desktop: desempenho | 56 | 67 | 73 |
| Lighthouse celular: desempenho | 31 | 65 | 36 |
| Lighthouse: acessibilidade | 100 | 100 | 100 |
| Lighthouse: boas práticas | 100 | 100 | 100 |
| Lighthouse: SEO | 100 | 63 (prévia com `noindex`, de propósito) | 63 (idem) |

A meta de desempenho acima de 90 não foi atingida neste ambiente. A maior parte do tempo de bloqueio vem do WebGL por software. A medição contra o endereço público, que tem compressão, fica registrada em [testes.md](testes.md) depois da publicação.
