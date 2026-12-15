# Segurança

## Modelo de ameaças (resumo)

| Ativo ou superfície | Ameaça | Medida |
|---|---|---|
| Páginas e scripts | XSS por dados exibidos | Texto sempre por `textContent`; templates de build escapam HTML; sem `innerHTML`, `eval` ou `document.write` |
| Demonstração de XSS | Execução do HTML digitado | Renderização num `iframe sandbox=""` (sem scripts) e herança da CSP |
| Recursos externos | Rastreamento, cadeia de suprimentos | Nenhum recurso de terceiros em tempo de execução; CSP `default-src 'self'` |
| Dependências | Pacote malicioso ou vulnerável | `package-lock.json`, versões exatas, `npm audit` no CI, ações do GitHub fixadas por SHA |
| Segredos | Vazamento de tokens | Nenhum segredo é necessário; o teste ponta a ponta procura padrões de chaves no build |
| Service worker | Cache envenenado ou desatualizado | Só mesma origem, só respostas `ok`, chave sem query string, versão por build, caches antigos removidos na ativação |
| Dados do visitante | Coleta indevida | Sem cookies, formulários ou analytics; CSV, senha e áudio processados só no navegador |

## Content Security Policy

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;
font-src 'self'; connect-src 'self'; media-src 'self'; worker-src 'self'; frame-src 'self' about:;
object-src 'none'; base-uri 'self'; form-action 'none'
```

- `script-src 'self'` sem `unsafe-inline`: o único `<script>` inline é JSON-LD (`application/ld+json`), que não é executado.
- `style-src 'unsafe-inline'` é aceito porque as cores e posições das regiões são estilos inline gerados no build; o risco de CSS injetado é baixo sem dados de visitantes no HTML.
- `frame-ancestors`, HSTS e `X-Content-Type-Options` não podem ser definidos por `<meta>`; o GitHub Pages serve HTTPS. O site não tem ações que mudem estado, o que limita o impacto de clickjacking.

## Verificações automáticas

- `npm audit --omit=dev --audit-level=high` no CI.
- Teste ponta a ponta: CSP estrita em todas as páginas, zero scripts inline executáveis, zero requisições a outras origens, varredura de segredos em `dist/`.
- Revisão independente de segurança e acessibilidade antes de cada versão.
- Camada pública: um teste impede que registros internos (resultados, notas, auditorias, planos) entrem no repositório ou no build.
