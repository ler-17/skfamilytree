// ════════════════════════════════════════════════════════════════
//  ΣK family tree MODEL (classes + registry). The people themselves live in
//  Firestore; the original data is kept in seedData.js for the one-time upload.
//  ΣK family tree data
//  - people form n-ary trees (person.parent / person.children)
//  - a `marriage` is its own node: it joins two people and owns the kids
//  - kids of a marriage are listed under the marriage AND under each partner
// ════════════════════════════════════════════════════════════════

// ── Family registry ─────────────────────────────────────────────
// `id` is what person.families stores. `name` is what people see (null = no
// official name yet, see famLabel). `blendOf` = a named fam that is really a
// mix of two older fams (its swatch is drawn from those colors).
// Colors were sampled from the Fall '26 PNG, so treat them as approximate.
const families = {
  famA:             { name: null,                        color: '#FFA500', root: 'morganC'   },
  famF:             { name: null,                        color: '#FFEB5B', root: 'lexiG'     },
  famB:             { name: null,                        color: '#FFACEC', root: 'zhane'     },
  famC:             { name: null,                        color: '#F48CA0', root: 'shannon'   },
  famD:             { name: null,                        color: '#DFB0F6', root: 'kelsey'    },
  famE:             { name: null,                        color: '#8CB89F', root: 'sarahC'    },
  famG:             { name: null,                        color: '#169D53', root: 'sophieD'   }, 
  la:               { name: 'la fam',                    color: '#C26DBC', root: 'chloeM'    },
  tequila:          { name: 'tequila family',            color: '#ADD8E6', root: 'lindsayG'  },
  dumptruckL:       { name: 'dumptruck family (left)',   color: '#81C3C9', root: 'katieK',  group: 'dumptruck' },
  dumptruckR:       { name: 'dumptruck family (right)',  color: '#FFA384', root: 'ailinh',  group: 'dumptruck' },
  pink:             { name: 'pink family',               color: '#FF66C4', root: 'fionaT'    },
  cat:              { name: 'cat family',                color: '#D2AAF6', root: 'riesaS'    },
  tea:              { name: 'tea family',                color: '#9BCF96', root: 'hannahT'   },
  aurora:           { name: 'aurora borealis family',    color: '#0FBB0F', root: 'samS'      },
  tnt:              { name: 'T-n-T family',              color: '#00C2CB', root: 'christinaG'},
  sab:              { name: 'sab family',                color: '#BEC4ED', root: 'sheila'    },
  music:            { name: 'music family',              color: '#FF8882', root: 'kendall'   },
  hexes:            { name: 'the hexes',                 color: '#C74375', root: 'ann'       },
  boujee:           { name: 'boujee family',             color: '#603F8B', root: 'allysonY'  },
  explodingKittens: { name: 'exploding kittens family',  blendOf: ['cat', 'tnt']   },
  fluttercup:       { name: 'fluttercup fam',            blendOf: ['la', 'cat']    },
  firefly:          { name: 'firefly fam',               blendOf: ['music', 'tnt'] },
};

// Display name: official name, else "<founder>'s fam", else the id.
function famLabel(id) {
  const fams = families[id];
  if (!fams) return id;
  if (fams.name) return fams.name;
  const root = fams.root && tree.people.get(fams.root);
  return root ? `${root.name}'s fam` : id;
}

// Flat list of swatch colors for a person (expands blends, de-dupes).
function swatchColors(p) {
  const out = [];
  const add = (id) => {
    const fams = families[id];
    if (!fams) return;
    if (fams.blendOf) fams.blendOf.forEach(add);
    else if (!out.includes(fams.color)) out.push(fams.color);
  };
  p.families.forEach(add);
  return out;
}

class person {
    constructor(id, name, families) {
        this.id = id;
        this.name = name;
        this.families = families;
        this.parent = null; 
        this.children = [];
        this.marriages = [];
    }

    get parents() {
        if (!this.parent) return [];
        return this.parent instanceof marriage ? this.parent.partners : [this.parent];
    }

    toJSON() {
        return {
            name: this.name,
            families: this.families,
            parent: this.parent ? this.parent.label : null,
            children: this.children.map(c => c.name),
            marriages: this.marriages.map(m => m.label),
        };
    }
    get label() { return this.name; }
}

class marriage {
    constructor(partner1, partner2) {
        if (partner1 === partner2) throw new Error(`${partner1.name} can't marry themself`);
        this.partners = [partner1, partner2];
        this.children = [];
        partner1.marriages.push(this);
        partner2.marriages.push(this);
    }

    get label() { return this.partners.map(p => p.name).join(' ♥ '); }
    toJSON() {
        return {
            partners: this.partners.map(p => p.name),
            children: this.children.map(c => c.name),
        };
    }
}

const tree = {
    people: new Map(),
    marriageList: [],

    _make(id, name, fams) {
        if (this.people.has(id)) throw new Error(`Duplicate id "${id}" (${name})`);
        if (typeof name !== 'string') throw new Error(`Bad name for id "${id}": ${JSON.stringify(name)}`);
        if (!Array.isArray(fams) || fams.length === 0) throw new Error(`"${id}" has no families`);
        fams.forEach(f => { if (!families[f]) throw new Error(`"${id}" uses unknown family "${f}"`); });
        const p = new person(id, name, fams);
        this.people.set(id, p);
        return p;
    },

    // Empty everything (used before rebuilding from the database).
    clear() {
        this.people.clear();
        this.marriageList.length = 0;
    },

    // Root of a family tree (or a child of `parent` if you pass one).
    add(id, name, fams, parent = null) {
        if (parent) return this.addChild(parent, id, name, fams);
        return this._make(id, name, fams);
    },

    marry(partner1, partner2) {
        if (!(partner1 instanceof person) || !(partner2 instanceof person))
            throw new Error('marry() needs two people');
        const m = new marriage(partner1, partner2);
        this.marriageList.push(m);
        return m;
    },

    // `parent` is a person OR a marriage. Kids of a marriage are listed on the
    // marriage and on BOTH partners.
    addChild(parent, id, name, fams) {
        if (!(parent instanceof person) && !(parent instanceof marriage))
            throw new Error(`Parent of "${id}" (${name}) is not a person or marriage: ${parent}`);
        const p = this._make(id, name, fams);
        p.parent = parent;
        parent.children.push(p);
        if (parent instanceof marriage) {
            parent.partners.forEach(partner => {
                if (!partner.children.includes(p)) partner.children.push(p);
            });
        }
        return p;
    },

    // Sanity checks; returns a list of problems (empty = all good).
    validate() {
        const issues = [];
        for (const p of this.people.values()) {
            // cycle check
            const seen = new Set();
            for (let n = p.parent; n; n = n instanceof marriage ? n.partners[0].parent : n.parent) {
                if (seen.has(n)) { issues.push(`cycle above ${p.name}`); break; }
                seen.add(n);
            }
            // a blended kid should carry every family its parents carry
            if (p.parent instanceof marriage) {
                const union = new Set(p.parent.partners.flatMap(x => x.families));
                const missing = [...union].filter(f => !p.families.includes(f));
                const named = p.families.some(f => families[f]?.blendOf);
                if (missing.length && !named)
                    issues.push(`${p.name} is missing ${missing.join(', ')} (parents: ${p.parent.label})`);
            }
        }
        return issues;
    },
};

export { tree, families, person, marriage, famLabel, swatchColors };