// Converts the in-memory tree to plain documents and back.
// No Firebase imports here, so the seed script and the app can both use it.
import { tree, families } from './familytree.js';

// tree -> { families: [], marriages: [], people: [] }   (every item has an `id`)
export function treeToDocs() {
  const mid = new Map();
  tree.marriageList.forEach(m => mid.set(m, `${m.partners[0].id}__${m.partners[1].id}`));
  const people = [...tree.people.values()];
  return {
    families: Object.entries(families).map(([id, f]) => ({ id, ...JSON.parse(JSON.stringify(f)) })),
    marriages: tree.marriageList.map((m, i) => ({ id: mid.get(m), partnerIds: m.partners.map(x => x.id), seq: i })),
    people: people.map((p, i) => ({
      id: p.id,
      name: p.name,
      families: p.families,
      parentKind: !p.parent ? null : p.parent.partners ? 'marriage' : 'person',
      parentId: !p.parent ? null : p.parent.partners ? mid.get(p.parent) : p.parent.id,
      seq: i,                       // keeps sibling / layout order stable
    })),
  };
}

// documents -> the live `tree` and `families` objects (replaces whatever was there)
export function buildTree({ families: famDocs, marriages, people }) {
  tree.clear();
  Object.keys(families).forEach(k => delete families[k]);
  famDocs.forEach(({ id, ...f }) => { families[id] = f; });

  const byMarriage = new Map();
  const seq = new Map();
  let waitingP = [...people].sort((a, b) => a.seq - b.seq);
  let waitingM = [...marriages].sort((a, b) => a.seq - b.seq);

  // parents have to exist before their children, so keep making passes until nothing is left
  let progress = true;
  while ((waitingP.length || waitingM.length) && progress) {
    progress = false;
    waitingM = waitingM.filter(d => {
      const [a, b] = d.partnerIds.map(id => tree.people.get(id));
      if (!a || !b) return true;
      const m = tree.marry(a, b);
      byMarriage.set(d.id, m); seq.set(m, d.seq); progress = true;
      return false;
    });
    waitingP = waitingP.filter(d => {
      let p;
      if (!d.parentKind) p = tree.add(d.id, d.name, d.families);
      else {
        const parent = d.parentKind === 'marriage' ? byMarriage.get(d.parentId) : tree.people.get(d.parentId);
        if (!parent) return true;
        p = tree.addChild(parent, d.id, d.name, d.families);
      }
      seq.set(p, d.seq); progress = true;
      return false;
    });
  }
  if (waitingP.length || waitingM.length) {
    const names = [...waitingP.map(d => d.name), ...waitingM.map(d => d.id)].slice(0, 5).join(', ');
    throw new Error(`Some records point at a missing parent or partner: ${names}`);
  }

  // put everything back in its saved order (layout depends on it)
  const by = (a, b) => seq.get(a) - seq.get(b);
  tree.people = new Map([...tree.people.entries()].sort((a, b) => by(a[1], b[1])));
  tree.marriageList.sort(by);
  for (const p of tree.people.values()) { p.children.sort(by); p.marriages.sort(by); }
  for (const m of tree.marriageList) m.children.sort(by);
}