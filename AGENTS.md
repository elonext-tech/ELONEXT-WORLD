# EloNext World

Vitrine da EloNext Tech. Site estático (Vite + Three.js) publicado no GitHub Pages.

Antes de editar: leia `docs/progress.md`, confira `git status` e o último commit. Preserve o trabalho existente.

Regras:
- Interface em português do Brasil, sem textos genéricos ou assinaturas promocionais de ferramentas.
- Não invente clientes, parceiros, certificações, depoimentos ou resultados. Números vêm de `src/data/labs.json` (gerado por `tools/sync_labs.py`).
- Dados sintéticos sempre identificados na interface.
- Não copie skills, instruções de agentes ou infraestrutura do AI-LABS para este repositório; use só metadados públicos.
- Sem dependências, serviços ou custos novos sem autorização. Sem segredos no repositório.
- Texto do usuário sempre por `textContent`; nada de `innerHTML`, `eval` ou scripts inline.
- Antes do PR: `npm test`, `npm run build`, `npm run test:e2e`, `npm run coverage:matrix` e revisão do diff. Atualize `docs/progress.md` e o `CHANGELOG.md` no mesmo PR.
- Merge e publicação nunca são automáticos sem aprovação do mantenedor.
