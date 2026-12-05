// One-time upload of the original tree to Firestore.
//   node scripts/seed.mjs            (refuses to run if the database already has people)
//   node scripts/seed.mjs --force    (overwrites those documents; edits made since are lost)
import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import '../src/seedData.js';                       // fills the in-memory tree
import { treeToDocs } from '../src/treeData.js';

const key = JSON.parse(readFileSync(new URL('../serviceAccountKey.json', import.meta.url)));
initializeApp({ credential: cert(key) });
const db = getFirestore();

const docs = treeToDocs();
const writes = [
  ...docs.families.map(({ id, ...d }) => [`families/${id}`, d]),
  ...docs.marriages.map(({ id, ...d }) => [`marriages/${id}`, d]),
  ...docs.people.map(({ id, ...d }) => [`people/${id}`, d]),
];
for (let i = 0; i < writes.length; i += 400) {
  const batch = db.batch();
  writes.slice(i, i + 400).forEach(([path, data]) => batch.set(db.doc(path), data));
  await batch.commit();
}
console.log(`Uploaded ${docs.people.length} people, ${docs.marriages.length} marriages, ${docs.families.length} families.`);