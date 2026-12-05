// Layout for the full-screen view. Pure functions, no React.
// Each fam is laid out as a normal tree (rows = generations); marriages are
// drawn as linking bars that sit in the gutter under a row.
import { tree } from './familytree.js';

export const NODE_W = 104, NODE_H = 34, GAP_X = 14, ROW = 100, BLOCK_GAP = 60, BAND_GAP = 110;

// `aspect` = width / height of the screen; blocks are packed into stacked bands so the
// finished tree is roughly that shape instead of one very long strip.
export function computeLayout(aspect = 1.5) {
  const people = [...tree.people.values()];

  // 1. generation row per person; spouses are forced onto the same row
  const rank = new Map(people.map(p => [p, 0]));
  for (let i = 0; i < 500; i++) {
    let changed = false;
    const raise = (p, r) => { if (r > rank.get(p)) { rank.set(p, r); changed = true; } };
    for (const p of people) if (p.parent) raise(p, 1 + Math.max(...p.parents.map(x => rank.get(x))));
    for (const m of tree.marriageList) {
      const r = Math.max(...m.partners.map(x => rank.get(x)));
      m.partners.forEach(x => raise(x, r));
    }
    if (!changed) break;
  }

  // 2. spanning forest: a marriage's kids hang under the partner who has a parent
  const host = p => {
    if (!p.parent) return null;
    if (p.parent.partners) return p.parent.partners.find(x => x.parent) || p.parent.partners[0];
    return p.parent;
  };
  const kids = new Map(people.map(p => [p, []]));
  const roots = [];
  for (const p of people) { const h = host(p); if (h) kids.get(h).push(p); else roots.push(p); }

  const width = new Map();
  const measure = p => {
    const w = Math.max(NODE_W + GAP_X, kids.get(p).reduce((s, k) => s + measure(k), 0));
    width.set(p, w);
    return w;
  };
  roots.forEach(measure);

  // 3. order the root blocks so fams that marry each other sit side by side
  const rootOf = p => { while (host(p)) p = host(p); return p; };
  const adj = new Map(roots.map(r => [r, new Set()]));
  for (const m of tree.marriageList) {
    const [a, b] = m.partners.map(rootOf);
    if (a !== b) { adj.get(a).add(b); adj.get(b).add(a); }
  }
  const order = [], seen = new Set();
  for (const r of roots) {
    if (seen.has(r)) continue;
    seen.add(r);
    const q = [r];
    while (q.length) {
      const c = q.shift();
      order.push(c);
      for (const n of adj.get(c)) if (!seen.has(n)) { seen.add(n); q.push(n); }
    }
  }

  // 4. pack the blocks into horizontal bands (shelf packing), then place them.
  //    Blocks stay in marriage order, so fams that marry each other usually share a band.
  const range = new Map();                     // block root -> [min row, max row]
  const span = (p) => {
    let lo = rank.get(p), hi = lo;
    for (const k of kids.get(p)) { const [a, b] = span(k); lo = Math.min(lo, a); hi = Math.max(hi, b); }
    range.set(p, [lo, hi]);
    return [lo, hi];
  };
  order.forEach(span);

  const pack = (maxW) => {
    const bands = [];
    let cur = { blocks: [], x: 0 };
    for (const r of order) {
      const w = width.get(r);
      if (cur.blocks.length && cur.x + w > maxW) { bands.push(cur); cur = { blocks: [], x: 0 }; }
      cur.blocks.push({ r, left: cur.x });
      cur.x += w + BLOCK_GAP;
    }
    bands.push(cur);
    let y = 0, wide = 0;
    for (const b of bands) {
      b.min = Math.min(...b.blocks.map(k => range.get(k.r)[0]));
      b.max = Math.max(...b.blocks.map(k => range.get(k.r)[1]));
      b.y = y;
      y += (b.max - b.min) * ROW + NODE_H + BAND_GAP;
      wide = Math.max(wide, b.x - BLOCK_GAP);
    }
    return { bands, width: wide, height: y - BAND_GAP };
  };
  const total = order.reduce((s, r) => s + width.get(r) + BLOCK_GAP, 0);
  let best = null;
  for (let n = 1; n <= 12; n++) {              // try 1..12 bands, keep the closest to the screen's shape
    const cand = pack(total / n);
    cand.score = Math.abs(Math.log(cand.width / cand.height / aspect));
    if (!best || cand.score < best.score) best = cand;
  }

  const pos = new Map();
  const place = (p, left, base) => {           // base = y of row 0 for this band
    const w = width.get(p), ks = kids.get(p);
    pos.set(p, { x: left + w / 2, y: base + rank.get(p) * ROW });
    let cx = left + (w - ks.reduce((s, k) => s + width.get(k), 0)) / 2;
    for (const k of ks) { place(k, cx, base); cx += width.get(k); }
  };
  for (const b of best.bands) for (const k of b.blocks) place(k.r, k.left, b.y - b.min * ROW);

  // 5. connectors. A marriage bar starts at the partner whose row the kids hang under
  //    (the "anchor"), runs along the gutter under that row, then turns into the other partner.
  const hearts = [], mpos = new Map(), edges = [];
  for (const m of tree.marriageList) {
    const anchor = m.children.length ? host(m.children[0]) : m.partners[0];
    const other = m.partners.find(x => x !== anchor);
    const a = pos.get(anchor), b = pos.get(other);
    const gy = a.y + NODE_H + 16;
    const hx = (a.x + b.x) / 2;
    mpos.set(m, { x: hx, y: gy });
    hearts.push({ m, x: hx, y: gy, d: `M${a.x},${a.y + NODE_H} V${gy} H${b.x} V${b.y > gy ? b.y : b.y + NODE_H}` });
  }
  for (const p of people) {
    if (!p.parent) continue;
    const c = pos.get(p);
    const pp = p.parent.partners ? mpos.get(p.parent) : { x: pos.get(p.parent).x, y: pos.get(p.parent).y + NODE_H };
    edges.push({ p, d: `M${pp.x},${pp.y} V${c.y - 20} H${c.x} V${c.y}` });
  }

  return {
    nodes: people.map(p => ({ p, ...pos.get(p) })),
    edges, hearts, pos, rank,
    bands: best.bands.length,
    width: best.width,
    height: best.height,
  };
}