/**
 * Internal skill coverage matrix. The record of which AI-LABS skills were applied
 * or demonstrated here is internal (docs: AI-LABS governance §7), so it lives in
 * the private ELONEXT-INTERNAL repository, never in this public one.
 *
 * Reads  $ELONEXT_INTERNAL/cobertura/skills.json
 * Writes $ELONEXT_INTERNAL/cobertura/matriz-cobertura.md
 * ELONEXT_INTERNAL defaults to ../ELONEXT-INTERNAL/elonext-world (or ../elonext-internal/elonext-world).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { regions, labs } from './templates.mjs';

const root = new URL('..', import.meta.url).pathname;
const dir = [process.env.ELONEXT_INTERNAL, resolve(root, '../ELONEXT-INTERNAL/elonext-world'), resolve(root, '../elonext-internal/elonext-world')]
  .find((d) => d && existsSync(resolve(d, 'cobertura/skills.json')));
if (!dir) {
  console.log('coverage: private records not found (set ELONEXT_INTERNAL); nothing to do');
  process.exit(0);
}
const priv = JSON.parse(readFileSync(resolve(dir, 'cobertura/skills.json'), 'utf8'));
const record = priv.regions;
const REASON = priv.reasons ?? {};


const all = regions().map((r) => ({ ...r, used: record[r.id]?.used ?? [], shown: record[r.id]?.shown ?? [] }));
for (const r of all) {
  for (const sk of [...r.used, ...r.shown]) if (!r.skills.includes(sk)) throw new Error(`${r.id}: ${sk} is not a ${r.id} skill`);
  if (r.used.some((sk) => r.shown.includes(sk))) throw new Error(`${r.id}: skill both used and shown`);
}
const count = (f) => all.reduce((n, r) => n + r.skills.filter(f(r)).length, 0);
const cov = {
  used: count((r) => (sk) => r.used.includes(sk)),
  shown: count((r) => (sk) => r.shown.includes(sk)),
  na: count((r) => (sk) => !r.used.includes(sk) && !r.shown.includes(sk)),
  total: count(() => () => true),
};
const out = [
  '# Matriz de cobertura das skills · Skill coverage matrix',
  '',
  'Registro interno. Gerado por `npm run coverage:matrix` (ELONEXT-WORLD) a partir de `cobertura/skills.json` e de `src/data/labs.json`. Não edite à mão.',
  '',
  `Fonte: EloNext AI-LABS, commit \`${labs.commit}\`. ${cov.total} skills próprias em ${all.length} departamentos.`,
  '',
  '| Situação | Skills | Significado |',
  '|---|---:|---|',
  `| usada | ${cov.used} | Aplicada no desenvolvimento deste site (procedimento seguido e resultado no código, nos testes ou nos documentos). |`,
  `| demonstrada | ${cov.shown} | Mostrada por uma demonstração funcional na região do departamento. |`,
  `| não se aplica | ${cov.na} | Fora do escopo de um site estático sem backend; motivo por departamento abaixo. |`,
  '',
  'Agentes: os perfis do AI-LABS foram usados como contratos de papel. Os auditores `graphics_auditor`, `frontend_auditor`, `udp_security` e `udp_accessibility` revisaram o código de forma independente do autor e seus achados estão em `testes/`. Planejadores e executores foram seguidos como checklists pelo agente autor; não houve execução separada para eles.',
  '',
];
for (const r of all) {
  const used = r.skills.filter((s) => r.used.includes(s));
  const shown = r.skills.filter((s) => r.shown.includes(s));
  const na = r.skills.filter((s) => !r.used.includes(s) && !r.shown.includes(s));
  out.push(`## ${String(r.n).padStart(2, '0')} · ${r.name}`, '',
    `Agentes: planejador \`${r.agents.planner}\`, executor \`${r.agents.executor}\`, auditor \`${r.agents.auditor}\`.`, '',
    `- Usadas (${used.length}): ${used.map((s) => `\`${s}\``).join(', ') || '—'}`,
    `- Demonstradas (${shown.length}): ${shown.map((s) => `\`${s}\``).join(', ') || '—'}`,
    `- Não se aplicam (${na.length}): ${na.map((s) => `\`${s}\``).join(', ') || '—'}`,
    `- Motivo: ${REASON[r.id] ?? '—'}`, '');
}
writeFileSync(resolve(dir, 'cobertura/matriz-cobertura.md'), out.join('\n'));
console.log(`coverage: ${cov.used} used, ${cov.shown} shown, ${cov.na} not applicable`);
