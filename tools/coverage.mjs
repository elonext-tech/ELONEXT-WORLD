/** Writes docs/matriz-cobertura.md from src/data (regions.js + labs.json). */
import { writeFileSync } from 'node:fs';
import { regions, coverage, labs } from './templates.mjs';

const REASON = {
  ai: 'Treino, ajuste fino, RAG e observabilidade de modelos não se aplicam a um site estático sem modelo de linguagem.',
  software: 'Sistema distribuído, concorrência e migração de legado não existem neste projeto.',
  frontend: 'Sem upload de arquivos para servidor, tempo real, i18n ou scripts de terceiros.',
  backend: 'Não há servidor: a API é simulada no navegador.',
  database: 'Não há banco de dados; a demonstração usa registros sintéticos em memória.',
  design: 'Sem pesquisa com usuários reais nesta versão (entrevistas e testes de usabilidade pendentes).',
  graphics: 'Sem modelos glTF, esqueletos, Lottie, SVG animado ou WebXR nesta versão.',
  mobile: 'Sem app nativo, loja, notificações ou compras.',
  security: 'Sem autenticação, uploads ao servidor, SSRF ou resposta a incidentes neste site.',
  cloud: 'Hospedagem estática gratuita: sem contêineres, Kubernetes, IAM ou balanceadores.',
  communication: 'Sem chamadas, streaming, gravação ou telefonia.',
  games: 'Sem motor de jogo, multiplayer, economia ou classificação etária.',
  automation: 'Sem filas, agendamentos, OCR ou integrações SaaS.',
  quality: 'Sem API real para contrato, sem carga de servidor e sem testes de mutação nesta versão.',
  delivery: 'Sem time, sprints ou OKRs gerenciados por este repositório.',
  education: 'Sem curso, LMS, credenciais ou dados de estudantes.',
  marketing: 'Sem campanhas pagas, e-mail, influenciadores ou analytics (o site não rastreia visitantes).',
  business: 'Sem operação empresarial real: contratos, RH, estoque e compras não se aplicam.',
  data: 'Sem pesquisa de mercado, amostragem ou modelos preditivos com dados reais.',
  finance: 'Sem contabilidade, notas fiscais ou tributos; os cálculos são educativos.',
};

const cov = coverage();
const out = [
  '# Matriz de cobertura das skills · Skill coverage matrix',
  '',
  'Gerado por `npm run coverage:matrix` a partir de `src/data/regions.js` e `src/data/labs.json`. Não edite à mão.',
  '',
  `Fonte: EloNext AI-LABS, commit \`${labs.commit}\`. ${cov.rows.length} skills próprias em ${regions().length} departamentos.`,
  '',
  '| Situação | Skills | Significado |',
  '|---|---:|---|',
  `| usada | ${cov.used} | Aplicada no desenvolvimento deste site (procedimento seguido e resultado no código, nos testes ou nos documentos). |`,
  `| demonstrada | ${cov.shown} | Mostrada por uma demonstração funcional na região do departamento. |`,
  `| não se aplica | ${cov.na} | Fora do escopo de um site estático sem backend; motivo por departamento abaixo. |`,
  '',
  'Agentes: os perfis do AI-LABS foram usados como contratos de papel. Os auditores `graphics_auditor`, `frontend_auditor`, `udp_security` e `udp_accessibility` revisaram o código de forma independente do autor e seus achados estão em [testes.md](testes.md). Planejadores e executores foram seguidos como checklists pelo agente autor; não houve execução separada para eles.',
  '',
];
for (const r of regions()) {
  const used = r.skills.filter((s) => r.used.includes(s));
  const shown = r.skills.filter((s) => r.shown.includes(s));
  const na = r.skills.filter((s) => !r.used.includes(s) && !r.shown.includes(s));
  out.push(`## ${String(r.n).padStart(2, '0')} · ${r.name}`, '',
    `Agentes: planejador \`${r.agents.planner}\`, executor \`${r.agents.executor}\`, auditor \`${r.agents.auditor}\`.`, '',
    `- Usadas (${used.length}): ${used.map((s) => `\`${s}\``).join(', ') || '—'}`,
    `- Demonstradas (${shown.length}): ${shown.map((s) => `\`${s}\``).join(', ') || '—'}`,
    `- Não se aplicam (${na.length}): ${na.map((s) => `\`${s}\``).join(', ') || '—'}`,
    `- Motivo: ${REASON[r.id]}`, '');
}
writeFileSync(new URL('../docs/matriz-cobertura.md', import.meta.url), out.join('\n'));
console.log(`coverage: ${cov.used} used, ${cov.shown} shown, ${cov.na} not applicable`);
