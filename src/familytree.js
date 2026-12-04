//  ΣK family tree data
//  - people form n-ary trees (person.parent / person.children)
//  - a `marriage` is its own node: it joins two people and owns the kids
//  - kids of a marriage are listed under the marriage AND under each partner

// Family registry 
// `id` is what person.families stores. `name` is what people see on the website 
// (null = no official name yet, see famLabel). `blendOf` = a named fam that is 
// really a mix of two older fams (its swatch is drawn from those colors).
// Colors were sampled from the Fall '26 PNG
const families = {
  famA:             { name: null,                        color: '#FFA500', root: 'morganC'   },
  famF:             { name: null,                        color: '#FFEB5B', root: 'lexiG'     },
  famB:             { name: null,                        color: '#FFACEC', root: 'zhane'     },
  famC:             { name: null,                        color: '#F48CA0', root: 'shannon'   },
  famD:             { name: null,                        color: '#DFB0F6', root: 'kelsey'    },
  famE:             { name: null,                        color: '#8CB89F', root: 'sarahC'    },
  famG:             { name: null,                        color: '#169D53', root: 'sophieD'   }, // dark green, descends from Gauri D.'s line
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
  nugget:           { name: 'nugget family',             color: '#FFD51E', root: null        },
  explodingKittens: { name: 'exploding kittens family',  blendOf: ['cat', 'tnt']   },
  fluttercup:       { name: 'fluttercup fam',            blendOf: ['la', 'cat']    },
  firefly:          { name: 'firefly fam',               blendOf: ['music', 'tnt'] },
};

// Display name: official name, else "<founder>'s fam", else the id.
function famLabel(id) {
  const f = families[id];
  if (!f) return id;
  if (f.name) return f.name;
  const root = f.root && tree.people.get(f.root);
  return root ? `${root.name}'s fam` : id;
}

// Flat list of swatch colors for a person (expands blends, de-dupes).
function swatchColors(p) {
  const out = [];
  const add = (id) => {
    const f = families[id];
    if (!f) return;
    if (f.blendOf) f.blendOf.forEach(add);
    else if (!out.includes(f.color)) out.push(f.color);
  };
  p.families.forEach(add);
  return out;
}

class person {
    constructor(id, name, families) {
        this.id = id;
        this.name = name;
        this.families = families;
        this.parent = null;      // a person, a marriage, or null (root)
        this.children = [];      // ALL children: lineage kids + kids of any marriage they're in
        this.marriages = [];
    }

    // The one or two people above this person.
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
    // true if one partner is a sibling of the other (shares a parent node)
    get isSiblingMarriage() {
        const [a, b] = this.partners;
        return !!a.parent && a.parent === b.parent;
    }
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

    // `parent` is a person or a marriage. Kids of a marriage are listed on the
    // marriage and on both partners.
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

// famA
const morganC = tree.add('morganC', 'Morgan C', ['famA']);
const elizaW = tree.addChild(morganC, 'elizaW', 'Eliza W', ['famA']);
const meganH = tree.addChild(elizaW, 'meganH', 'Megan H', ['famA']);
const josephineS = tree.addChild(meganH, 'josephineS', 'Josephine S', ['famA']);
const noveyC = tree.addChild(josephineS, 'noveyC', 'Novey C', ['famA']);
const alexisD = tree.addChild(noveyC, 'alexisD', 'Alexis D', ['famA']);

const katieR = tree.addChild(alexisD, 'katieR', 'Katie R', ['famA']);
const edie = tree.addChild(katieR, 'edie', 'Edie', ['famA']);
const ryanM = tree.addChild(edie, 'ryanM', 'Ryan M', ['famA']);
const savannahW = tree.addChild(edie, 'savannahW', 'Savannah W', ['famA']);
const angelica = tree.addChild(ryanM, 'angelica', 'Angelica', ['famA']);
const emilyB = tree.addChild(angelica, 'emilyB', 'Emily B', ['famA']);

const sydneyM = tree.addChild(alexisD, "sydneyM", 'Sydney M', ['famA']);
const hannahH = tree.addChild(sydneyM, 'hannahH', 'Hannah H', ['famA']);
const stella = tree.addChild(hannahH, 'stella', 'Stella', ['famA']);
const eileenW = tree.addChild(hannahH, 'eileenW', 'Eileen W', ['famA']);
const jillianB = tree.addChild(stella, 'jillianB', 'Jillian B', ['famA']);
const cheyenne = tree.addChild(eileenW, 'cheyenne', 'Cheyenne', ['famA']);

// famf
const lexiG = tree.addChild(josephineS, 'lexiG', 'Lexi G', ['famF']);
const emmaN = tree.addChild(lexiG, 'emmaN', 'Emma N', ['famF']);
const maggieC = tree.addChild(emmaN, 'maggieC', 'Maggie C', ['famF']);
const emilyV = tree.addChild(maggieC, 'emilyV', 'Emily V', ['famF']);
const kendraS = tree.addChild(emmaN, 'kendraS', 'Kendra S', ['famF']);
const daniella = tree.addChild(kendraS, 'daniella', 'Daniella', ['famF']);

const jaxH = tree.addChild(kendraS, 'jaxH', 'Jax H', ['famF']);
const bree = tree.addChild(jaxH, 'bree', 'Bree', ['famF']);
const ellaD = tree.addChild(jaxH, 'ellaD', 'Ella D', ['famF']);

const sophia = tree.addChild(kendraS, 'sophia', 'Sophia', ['famF']);
const sophiaM = tree.addChild(sophia, 'sophiaM', 'Sophia M', ['famF']);
const kristenE = tree.addChild(sophiaM, 'kristenE', 'Kristen E', ['famF']);
const isabellaM = tree.addChild(kristenE, 'isabellaM', 'Isabella M', ['famF']);
const myaS = tree.addChild(isabellaM, 'myaS', 'Mya S', ['famF']);
const emiU = tree.addChild(myaS, 'emiU', 'Emi U', ['famF']);
const jordanH = tree.addChild(emiU, 'jordanH', 'Jordan H', ['famF']);
const carysC = tree.addChild(jordanH, 'carysC', 'Carys C', ['famF']);
const anneka = tree.addChild(carysC, 'anneka', 'Anneka', ['famF']);

//dumptruck fam(s)
// left matriarchs 
const katieK = tree.add('katieK', 'Katie K', ['dumptruckL']);
const irisV = tree.addChild(katieK, 'irisV', 'Iris V', ['dumptruckL']);
const brendaV = tree.addChild(irisV, 'brendaV', 'Brenda V', ['dumptruckL']);

const asilla = tree.addChild(brendaV, 'asilla', 'Asilla', ['dumptruckL']);
const alexisR = tree.addChild(asilla, 'alexisR', 'Alexis R', ['dumptruckL']);
const maddyH = tree.addChild(asilla, 'maddyH', 'Maddy H', ['dumptruckL']);
const christinaA = tree.addChild(maddyH, 'christinaA', 'Christina A', ['dumptruckL']);

const nadineM = tree.addChild(brendaV, 'nadineM', 'Nadine M', ['dumptruckL']);
const meganBdumptruck = tree.addChild(brendaV, 'meganBdumptruck', 'Megan B', ['dumptruckL']);
const mckennaE = tree.addChild(meganBdumptruck, 'mckennaE', 'McKenna E', ['dumptruckL']);
const kayaW = tree.addChild(meganBdumptruck, 'kayaW', 'Kaya W', ['dumptruckL']);
const zoeI = tree.addChild(kayaW, 'zoeI', 'Zoe I', ['dumptruckL']);

const rishikaK = tree.addChild(nadineM, 'rishikaK', 'Rishika K', ['dumptruckL']);
const natasjaH = tree.addChild(rishikaK, 'natasjaH', 'Natasja H', ['dumptruckL']);
const haley = tree.addChild(rishikaK, 'haley', 'Haley R', ['dumptruckL']);
const evaI = tree.addChild(haley, 'evaI', 'Eva I', ['dumptruckL']);

const hannahR = tree.addChild(rishikaK, 'hannahR', 'Hannah R', ['dumptruckL']);
const ikumiM = tree.addChild(hannahR, 'ikumiM', 'Ikumi M', ['dumptruckL']);
const ceceC = tree.addChild(hannahR, 'ceceC', 'Cece C', ['dumptruckL']);
const catH = tree.addChild(ceceC, 'catH', 'Cat H', ['dumptruckL']);
const fionaW = tree.addChild(catH, 'fionaW', 'Fiona W', ['dumptruckL']);
const kylie = tree.addChild(fionaW, 'kylie', 'Kylie', ['dumptruckL']);

// famf x dumptruck fam 
const mZoeMya = tree.marry(zoeI, myaS);
const aceR = tree.addChild(mZoeMya, 'aceR', 'Ace R', ['famF', 'dumptruckL']);
const erinD = tree.addChild(aceR, 'erinD', 'Erin Davis', ['famF', 'dumptruckL']);
const kassieH = tree.addChild(erinD, 'kassieH', 'Kassie H', ['famF', 'dumptruckL']);
const eliana = tree.addChild(kassieH, 'eliana', 'Eliana', ['famF', 'dumptruckL']);
const lillyH = tree.addChild(eliana, 'lillyH', 'Lilly H', ['famF', 'dumptruckL']);

// right matriarchs
const ailinh = tree.add('ai-linh', 'Ai-linh', ['dumptruckR']);
const abbyW = tree.addChild(ailinh, 'abbyW', 'Abby W', ['dumptruckR']);
const annaH = tree.addChild(abbyW, 'annaH', 'Anna H', ['dumptruckR']);
const belenZ = tree.addChild(annaH, 'belenZ', 'Belen Z', ['dumptruckR']);
const moyaH = tree.addChild(belenZ, 'moyaH', 'Moya H', ['dumptruckR']);

const yasmin = tree.addChild(ailinh, 'yasmin', 'Yasmin', ['dumptruckR']);

const mYasminBrendaV = tree.marry(brendaV, yasmin);

const emilia = tree.addChild(yasmin, 'emilia', 'Emilia', ['dumptruckR']);
const abbyLindhout = tree.addChild(emilia, 'abbyLindhout', 'Abby Lindhout', ['dumptruckR']);
const jamieO = tree.addChild(abbyLindhout, 'jamieO', 'Jamie O', ['dumptruckR']);

const lillieD = tree.addChild(yasmin, 'lillieD', 'Lillie D', ['dumptruckR']);
const haileyR = tree.addChild(yasmin, 'haileyR', 'Hailey R', ['dumptruckR']);
const mlillieDHaileyR = tree.marry(lillieD, haileyR);

const camM = tree.addChild(mlillieDHaileyR, 'camM', 'Cam M', ['dumptruckR']);
const jordanM = tree.addChild(camM, 'jordanM', 'Jordan M', ['dumptruckR']);
const elyseG = tree.addChild(camM, 'elyseG', 'Elyse G', ['dumptruckR']);
const eliseG = tree.addChild(elyseG, 'eliseG', 'Elise G', ['dumptruckR']);

const chongjiu = tree.addChild(camM, 'chongjiu', 'Chongjiu', ['dumptruckR']);
const charlotteT = tree.addChild(camM, 'charlotteT', 'Charlotte T', ['dumptruckR']);
const adriannaA = tree.addChild(charlotteT, 'adriannaA', 'Adrianna A', ['dumptruckR']);
const desareeH = tree.addChild(adriannaA, 'desareeH', 'Desaree H', ['dumptruckR']);

// Christina A. (dumptruck L) x Adrianna A. (dumptruck R) 
const mChristinaAdrianna = tree.marry(christinaA, adriannaA);
const laurenW = tree.addChild(mChristinaAdrianna, 'laurenW', 'Lauren W', ['dumptruckL', 'dumptruckR']);

const audreyK = tree.addChild(mlillieDHaileyR, 'audreyK', 'Audrey K', ['dumptruckR']);
const jordynD = tree.addChild(mlillieDHaileyR, 'jordynD', 'Jordyn D', ['dumptruckR']);
const mJordynDAudreyK = tree.marry(audreyK, jordynD);

const oliviaS = tree.addChild(mJordynDAudreyK, 'oliviaS', 'Olivia S', ['dumptruckR']);
const corrineH = tree.addChild(oliviaS, 'corrineH', 'Corrine H', ['dumptruckR']);
const avaH = tree.addChild(corrineH, 'avaH', 'Ava H', ['dumptruckR']);
const isabelD = tree.addChild(avaH, 'isabelD', 'Isabel D', ['dumptruckR']);
const isabelleD = tree.addChild(isabelD, 'isabelleD', 'Isabelle D', ['dumptruckR']);
const hannahB = tree.addChild(avaH, 'hannahB', 'Hannah B', ['dumptruckR']);

const gauriD = tree.addChild(charlotteT, 'gauriD', "Gauri D", ['dumptruckR']);
const rebeccaG = tree.addChild(gauriD, 'rebeccaG', 'Rebecca G', ['famG']);
const sophieD = tree.addChild(rebeccaG, 'sophieD', 'Sophie D', ['famG']);
const caitlinN = tree.addChild(sophieD, 'caitlinN', 'Caitlin N', ['famG']);
const asia = tree.addChild(caitlinN, 'asia', 'Asia', ['famG']);
const heidiL = tree.addChild(asia, 'heidiL', 'Heidi L', ['famG']);

const ellaDirkx = tree.add('ellaDirkx', 'Ella Dirkx', ['famG']);
const aliseP = tree.addChild(ellaDirkx, 'aliseP', 'Alise P', ['famG']);
const celineM = tree.addChild(aliseP, 'celineM', 'Celine M', ['famG']);

const mEllaDirkxSophieD = tree.marry(ellaDirkx, sophieD);
const ellaBu = tree.addChild(mEllaDirkxSophieD, 'ellaBu', 'Ella Bu', ['famG']);

const mJordanNatasja = tree.marry(jordanM, natasjaH);
const lydiaJ = tree.addChild(mJordanNatasja, 'lydiaJ', 'Lydia J', ['dumptruckL', 'dumptruckR']);

// dumptruck fam x fam f
const mAnnekaCeline = tree.marry(anneka, celineM);
const scarlett = tree.addChild(mAnnekaCeline, 'scarlett', 'Scarlett', ['famG', 'famF']);
const gemma = tree.addChild(scarlett, 'gemma', 'Gemma', ['famG', 'famF']);
const blake = tree.addChild(scarlett, 'blake', 'Blake', ['famG', 'famF']);

// pink family
const fionaT = tree.add('fionaT', 'Fiona T', ['pink']);
const kiaraS = tree.addChild(fionaT, 'kiaraS', 'Kiara S', ['pink']);
const kayleenG = tree.addChild(kiaraS, 'kayleenG', 'Kayleen G', ['pink']);
const mariaN = tree.addChild(kayleenG, 'mariaN', 'Maria N', ['pink']);
const mariannaOW = tree.addChild(mariaN, 'mariannaOW', 'Marianna O.W.', ['pink']);

const aylinP = tree.addChild(kayleenG, 'aylinP', 'Aylin P', ['pink']);
const cjA = tree.addChild(aylinP, 'cjA', 'CJ A', ['pink']);
const miaB = tree.addChild(cjA, 'miaB', 'Mia B', ['pink']);
const maliaC = tree.addChild(miaB, 'maliaC', 'Malia C', ['pink']);
const elia = tree.addChild(maliaC, 'elia', 'Elia', ['pink']);

const anaU = tree.addChild(cjA, 'anaU', 'Ana U', ['pink']);
const liljaP = tree.addChild(anaU, 'liljaP', 'Lilja P', ['pink']);

const thandiC = tree.addChild(anaU, 'thandiC', 'Thandi C', ['pink']);
const saraQ = tree.addChild(thandiC, 'saraQ', 'Sara Q', ['pink']);
const sarahB = tree.addChild(thandiC, 'sarahB', 'Sarah B', ['pink']);
const aurora = tree.addChild(sarahB, 'aurora', 'Aurora', ['pink']);
const diana = tree.addChild(aurora, 'diana', 'Diana', ['pink']);

const aaryaaB = tree.addChild(anaU, 'aaryaaB', 'Aaryaa B', ['pink']);
const jayden = tree.addChild(aaryaaB, 'jayden', 'Jayden', ['pink']);
const charis = tree.addChild(jayden, 'charis', 'Charis', ['pink']);
const kaycie = tree.addChild(charis, 'kaycie', 'Kaycie', ['pink']);

// dumptruck fam x pink family
const mHannahAaryaa = tree.marry(hannahB, aaryaaB);
const emme = tree.addChild(mHannahAaryaa, 'emme', 'Emme', ['dumptruckR', 'pink']);

// la fam 
const chloeM = tree.add('chloeM', "Chloe M", ['la']);
const carlyS = tree.addChild(chloeM, 'carlyS', "Carly S", ['la']);

const saraC = tree.addChild(carlyS, 'saraC', 'Sara C', ['la']);
const meganB = tree.addChild(carlyS, 'meganB', 'Megan B', ['la']);

const vivianC = tree.addChild(saraC, 'vivianC', 'Vivian C', ['la']);
const cari = tree.addChild(vivianC, 'car', 'Cari', ['la']);
const emily = tree.addChild(cari, 'emily', 'Emily', ['la']);
const zoeL = tree.addChild(cari, 'zoeL', 'Zoe L', ['la']);

const alyS = tree.addChild(emily, 'alyS', 'Aly S', ['la']);
const phoebe = tree.addChild(alyS, 'phoebe', "Phoebe", ['la']);

const jennyP = tree.addChild(phoebe, 'jennyP', "Jenny P", ['la']);
const oliviaH = tree.addChild(phoebe, 'oliviaH', 'Olivia H', ['la']);

const kristinaM = tree.addChild(jennyP, 'kristinaM', "Kristina M", ['la']);
const paigeH = tree.addChild(jennyP, 'paigeH', 'Paige H', ['la']);

const natalieK = tree.addChild(paigeH, 'natalieK', 'Natalie K', ['la']);
const kateS = tree.addChild(natalieK, 'kateS', 'Kate S', ['la']);

const brooklynS = tree.addChild(paigeH, 'brooklynS', 'Brooklyn S', ['la']);
const ellieA = tree.addChild(brooklynS, 'ellieA', 'Ellie A', ['la']);

const sofiaC = tree.addChild(brooklynS, 'sofiaC', 'Sofia C', ['la']);
const mishikaK = tree.addChild(sofiaC, 'mishikaK', 'Mishika K', ['la']);
const bierK = tree.addChild(mishikaK, 'bierK', 'Bier K', ['la']);

const lucyB = tree.addChild(oliviaH, 'lucyB', 'Lucy B', ['la']);
const alexaM = tree.addChild(lucyB, 'alexaM', 'Alexa M', ['la']);

const laurenR = tree.addChild(alexaM, 'laurenR', 'Lauren R', ['la']);
const sarahM = tree.addChild(laurenR, 'sarahM', 'Sarah M', ['la']);
const teresaR = tree.addChild(laurenR, 'teresaR', 'Teresa R', ['la']);

// tequila family 
const lindsayG = tree.add('lindsayG', "Lindsay G", ['tequila'], josephineS);
const emilyC = tree.addChild(lindsayG, 'emilyC', 'Emily C', ['tequila']);
const meredithC = tree.addChild(emilyC, 'meredithC', 'Meredith C', ['tequila']);

const caroline = tree.addChild(meredithC, 'caroline', 'Caroline', ['tequila']);
const allyP = tree.addChild(caroline, 'allyP', 'Allie P', ['tequila']);
const astridF = tree.addChild(allyP, 'astridF', 'Astrid F', ['tequila']);
const zoeN = tree.addChild(allyP, 'zoeN', 'Zoe N', ['tequila']);

const jillian = tree.addChild(meredithC, 'jillian', 'Jillian', ['tequila']);
const anna = tree.addChild(jillian, 'anna', 'Anna', ['tequila']);
const rachelle = tree.addChild(anna, 'rachelle', 'Rachelle', ['tequila']);
const heatherB = tree.addChild(jillian, 'heatherB', 'Heather B', ['tequila']);

const peiT = tree.addChild(emilyC, 'peiT', 'Pei T', ['tequila']);
const samC = tree.addChild(peiT, 'samC', 'Sam C', ['tequila']);

// la fam x tequila family 
const mOliviaAstrid = tree.marry(astridF, oliviaH);
const savB = tree.addChild(mOliviaAstrid, 'savB', 'Sav B', ['la', 'tequila']);
const emileeM = tree.addChild(savB, 'emileeM', 'Emilee M', ['la', 'tequila']);
const carissaV = tree.addChild(emileeM, 'carissaV', 'Carissa V', ['la', 'tequila']);
const kimia = tree.addChild(carissaV, 'kimia', 'Kimia', ['la', 'tequila']);

// famB
const zhane = tree.add('zhane', 'Zhane', ['famB']);
const eleanor = tree.addChild(zhane, 'eleanor', 'Eleanor', ['famB']);
const angie = tree.addChild(zhane, 'angie', 'Angie', ['famB']);
const laurenH = tree.addChild(zhane, 'laurenH', 'Lauren H', ['famB']);

const mansiL = tree.addChild(eleanor, 'mansiL', 'Mansi L', ['famB']);

const isabellaG = tree.addChild(angie, 'isabellaG', 'Isabella G', ['famB']);
const isaL = tree.addChild(isabellaG, 'isaL', 'Isa L', ['famB']);
const helenG = tree.addChild(isabellaG, 'helenG', 'Helen G', ['famB']);

// Chongjiu G. x Helen G 
const mChongjiuHelenG = tree.marry(chongjiu, helenG);
const jinhua = tree.addChild(mChongjiuHelenG, 'jinhua', 'Jinhua', ['famB', 'dumptruckR']);
const badriaK = tree.addChild(mChongjiuHelenG, 'badriaK', 'Badria K', ['famB', 'dumptruckR']);

// famB x tequila fam
const mZoeIsa = tree.marry(zoeN, isaL);
const saraP = tree.addChild(mZoeIsa, 'saraP', 'Sara P', ['famB', 'tequila']);
const shizuka = tree.addChild(mZoeIsa, 'shizuka', 'Shizuka', ['famB', 'tequila']);

// famC famE
const shannon = tree.add('shannon', 'Shannon', ['famC']);
const anneMarie = tree.addChild(shannon, 'anneMarie', "Anne Marie", ['famC']);
const aubrey = tree.addChild(anneMarie, 'aubrey', 'Aubrey', ['famC']);
const tenley = tree.addChild(aubrey, 'tenley', 'Tenley', ['famC']);
const amanda = tree.addChild(aubrey, 'amanda', 'Amanda', ['famC']);
const janeGreen = tree.addChild(amanda, 'janeGreen', 'Jane Green', ['famC']);
const lucia = tree.addChild(janeGreen, 'lucia', 'Lucia', ['famC']);

// famD
const kelsey = tree.addChild(shannon, 'kelsey', 'Kelsey', ['famD']);
const kayla = tree.addChild(kelsey, 'kayla', 'Kayla', ['famD']);
const allie = tree.addChild(kayla, 'allie', 'Allie', ['famD']);
const zoe = tree.addChild(allie, 'zoe', 'Zoe', ['famD']);
const jen = tree.addChild(zoe, 'jen', 'Jen', ['famD']);
const micks = tree.addChild(jen, 'micks', 'Micks', ['famD']);
const nawalS = tree.addChild(micks, 'nawalS', 'Nawal S', ['famD']);
const jasM = tree.addChild(nawalS, 'jasM', 'Jas M', ['famD']);

//famE
const sarahC = tree.addChild(jen, 'sarahC', 'Sarah C', ['famE']);
const carsonT = tree.addChild(sarahC, 'carsonT', 'Carson T', ['famE']);
const meganD = tree.addChild(carsonT, 'meganD', 'Megan D', ['famE']);
const chantelT = tree.addChild(carsonT, 'chantelT', 'Chantel T', ['famE']);
const gabbyL = tree.addChild(carsonT, 'gabbyL', 'Gabby L', ['famE']);
const hannahC = tree.addChild(gabbyL, 'hannahC', 'Hannah C', ['famE']);
const annabelleP = tree.addChild(hannahC, 'annabelleP', 'Annabelle P', ['famE']);
const iris = tree.addChild(hannahC, 'iris', 'Iris', ['famE']);
const mIrisShizuka = tree.marry(shizuka, iris); 

// famE x famB x tequila family
const djanaya = tree.addChild(mIrisShizuka, 'djanaya', 'Djanaya', ['famB', 'tequila', 'famE']);

// sab family
const sheila = tree.addChild(lucia, 'sheila', 'Sheila', ['sab']);
const danielle = tree.addChild(sheila, 'danielle', 'Danielle', ['sab']);
const delaneyM = tree.addChild(danielle, 'delaneyM', 'Delaney M', ['sab']);
const aliciaS = tree.addChild(danielle, 'aliciaS', 'Alicia S', ['sab']);
const haleyR = tree.addChild(delaneyM, 'haleyR', 'Haley R', ['sab']);
const lucilleS = tree.addChild(haleyR, 'lucilleS', 'Lucille S', ['sab']);
const abbyK = tree.addChild(lucilleS, 'abbyK', 'Abby K', ['sab']);

const addieB = tree.addChild(abbyK, 'addieB', 'Addie B', ['sab']);
const claireB = tree.addChild(addieB, 'claireB', 'Claire B', ['sab']);
const rica = tree.addChild(claireB, 'rica', 'Rica', ['sab']);
const aria = tree.addChild(claireB, 'aria', 'Aria', ['sab']);

const lilyH = tree.addChild(abbyK, 'lilyH', 'Lily H', ['sab']);
const gisselle = tree.addChild(lilyH, 'gisselle', 'Gisselle', ['sab']);
const sydneyK = tree.addChild(lilyH, 'sydneyK', 'Sydney K', ['sab']);
const amandaM = tree.addChild(sydneyK, 'amandaM', 'Amanda M', ['sab']);

const kaiya = tree.addChild(sydneyK, 'kaiya', 'Kaiya', ['sab']);
const teagan = tree.addChild(kaiya, 'teagan', 'Teagan', ['sab']);
const marycarla = tree.addChild(kaiya, 'marycarla', 'MaryCarla', ['sab']);
const paigeP = tree.addChild(kaiya, 'paigeP', 'Paige P', ['sab']);
const elizabethC = tree.addChild(kaiya, 'elizabethC', 'Elizabeth C', ['sab']);

// cat family
const riesaS = tree.add('riesaS', 'Riesa S', ['cat']);
const oliviaHokama = tree.addChild(riesaS, 'oliviaHokama', 'Olivia Hokama', ['cat']);
const caitlinC = tree.addChild(oliviaHokama, 'caitlinC', 'Caitlin C', ['cat']);
const allyW =  tree.addChild(caitlinC, 'allyW', 'Ally W', ['cat']);
const jackieL =  tree.addChild(allyW, 'jackieL', 'Jackie L', ['cat']);
const annalisaM =  tree.addChild(jackieL, 'annalisaM', 'Annalisa M', ['cat']);
const rivckaM =  tree.addChild(annalisaM, 'rivckaM', 'Rivcka M', ['cat']);
const lilyM = tree.addChild(annalisaM, 'lilyM', 'Lily M', ['cat']);

// tea family
const hannahT = tree.add('hannahT', 'Hannah T', ['tea']);
const mirandaR = tree.addChild(hannahT, 'mirandaR', 'Miranda R', ['tea']);
const kaitlinN = tree.addChild(hannahT, 'kaitlinN', 'Kaitlin N', ['tea']);
const alyssaS = tree.addChild(hannahT, 'alyssaS', 'Alyssa S', ['tea']);
const jessieK = tree.addChild(alyssaS, 'jessieK', 'Jessie K', ['tea']);

const christinaG = tree.addChild(jessieK, 'christinaG', 'Christina G', ['tea']);
const ahnnah = tree.addChild(jessieK, 'ahnnah', 'Ahnnah', ['tea']);
const sarahS = tree.addChild(jessieK, 'sarahS', 'Sarah S', ['tea']);
const emmaW = tree.addChild(sarahS, 'emmaW', 'Emma W', ['tea']);

const melissaP = tree.addChild(jessieK, 'melissaP', 'Melissa P', ['tea']);
const ananyaR = tree.addChild(melissaP, 'ananyaR', 'Ananya R', ['tea']);
const hannahBP = tree.addChild(ananyaR, 'hannahBP', 'Hannah B.P.', ['tea']);
const rachelP = tree.addChild(hannahBP, 'rachelP', 'Rachel P', ['tea']);
const maggie = tree.addChild(rachelP, 'maggie', 'Maggie', ['tea']);
const njB = tree.addChild(rachelP, 'njB', 'N.J. B', ['tea']);
const alyssaJ = tree.addChild(njB, 'alyssaJ', 'Alyssa J', ['tea']);
const aaliyahM = tree.addChild(alyssaJ, 'aaliyahM', 'Aaliyah M', ['tea']);

const madisonM = tree.addChild(jessieK, 'madisonM', 'Madison M', ['tea']);
const marissaP = tree.addChild(madisonM, 'marissaP', 'Marissa P', ['tea']);
const maddiE = tree.addChild(marissaP, 'maddiE', 'Maddi E', ['tea']);
const carolineC = tree.addChild(maddiE, 'carolineC', 'Caroline C', ['tea']);

const ellaB = tree.addChild(maddiE, 'ellaB', 'Ella B', ['tea']);
const chloeA = tree.addChild(ellaB, 'chloeA', 'Chloe A', ['tea']);
const chloeC = tree.addChild(ellaB, 'chloeC', 'Chloe C', ['tea']);
const emiA = tree.addChild(chloeC, 'emiA', 'Emi A', ['tea']);
const tamara = tree.addChild(emiA, 'tamara', 'Tamara', ['tea']);

const sonaliB = tree.addChild(chloeC, 'sonaliB', 'Sonali B', ['tea']);
const maliaS = tree.addChild(sonaliB, 'maliaS', 'Malia S', ['tea']);
const ainslie = tree.addChild(maliaS, 'ainslie', 'Ainslie', ['tea']);
const oliviaM = tree.addChild(ainslie, 'oliviaM', 'Olivia M', ['tea']);
const isabelaS = tree.addChild(ainslie, 'isabelaS', 'Isabela S', ['tea']);
const sandra = tree.addChild(ainslie, 'sandra', 'Sandra', ['tea']);

const meghan = tree.addChild(sonaliB, 'meghan', 'Meghan', ['tea']);
const cooper = tree.addChild(meghan, 'cooper', 'Cooper', ['tea']);
const katieM = tree.addChild(meghan, 'katieM', 'Katie M', ['tea']);
const valerie = tree.addChild(katieM, 'valerie', 'Valerie', ['tea']);
const ashley = tree.addChild(katieM, 'ashley', 'Ashley', ['tea']);

// tea familiy x dumptruck fam 
const mLydiaCaroline = tree.marry(lydiaJ, carolineC);
const jasmineJ = tree.addChild(mLydiaCaroline, 'jasmineJ', "Jasmine J", ['tea', 'dumptruckL', 'dumptruckR']);
const biancaE = tree.addChild(mLydiaCaroline, 'biancaE', 'Bianca E', ['tea', 'dumptruckL', 'dumptruckR']); 
const mBiancaAdrianna = tree.marry(biancaE, adriannaA);
const helenM = tree.addChild(mBiancaAdrianna, 'helenM', 'Helen M', ['tea', 'dumptruckL', 'dumptruckR']);
const aaliyahK = tree.addChild(mBiancaAdrianna, 'aaliyahK', 'Aaliyah K', ['tea', 'dumptruckL', 'dumptruckR']);
const jayrinX = tree.addChild(jasmineJ, 'jayrinX', "Jayrin X", ['tea', 'dumptruckL', 'dumptruckR']);
const haileyC = tree.addChild(jayrinX, 'haileyC', "Hailey C", ['tea', 'dumptruckL', 'dumptruckR']);

// tea family x dumptruck fam x famf
const mHaileyEliana = tree.marry(haileyC, eliana);
const mariaH = tree.addChild(mHaileyEliana, 'mariaH', 'Maria H', ['famF', 'dumptruckL', 'tea', 'dumptruckR']);

// tea family x dumptruck fam x sab family
const mHaileyAmanda = tree.marry(haileyC, amandaM);
const maya = tree.addChild(mHaileyAmanda, 'maya', 'Maya', ['sab', 'tea', 'dumptruckL', 'dumptruckR']);
const juliaBi = tree.addChild(maya, 'juliaBi', 'Julia B', ['sab', 'tea', 'dumptruckL', 'dumptruckR']);
const elizabethR = tree.addChild(maya, 'elizabethR', 'Elizabeth R', ['sab', 'tea', 'dumptruckL', 'dumptruckR']);

// aurora borealis family
const samS = tree.addChild(mirandaR, 'samS', 'Sam S', ['aurora']);
const shaniaJ = tree.addChild(samS, 'shaniaJ', 'Shania J', ['aurora']);
const aleceS = tree.addChild(samS, 'aleceS', 'Alece S', ['aurora']);
const taylorB = tree.addChild(aleceS, 'taylorB', 'Taylor B', ['aurora']);
const kathrynS = tree.addChild(taylorB, 'kathrynS', 'Kathryn S', ['aurora']);
const thaliaF = tree.addChild(kathrynS, 'thaliaF', 'Thalia Felice', ['aurora']);
const kikiC = tree.addChild(thaliaF, 'kikiC', 'Kiki C', ['aurora']);

const jocelynL = tree.addChild(thaliaF, 'jocelynL', 'Jocelyn L', ['aurora']);
const gretaM = tree.addChild(jocelynL, 'gretaM', 'Greta M', ['aurora']);
const taylorBes = tree.addChild(gretaM, 'taylorBes', 'Taylor Bes', ['aurora']);

const beccaS = tree.addChild(jocelynL, 'beccaS', 'Becca S', ['aurora']);
const natalieM = tree.addChild(beccaS, 'natalieM', 'Natalie M', ['aurora']);
const courtney = tree.addChild(natalieM, 'courtney', 'Courtney', ['aurora']);
const elsa = tree.addChild(natalieM, 'elsa', 'Elsa', ['aurora']);
const addi = tree.addChild(elsa, 'addi', 'Addi', ['aurora']);

// TnT family
const aviA = tree.addChild(heatherB, 'aviA', 'Avi A', ['tnt']);
const oliviaMy = tree.addChild(aviA, 'oliviaMy', 'Olivia Myhre', ['tnt']);

const emilyW = tree.addChild(christinaG, 'emilyW', 'Emily W', ['tnt']);
const ceceliaL = tree.addChild(emilyW, 'ceceliaL', 'Cecelia L', ['tnt']);
const tayA = tree.addChild(ceceliaL, 'tayA', 'Tay A', ['tnt']);

const juliaA = tree.addChild(emilyW, 'juliaA', 'Julia A', ['tnt']);
const mJuliaOlivia = tree.marry(juliaA, oliviaMy);
const clareM = tree.addChild(mJuliaOlivia, 'clareM', 'Clare M', ['tnt']);
const alissaJ = tree.addChild(mJuliaOlivia, 'alissaJ', 'Alissa J', ['tnt']);

const sydney = tree.addChild(alissaJ, 'sydney', 'Sydney', ['tnt']);
const maryn = tree.addChild(sydney, 'maryn', 'Maryn', ['tnt']);

// exploding kittens fam
const mLilyClare = tree.marry(lilyM, clareM);
const carmenR = tree.addChild(mLilyClare, 'carmenR', 'Carmen R', ['explodingKittens']);
const juliaB = tree.addChild(mLilyClare, 'juliaB', 'Julia Blount', ['explodingKittens']);
const melodyH = tree.addChild(juliaB, 'melodyH', 'Melody H', ['explodingKittens']);
const mckennaA = tree.addChild(juliaB, 'mckennaA', 'McKenna A', ['explodingKittens']);

// fluttercup fam
const mRivckaBier = tree.marry(rivckaM, bierK);
const amyF = tree.addChild(mRivckaBier, 'amyF', 'Amy F', ['la', 'cat', 'fluttercup']);
const coletteA = tree.addChild(mRivckaBier, 'coletteA', 'Colette A', ['la', 'cat', 'fluttercup']);
const sofiaS = tree.addChild(mRivckaBier, 'sofiaS', 'Sofia S', ['la', 'cat', 'fluttercup']);

const raika = tree.addChild(coletteA, 'raika', 'Raika', ['la', 'cat', 'fluttercup']);
const edith = tree.addChild(sofiaS, 'edith', 'Edith', ['la', 'cat', 'fluttercup']);

// music family
const kendall = tree.add('kendall', 'Kendall', ['music']);
const lauren = tree.addChild(kendall, 'lauren', 'Lauren', ['music']);
const marina = tree.addChild(lauren, 'marina', 'Marina', ['music']);
const talia = tree.addChild(marina, 'talia', 'Talia', ['music']);
const lexus = tree.addChild(kendall, 'lexus', 'Lexus', ['music']);
const kendallJr = tree.addChild(lexus, 'kendallJr', 'Kendall', ['music']);

const stephanie = tree.addChild(lexus, 'stephanie', 'Stephanie', ['music']);
const caitlynB = tree.addChild(stephanie, 'caitlynB', 'Caitlyn B', ['music']);
const fumika = tree.addChild(caitlynB, 'fumika', 'Fumika', ['music']);

const carlyC = tree.addChild(lexus, 'carlyC', 'Carly C', ['music']);
const alaina = tree.addChild(carlyC, 'alaina', 'Alaina', ['music']);
const leigh = tree.addChild(alaina, 'leigh', 'Leigh', ['music']);
const janeG = tree.addChild(leigh, 'janeG', 'Jane G', ['music']);

const emmaT = tree.addChild(carlyC, 'emmaT', 'Emma T', ['music']);
const joe = tree.addChild(emmaT, 'joe', 'Joe', ['music']);

const camV = tree.addChild(emmaT, 'camV', 'Cam V', ['music']);
const katieA = tree.addChild(camV, 'katieA', 'Katie A', ['music']);
const sophieF = tree.addChild(katieA, 'sophieF', 'Sophie F', ['music']);
const sophieHa = tree.addChild(katieA, 'sophieHa', 'Sophie Halgren', ['music']);
const maddyW = tree.addChild(sophieHa, 'maddyW', 'Maddy W', ['music']);
const syN = tree.addChild(sophieHa, 'syN', 'Sy N', ['music']);
const zoey = tree.addChild(syN, 'zoey', 'Zoey', ['music']);

const sol = tree.addChild(emmaT, 'sol', 'Sol', ['music']);

const nandini = tree.addChild(sol, 'nandini', 'Nandini', ['music']);
const katieS = tree.addChild(nandini, 'katieS', 'Katie S', ['music']);
const isabellaP = tree.addChild(katieS, 'isabellaP', 'Isabella P', ['music']);
const helenaS = tree.addChild(katieS, 'helenaS', 'Helena S', ['music']);

const sophieH = tree.addChild(sol, 'sophieH', 'Sophie H', ['music']);
const paigeHa = tree.addChild(sophieH, 'paigeHa', 'Paige Hayward', ['music']);
const alexS = tree.addChild(paigeHa, 'alexS', 'Alex Scoog', ['music']);
const dina = tree.addChild(alexS, 'dina', 'Dina Tsang', ['music']);
const madison = tree.addChild(dina, 'madison', 'Madison', ['music']);
const daniellaT = tree.addChild(sophieH, 'daniellaT', 'Dani Tsang', ['music']);
const samM = tree.addChild(daniellaT, 'samM', 'Sam M', ['music']);

// firefly fam
const mMarynMaddy = tree.marry(maryn, maddyW);
const sharayu = tree.addChild(mMarynMaddy, 'sharayu', 'Sharayu', ['firefly']);
const parker = tree.addChild(mMarynMaddy, 'parker', 'Parker', ['firefly']);
const chloeJ = tree.addChild(sharayu, 'chloeJ', 'Chloe J', ['firefly']);
const kaira = tree.addChild(parker, 'kaira', 'Kaira', ['firefly']);

// the hexes 
const ann = tree.add('ann', 'Ann', ['hexes']);
const jessica = tree.addChild(ann, 'jessica', 'Jessica', ['hexes']);
const sammy = tree.addChild(jessica, 'sammy', 'Sammy', ['hexes']);
const kaitlyn = tree.addChild(sammy, 'kaitlyn', 'Kaitlyn', ['hexes']);

const sarah = tree.addChild(jessica, 'sarah', 'Sarah', ['hexes']);
const alexisDi = tree.addChild(sarah, 'alexisDi', 'Alexis Dittoe', ['hexes']);
const brendaF = tree.addChild(alexisDi, 'brendaF', 'Brenda F', ['hexes']);
const sashaG = tree.addChild(brendaF, 'sashaG', 'Sasha G', ['hexes']);
const amythest = tree.addChild(sashaG, 'amythest', 'Amythest', ['hexes']);

const sashaM = tree.addChild(sashaG, 'sashaM', 'Sasha M', ['hexes']);
const roseH = tree.addChild(sashaG, 'roseH', 'Rose H', ['hexes']);

const aditiM = tree.addChild(roseH, 'aditiM', 'Aditi M', ['hexes']);
const savannaR = tree.addChild(aditiM, 'savannaR', 'Savanna R', ['hexes']);
const vanessaP = tree.addChild(savannaR, 'vanessaP', 'Vanessa P', ['hexes']);
const britneyI = tree.addChild(vanessaP, 'britneyI', 'Britney I', ['hexes']);
const avaM = tree.addChild(vanessaP, 'avaM', 'Ava M', ['hexes']);
const makenzie = tree.addChild(britneyI, 'makenzie', 'Makenzie', ['hexes']);
const sarra = tree.addChild(makenzie, 'sarra', 'Sarra', ['hexes']);
const michelleN = tree.addChild(makenzie, 'michelleN', 'Michelle N', ['hexes']);
const kayleeH = tree.addChild(michelleN, 'kayleeH', 'Kaylee H', ['hexes']);
const sophieBP = tree.addChild(michelleN, 'sophieBP', 'Sophie B.P.', ['hexes']);

const mMakenzieTaylor = tree.marry(makenzie, taylorBes);
const kieraS = tree.addChild(mMakenzieTaylor, 'kieraS', 'Kiera S', ['hexes', 'aurora']);

const mSashaRose = tree.marry(sashaM, roseH); 
const katW = tree.addChild(mSashaRose, 'katW', 'Kat W', ['hexes']);
const bridgetS = tree.addChild(katW, 'bridgetS', 'Bridget S', ['hexes']);
const jacquiG = tree.addChild(katW, 'jacquiG', 'Jacqui G', ['hexes']);
const katherineB = tree.addChild(jacquiG, 'katherineB', 'Katherine Bromet', ['hexes']);
const annaV = tree.addChild(katherineB, 'annaV', 'Anna Vannoy', ['hexes']);
const brittanyR = tree.addChild(annaV, 'brittanyR', 'Brittany R', ['hexes']);
const annabella = tree.addChild(brittanyR, 'annabella', 'Annabella', ['hexes']);

// boujee family
const allysonY = tree.add('allysonY', 'Allyson', ['boujee']);
const sydneyR = tree.addChild(allysonY, 'sydneyR', 'Sydney R', ['boujee']);

const samH = tree.addChild(sydneyR, 'samH', 'Sam H', ['boujee']);
const kathyH = tree.addChild(samH, 'kathyH', 'Kathy H', ['boujee']);
const sarahCBoujee = tree.addChild(kathyH, 'sarahCBoujee', 'Sarah C', ['boujee']);
const abbyLang = tree.addChild(sarahCBoujee, 'abbyLang', 'Abby Lang', ['boujee']);

const emilyN = tree.addChild(sydneyR, 'emilyN', 'Emily N', ['boujee']);
const karlieD = tree.addChild(emilyN, 'karlieD', 'Karlie D', ['boujee']);
const giseleC = tree.addChild(karlieD, 'giseleC', 'Gisele C', ['boujee']);
const kaycieS = tree.addChild(giseleC, 'kaycieS', 'Kaycie S', ['boujee']);

const bailey = tree.addChild(emilyN, 'bailey', 'Bailey', ['boujee']);
const claireD = tree.addChild(bailey, 'claireD', 'Claire D', ['boujee']);
const rianahS = tree.addChild(bailey, 'rianahS', 'Rianah S', ['boujee']);
const angeC= tree.addChild(rianahS, 'angeC', 'Ange C', ['boujee']);
const meganC = tree.addChild(angeC, 'meganC', 'Megan C', ['boujee']);
const kaitlynC = tree.addChild(meganC, 'kaitlynC', 'Kaitlyn C', ['boujee']);
const alexiaH = tree.addChild(kaitlynC, 'alexiaH', 'Alexia H', ['boujee']);
const emiliaS = tree.addChild(kaitlynC, 'emiliaS', 'Emilia S', ['boujee']);
const mollieC = tree.addChild(emiliaS, 'mollieC', 'Mollie C', ['boujee']);
const ellieG = tree.addChild(mollieC, 'ellieG', 'Ellie G', ['boujee']);
const nailah = tree.addChild(ellieG, 'nailah', 'Nailah', ['boujee']);
const auri = tree.addChild(nailah, 'auri', 'Auri', ['boujee']);
const deborah = tree.addChild(auri, 'deborah', 'Deborah', ['boujee']);

export { tree, families, person, marriage, famLabel, swatchColors };