/** Kahn topological sort. Returns the build order or the nodes left in a cycle. */
export function topoSort(nodes, edges) {
  const indeg = new Map(nodes.map((n) => [n, 0]));
  const out = new Map(nodes.map((n) => [n, []]));
  for (const [from, to] of edges) {
    if (!indeg.has(from) || !indeg.has(to)) throw new Error(`unknown module: ${indeg.has(from) ? to : from}`);
    out.get(from).push(to);
    indeg.set(to, indeg.get(to) + 1);
  }
  const queue = nodes.filter((n) => indeg.get(n) === 0);
  const order = [];
  while (queue.length) {
    const n = queue.shift();
    order.push(n);
    for (const m of out.get(n)) {
      indeg.set(m, indeg.get(m) - 1);
      if (indeg.get(m) === 0) queue.push(m);
    }
  }
  const cycle = nodes.filter((n) => indeg.get(n) > 0);
  return { order, cycle, ok: cycle.length === 0 };
}

/** Parse "a -> b" lines into edges. */
export function parseEdges(text) {
  const edges = [];
  const nodes = new Set();
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^([\w.-]+)\s*->\s*([\w.-]+)$/);
    if (!m) throw new Error(`linha inválida: ${line}`);
    edges.push([m[1], m[2]]);
    nodes.add(m[1]).add(m[2]);
  }
  return { nodes: [...nodes], edges };
}
