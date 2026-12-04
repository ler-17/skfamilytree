// this file will dictate how the tree gets rendered 

import { tree } from './familytree.js';

export const NODE_W = 104, NODE_H = 34, GAP_X = 14, ROW = 100, BLOCK_GAP = 60;

export function computeLayout() {
    const people = [...tree.people.values()];

    const rank = new Map(people.map(p => [p, 0]));
    for (let i = 0; i < rank.size; i++) {
        let changed = false;
        const raise = (p, r) => 
            { if (r > rank.get(p)) 
                { rank.set(p, r); changed = true; } 
            };
        for (const p of people) if (p.parent) raise(p, 1 + Math.max(...p.parents.map(x => rank.get(x))));
        for (const m of tree.marriageList) {
            const r = Math.max(...m.partners.map(x => rank.get(x)));
            m.partners.forEach(x => raise(x, r));
        }
        if (!changed) break;
    }

    const host = p => {
        if (!p.parent) return null;
        if (p.parent.partners) return p.parent.partners.find(x => x.parent) || p.parent.partners[0];
        return p.parent;
    };
    const children = new Map(people.map(p => [p, []]));
    const roots = [];
    for (const p of people) { const h = host(p); if (h) children.get(h).push(p); else roots.push(p); }

    const width = new Map();
    const measure = p => {
        const w = Math.max(NODE_W + GAP_X, children.get(p).reduce((s, k) => s + measure(k), 0));
        width.set(p, w);
        return w;
    };
    roots.forEach(measure);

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

    const pos = new Map();
    const place = (p, left) => {
        const w = width.get(p), ks = children.get(p);
        pos.set(p, { x: left + w / 2, y: rank.get(p) * ROW });
        let cx = left + (w - ks.reduce((s, k) => s + width.get(k), 0)) / 2;
        for (const k of ks) { place(k, cx); cx += width.get(k); }
    };
    let cursor = 0;
    for (const r of order) { place(r, cursor); cursor += width.get(r) + BLOCK_GAP; }

    const hearts = [], mpos = new Map(), edges = [];
    for (const m of tree.marriageList) {
        const [a, b] = m.partners.map(x => pos.get(x));
        const gy = a.y + NODE_H + 16;
        mpos.set(m, { x: (a.x + b.x) / 2, y: gy });
        hearts.push({ m, x: (a.x + b.x) / 2, y: gy, d: `M${a.x},${a.y + NODE_H} V${gy} H${b.x} V${b.y + NODE_H}` });
    }
    for (const p of people) {
        if (!p.parent) continue;
        const c = pos.get(p);
        const pp = p.parent.partners ? mpos.get(p.parent) : { x: pos.get(p.parent).x, y: pos.get(p.parent).y + NODE_H };
        edges.push({ p, d: `M${pp.x},${pp.y} V${c.y - 20} H${c.x} V${c.y}` });
    }

    const maxRank = Math.max(...rank.values());
    return {
        nodes: people.map(p => ({ p, ...pos.get(p) })),
        edges, hearts, pos, rank,
        width: cursor - BLOCK_GAP,
        height: maxRank * ROW + NODE_H,
    };
}