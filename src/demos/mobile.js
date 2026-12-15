import { h, fmt } from '../ui/dom.js';

export function mount(root) {
  const rows = () => {
    const n = navigator;
    const conn = n.connection;
    return [
      ['Tela (CSS px)', `${screen.width} × ${screen.height} · janela ${innerWidth} × ${innerHeight}`],
      ['Densidade de pixels', `${fmt(devicePixelRatio, 2)}×`],
      ['Toque', 'ontouchstart' in window || n.maxTouchPoints > 0 ? `sim (${n.maxTouchPoints} pontos)` : 'não'],
      ['Orientação', screen.orientation?.type ?? (innerWidth > innerHeight ? 'paisagem' : 'retrato')],
      ['Ponteiro principal', matchMedia('(pointer: coarse)').matches ? 'grosso (dedo)' : 'fino (mouse ou caneta)'],
      ['Núcleos de CPU', n.hardwareConcurrency ?? 'não informado'],
      ['Memória do aparelho', n.deviceMemory ? `${n.deviceMemory} GB (aproximado)` : 'não informado'],
      ['Rede', conn ? `${conn.effectiveType ?? '?'}${conn.saveData ? ' · economia de dados' : ''}` : 'não informado'],
      ['Movimento reduzido', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'sim' : 'não'],
      ['Esquema de cores', matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'escuro'],
      ['Aberto como app instalado', matchMedia('(display-mode: standalone)').matches ? 'sim' : 'não'],
      ['Service worker', 'serviceWorker' in n ? (n.serviceWorker.controller ? 'ativo' : 'disponível') : 'indisponível'],
    ];
  };
  const table = h('table', { class: 'table' });
  const render = () => table.replaceChildren(h('tbody', {}, rows().map(([k, v]) => h('tr', {}, h('th', { scope: 'row', text: k }), h('td', { text: String(v) })))));
  addEventListener('resize', render);
  render();
  root.append(table, h('p', { class: 'note', text: 'Leitura local das APIs do navegador. Nada é armazenado ou enviado. Redimensione a janela ou gire o aparelho.' }));
  return () => removeEventListener('resize', render);
}
