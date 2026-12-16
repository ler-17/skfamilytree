import { doc, writeBatch } from 'firebase/firestore';
import { db } from './firebase.js';
import { tree, families } from './familytree.js';

const fail = (code, message) => Object.assign(new Error(message), { code });
const slug = (s) => {
  const w = s.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/).filter(Boolean);
  return w.map((x, i) => (i ? x[0].toUpperCase() + x.slice(1) : x.toLowerCase())).join('') || 'item';
};
const unique = (base, taken) => { let id = base, n = 2; while (taken(id)) id = base + n++; return id; };
const nextSeq = (list) => Math.max(-1, ...list.map(x => x.seq ?? 0)) + 1;
const cleanName = (n) => {
  const s = (n || '').trim();
  if (!s) throw fail('no-name', 'Enter a name.');
  if (s.length > 60) throw fail('name-too-long', 'Names can be at most 60 characters.');
  return s;
};
const cleanFams = (fams) => {
  if (!fams || !fams.length) throw fail('no-fam', 'Pick at least one fam.');
  fams.forEach(f => { if (!families[f]) throw fail('unknown-fam', `Unknown fam: ${f}`); });
  return fams;
};
const personDoc = (name, fams, parentKind, parentId) =>
  ({ name, families: fams, parentKind, parentId, seq: nextSeq([...tree.people.values()]) });

export async function addPerson({ name, fams, parentKind = null, parentId = null }) {
  const clean = cleanName(name);
  cleanFams(fams);
  if (parentKind === 'person' && !tree.people.has(parentId)) throw fail('parent-missing', 'That parent no longer exists.');
  if (parentKind === 'marriage' && !tree.marriageList.some(m => m.id === parentId)) throw fail('parent-missing', 'That marriage no longer exists.');
  const id = unique(slug(clean), (i) => tree.people.has(i));
  const batch = writeBatch(db);
  batch.set(doc(db, 'people', id), personDoc(clean, fams, parentKind, parentId));
  await batch.commit();
  return id;
}

export async function addSpouse({ personId, spouseId, name, fams }) {
  if (!tree.people.has(personId)) throw fail('person-missing', 'That person no longer exists.');
  const batch = writeBatch(db);
  let otherId = spouseId;
  if (!otherId) {
    const clean = cleanName(name);
    cleanFams(fams);
    otherId = unique(slug(clean), (i) => tree.people.has(i));
    batch.set(doc(db, 'people', otherId), personDoc(clean, fams, null, null));
  } else if (!tree.people.has(otherId)) {
    throw fail('person-missing', 'That person no longer exists.');
  }
  if (otherId === personId) throw fail('self-marriage', 'Someone can’t marry themself.');
  const has = (m, id) => m.partners.some(p => p.id === id);
  if (tree.marriageList.some(m => has(m, personId) && has(m, otherId))) throw fail('already-married', 'They are already married.');
  batch.set(doc(db, 'marriages', `${personId}__${otherId}`), { partnerIds: [personId, otherId], seq: nextSeq(tree.marriageList) });
  await batch.commit();
}

export async function updatePerson(id, { name, fams }) {
  if (!tree.people.has(id)) throw fail('person-missing', 'That person no longer exists.');
  const batch = writeBatch(db);
  batch.update(doc(db, 'people', id), { name: cleanName(name), families: cleanFams(fams) });
  await batch.commit();
}

export async function deletePerson(id) {
  const p = tree.people.get(id);
  if (!p) throw fail('person-missing', 'That person no longer exists.');
  if (p.children.length) throw fail('has-children', 'Remove their children first.');
  const batch = writeBatch(db);
  p.marriages.forEach(m => batch.delete(doc(db, 'marriages', m.id)));
  batch.delete(doc(db, 'people', id));
  await batch.commit();
}

export async function deleteMarriage(id) {
  const m = tree.marriageList.find(x => x.id === id);
  if (!m) throw fail('marriage-missing', 'That marriage no longer exists.');
  if (m.children.length) throw fail('has-children', 'Remove their children first.');
  const batch = writeBatch(db);
  batch.delete(doc(db, 'marriages', id));
  await batch.commit();
}

const cleanColor = (c) => {
  if (!/^#[0-9a-fA-F]{6}$/.test(c || '')) throw fail('bad-color', 'Pick a valid color.');
  return c;
};

export async function addFam({ name, color, root }) {
  const clean = (name || '').trim();
  if (clean.length > 60) throw fail('name-too-long', 'Names can be at most 60 characters.');
  let id;
  if (clean) id = unique(slug(clean), (i) => !!families[i]);
  else {
    const letter = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').find(l => !families['fam' + l]);
    id = letter ? 'fam' + letter : unique('fam', (i) => !!families[i]);
  }
  if (root && !tree.people.has(root)) throw fail('person-missing', 'That founder no longer exists.');
  const batch = writeBatch(db);
  batch.set(doc(db, 'families', id), { name: clean || null, color: cleanColor(color), root: root || null });
  await batch.commit();
  return id;
}

export async function updateFam(id, { name, color, root }) {
  const f = families[id];
  if (!f) throw fail('fam-missing', 'That fam no longer exists.');
  const clean = (name || '').trim();
  if (clean.length > 60) throw fail('name-too-long', 'Names can be at most 60 characters.');
  const data = { name: clean || null, root: root || null };
  if (!f.blendOf) data.color = cleanColor(color);
  const batch = writeBatch(db);
  batch.update(doc(db, 'families', id), data);
  await batch.commit();
}

export async function deleteFam(id) {
  if (!families[id]) throw fail('fam-missing', 'That fam no longer exists.');
  const used = [...tree.people.values()].some(p => p.families.includes(id))
    || Object.values(families).some(f => (f.blendOf || []).includes(id));
  if (used) throw fail('fam-in-use', 'People or other fams still use this fam.');
  const batch = writeBatch(db);
  batch.delete(doc(db, 'families', id));
  await batch.commit();
}