// Works out how two people are related through bigs and littles.
// Pure logic (no React), so it can be tested on its own.
import { tree } from './familytree.js';

// ← rename any of these to change the wording on the page
export const LABELS = {
  big: 'Big', little: 'Little', sibling: 'Sibling',
  aunt: 'Aunt', niece: 'Niece', cousin: 'Cousin', spouse: 'Spouse',
};
const SHOW_COUSIN_DEGREE = true;   // true: "3rd Cousin"   false: just "Cousin"

// each extra generation adds a G:  Big, GBig, GGBig, GGGBig …
const gs = (n) => 'G'.repeat(Math.max(0, n));
const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

// da = steps from person A up to the shared ancestor, db = steps from B up.
// Returns what B is to A ("B is A's ...").
export function labelFor(da, db) {
  if (da === 0 && db === 0) return null;
  if (da === 0) return gs(db - 1) + LABELS.little;        // B is below A:  Little, GLittle, GGLittle …
  if (db === 0) return gs(da - 1) + LABELS.big;           // B is above A:  Big, GBig, GGBig …
  if (da === 1 && db === 1) return LABELS.sibling;
  if (da === 1) return gs(db - 2) + LABELS.niece;         // Niece, GNiece, GGNiece …
  if (db === 1) return gs(da - 2) + LABELS.aunt;          // Aunt, GAunt, GGAunt …
  const n = Math.min(da, db) - 1, removed = Math.abs(da - db);
  let s = SHOW_COUSIN_DEGREE && n > 1 ? `${ordinal(n)} ${LABELS.cousin}` : LABELS.cousin;
  if (removed) s += removed === 1 ? ', once removed' : removed === 2 ? ', twice removed' : `, ${removed} times removed`;
  return s;
}

const cache = new WeakMap();           // person -> Map(ancestor -> fewest steps up); rebuilt people are new objects
function ancestors(p) {
  if (cache.has(p)) return cache.get(p);
  const seen = new Map([[p, 0]]);
  let frontier = [p];
  for (let d = 1; frontier.length; d++) {
    const next = [];
    for (const x of frontier) for (const up of x.parents) if (!seen.has(up)) { seen.set(up, d); next.push(up); }
    frontier = next;
  }
  cache.set(p, seen);
  return seen;
}

// -> { same, relations: [{ label, inverse, via, distance }] }  (closest first)
export function findRelations(a, b) {
  if (a === b) return { same: true, relations: [] };
  const relations = [];
  if (tree.marriageList.some(m => m.partners.includes(a) && m.partners.includes(b))) {
    relations.push({ label: LABELS.spouse, inverse: LABELS.spouse, via: null, distance: 0 });
  }
  const upA = ancestors(a), upB = ancestors(b);
  const common = [...upA.keys()].filter(p => upB.has(p));
  // keep only the *closest* shared ancestors (drop any that are above another shared one)
  const lowest = common.filter(c => !common.some(d => d !== c && ancestors(d).has(c)));
  const seen = new Set();
  for (const c of lowest) {
    const da = upA.get(c), db = upB.get(c), label = labelFor(da, db);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    relations.push({ label, inverse: labelFor(db, da), via: da > 0 && db > 0 ? c : null, distance: da + db });
  }
  relations.sort((x, y) => x.distance - y.distance);
  return { same: false, relations };
}