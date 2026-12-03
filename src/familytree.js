class person {
    
    constructor(id, name, families) {
        this.id = id;
        this.name = name;
        this.families = families;
        this.parent = null;
        this.children = [];
        this.marriages = [];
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
    add(id, name, families, parent = null) {
        const p = new person(id, name, families);
        this.people.set(id, p);
        if (parent) {p.parent = parent; parent.children.push(p);}
        return p;
    }, 
    marry(partner1, partner2) {return new marriage(partner1, partner2)},
    addChild(parent, id, name, families) {
        const p = new person(id, name, families);
        p.parent = parent;
        parent.children.push(p);
        this.people.set(id, p);
        return p;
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
const lexiG = tree.addChild(josephineS, 'lexiG', 'Lexi G', ['famf']);
const emmaN = tree.addChild(lexiG, 'emmaN', 'Emma N', ['famf']);
const maggieC = tree.addChild(emmaN, 'maggieC', 'Maggie C', ['famf']);
const emilyV = tree.addChild(maggieC, 'emilyV', 'Emily V', ['famf']);
const kendraS = tree.addChild(emmaN, 'kendraS', 'Kendra S', ['famf']);
const daniella = tree.addChild(kendraS, 'daniella', 'Daniella', ['famf']);

const jaxH = tree.addChild(kendraS, 'jaxH', 'Jax H', ['famf']);
const bree = tree.addChild(jaxH, 'bree', 'Bree', ['famf']);
const ellaD = tree.addChild(jaxH, 'ellaD', 'Ella D', ['famf']);

const sophia = tree.addChild(kendraS, 'sophia', 'Sophia', ['famf']);
const sophiaM = tree.addChild(sophia, 'sophiaM', 'Sophia M', ['famf']);
const kristenE = tree.addChild(sophiaM, 'kristenE', 'Kristen E', ['famf']);
const isabellaM = tree.addChild(kristenE, 'isabellaM', 'Isabella M', ['famf']);
const myaS = tree.addChild(isabellaM, 'myaS', 'Mya S', ['famf']);
const emiU = tree.addChild(myaS, 'emiU', 'Emi U', ['famf']);
const jordanH = tree.addChild(emiU, 'jordanH', 'Jordan H', ['famf']);
const carysC = tree.addChild(jordanH, 'carysC', 'Carys C', ['famf']);
const anneka = tree.addChild(carysC, 'anneka', 'Anneka', ['famf']);

//dumptruck fam(s)
// left matriarchs 
const katieK = tree.add('katieK', 'Katie K', ['dumptruck fam']);
const irisV = tree.addChild(katieK, 'irisV', 'Iris V', ['dumptruck fam']);
const brendaV = tree.addChild(irisV, 'brendaV', 'Brenda V', ['dumptruck fam']);

const asilla = tree.addChild(brendaV, 'asilla', 'Asilla', ['dumptruck fam']);
const alexisR = tree.addChild(asilla, 'alexisR', 'Alexis R', ['dumptruck fam']);
const maddyH = tree.addChild(asilla, 'maddyH', 'Maddy H', ['dumptruck fam']);
const christinaA = tree.addChild(maddyH, 'christinaA', 'Christina A', ['dumptruck fam']);

const nadineM = tree.addChild(brendaV, 'nadineM', 'Nadine M', ['dumptruck fam']);
const meganBdumptruck = tree.addChild(brendaV, 'meganBdumptruck', 'Megan B', ['dumptruck fam']);
const mckennaE = tree.addChild(meganBdumptruck, 'mckennaE', 'McKenna E', ['dumptruck fam']);
const kayaW = tree.addChild(meganBdumptruck, 'kayaW', 'Kaya W', ['dumptruck fam']);
const zoeI = tree.addChild(kayaW, 'zoeI', 'Zoe I', ['dumptruck fam']);

const rishikaK = tree.addChild(nadineM, 'rishikaK', 'Rishika K', ['dumptruck fam']);
const natasjaH = tree.addChild(rishikaK, 'natasjaH', 'Natasja H', ['dumptruck fam']);
const haley = tree.addChild(rishikaK, 'haley', 'Haley R', ['dumptruck fam']);
const evaI = tree.addChild(haley, 'evaI', 'Eva I', ['dumptruck fam']);

const hannahR = tree.addChild(rishikaK, 'hannahR', 'Hannah R', ['dumptruck fam']);
const ikumiM = tree.addChild(hannahR, 'ikumiM', 'Ikumi M', ['dumptruck fam']);
const ceceC = tree.addChild(hannahR, 'ceceC', 'Cece C', ['dumptruck fam']);
const catH = tree.addChild(ceceC, 'catH', 'Cat H', ['dumptruck fam']);
const fionaW = tree.addChild(catH, 'fionaW', 'Fiona W', ['dumptruck fam']);
const kylie = tree.addChild(fionaW, 'kylie', 'Kylie', ['dumptruck fam']);

// famf x dumptruck fam 
const mZoeMya = tree.marry(zoeI, myaS);
const aceR = tree.addChild(mZoeMya, 'aceR', 'Ace R', ['famf', 'dumptruck fam']);
const erinD = tree.addChild(aceR, 'erinD', 'Erin Davis', ['famf', 'dumptruck fam']);
const kassieH = tree.addChild(erinD, 'kassieH', 'Kassie H', ['famf', 'dumptruck fam']);
const eliana = tree.addChild(kassieH, 'eliana', 'Eliana', ['famf', 'dumptruck fam']);
const lillyH = tree.addChild(eliana, 'lillyH', 'Lilly H', ['famf', 'dumptruck fam']);

// right matriarchs
const ailinh = tree.add('ai-linh', 'Ai-linh', ['dumptruck fam']);
const abbyW = tree.addChild(ailinh, 'abbyW', 'Abby W', ['dumptruck fam']);
const annaH = tree.addChild(abbyW, 'annaH', 'annaH', ['dumptruck fam']);
const belenZ = tree.addChild(annaH, 'belenZ', 'Belen Z', ['dumptruck fam']);
const moyaH = tree.addChild(belenZ, 'moyaH', 'Moya H', ['dumptruck fam']);

const yasmin = tree.addChild(ailinh, 'yasmin', 'Yasmin', ['dumptruck fam']);

const mYasminBrendaV = tree.marry(brendaV, yasmin);

const emilia = tree.addChild(yasmin, 'emilia', 'Emilia', ['dumptruck fam']);
const abbyLindhout = tree.addChild(emilia, 'abbyLindhout', 'Abby Lindhout', ['dumptruck fam']);
const jamieO = tree.addChild(abbyLindhout, 'jamieD', 'Jamie D', ['dumptruck fam']);

const lillieD = tree.addChild(yasmin, 'lillieD', 'Lillie D', ['dumptruck fam']);
const haileyR = tree.addChild(yasmin, 'haileyR', 'haileyR', ['dumptruck fam']);
const mlillieDHaileyR = tree.marry(lillieD, haileyR);

const camM = tree.addChild(mlillieDHaileyR, 'camM', 'Cam M', ['dumptruck fam']);
const jordanM = tree.addChild(camM, 'jordanM', 'Jordan M', ['dumptruck fam']);
const elyseG = tree.addChild(camM, 'elyseG', 'Elyse G', ['dumptruck fam']);
const eliseG = tree.addChild(elyseG, 'eliseG', 'Elise G', ['dumptruck fam']);

const chongjiu = tree.addChild(camM, 'chongjiu', 'Chongjiu', ['dumptruck fam']);
const charlotteT = tree.addChild(camM, 'charlotteT', 'Charlotte T', ['dumptruck fam']);
const adriannaA = tree.addChild(charlotteT, 'adriannaA', 'Adrianna A', ['dumptruck fam']);
const desareeH = tree.addChild(adriannaA, 'desareeH', 'Desaree H', ['dumptruck fam']);

const mAdriannaChristiana = tree.marry(adriannaA, christinaA);
const laurenW = tree.addChild(mAdriannaChristiana, 'laurenW', 'Lauren W', ['dumptruck fam']);

const audreyK = tree.addChild(mlillieDHaileyR, 'audreyK', 'Audrey K', ['dumptruck fam']);
const jordynD = tree.addChild(mlillieDHaileyR, 'jordynD', 'Jordyn D', ['dumptruck fam']);
const mJordynDAudreyK = tree.marry(audreyK, jordynD);

const oliviaS = tree.addChild(mJordynDAudreyK, 'oliviaS', 'Olivia S', ['dumptruck fam']);
const corrineH = tree.addChild(oliviaS, 'corrineH', 'Corrine H', ['dumptruck fam']);
const avaH = tree.addChild(corrineH, 'avaH', 'Ava H', ['dumptruck fam']);
const isabelD = tree.addChild(avaH, 'isabelD', 'Isabel D', ['dumptruck fam']);
const isabelleD = tree.addChild(isabelD, 'isabelleD', 'Isabelle D', ['dumptruck fam']);
const hannahB = tree.addChild(avaH, 'hannahB', 'hannahB', ['dumptruck fam']);

const gauriD = tree.addChild(charlotteT, 'gauriD', "Gauri D", ['dumptruck fam']);
const rebeccaG = tree.addChild(gauriD, 'rebeccaG', 'Rebecca G', ['dumptruck fam']);
const sophieD = tree.addChild(rebeccaG, 'sophieD', 'Sophie D', ['dumptruck fam']);
const caitlinN = tree.addChild(sophieD, 'caitlinN', 'Caitlin N', ['dumptruck fam']);
const asia = tree.addChild(caitlinN, 'asia', 'Asia', ['dumptruck fam']);
const heidiL = tree.addChild(asia, 'heidiL', 'Heidi L', ['dumptruck fam']);

const ellaDirkx = tree.add('ellaDirkx', 'ellaDirkx');
const aliseP = tree.addChild(ellaDirkx, 'aliseP', 'Alise P', ['dumptruck fam']);
const celineM = tree.addChild(aliseP, 'celineM', 'Celine M', ['dumptruck fam']);

const mEllaDirkxSophieD = tree.marry(ellaDirkx, sophieD);
const ellaBu = tree.addChild(mEllaDirkxSophieD, 'ellaBu', 'Ella Bu', ['dumptruck fam']);

const mJordanNatasja = tree.marry(jordanM, natasjaH);
const lydiaJ = tree.addChild(mJordanNatasja, 'lydiaJ', 'Lydia J', ['dumptruck fam']);

// dumptruck fam x fam f
const mAnnekaCeline = tree.marry(anneka, celineM);
const scarlett = tree.addChild(mAnnekaCeline, 'scarlett', 'Scarlett', ['dumptruck fam', 'famf']);
const gemma = tree.addChild(scarlett, 'gemma', 'Gemma', ['dumptruck fam', 'famf']);
const blake = tree.addChild(scarlett, 'blake', 'Blake', ['dumptruck fam', 'famf']);

// pink family
const fionaT = tree.add('fionaT', 'fionaT', ['pink family']);
const kiaraS = tree.addChild(fionaT, 'kiaraS', 'Kiara S', ['pink family']);
const kayleenG = tree.addChild(kiaraS, 'kayleenG', 'Kayleen G', ['pink family']);
const mariaN = tree.addChild(kayleenG, 'mariaN', 'Maria N', ['pink family']);
const mariannaOW = tree.addChild(mariaN, 'mariannaOW', 'Marianna O.W.', ['pink family']);

const aylinP = tree.addChild(kayleenG, 'aylinP', 'Aylin P', ['pink family']);
const cjA = tree.addChild(aylinP, 'cjA', 'CJ A', ['pink family']);
const miaB = tree.addChild(cjA, 'miaB', 'Mia B', ['pink family']);
const maliaC = tree.addChild(miaB, 'maliaC', 'Malia C', ['pink family']);
const elia = tree.addChild(maliaC, 'elia', 'Elia', ['pink family']);

const anaU = tree.addChild(cjA, 'anaU', 'Ana U', ['pink family']);
const liljaP = tree.addChild(anaU, 'liljaP', 'Lilja P', ['pink family']);

const thandiC = tree.addChild(anaU, 'thandiC', 'Thandi C', ['pink family']);
const saraQ = tree.addChild(thandiC, 'saraQ', 'Sara Q', ['pink family']);
const sarahB = tree.addChild(thandiC, 'sarahB', 'Sarah B', ['pink family']);
const aurora = tree.addChild(sarahB, 'aurora', 'Aurora', ['pink family']);
const diana = tree.addChild(aurora, 'diana', 'Diana', ['pink family']);

const aaryaaB = tree.addChild(anaU, 'aaryaaB', 'Aaryaa B', ['pink family']);
const jayden = tree.addChild(aaryaaB, 'jayden', 'Jayden', ['pink family']);
const charis = tree.addChild(jayden, 'charis', 'Charis', ['pink family']);
const kaycie = tree.addChild(charis, 'kaycie', 'Kaycie', ['pink family']);

// dumptruck fam x pink family
const mHannahAaryaa = tree.marry(hannahB, aaryaaB);
const emme = tree.addChild(mHannahAaryaa, 'emme', 'Emme', ['dumptruck fam', 'pink family']);


// la fam 
const chloeM = tree.add('chloeM', "Chloe M", ['la fam']);
const carlyS = tree.addChild(chloeM, 'carlyS', "Carly S", ['la fam']);

const saraC = tree.addChild(carlyS, 'saraC', 'Sara C', ['la fam']);
const meganB = tree.addChild(carlyS, 'meganB', 'Megan B', ['la fam']);

const vivianC = tree.addChild(saraC, 'vivianC', 'Vivian C', ['la fam']);
const cari = tree.addChild(vivianC, 'car', 'Cari', ["la fam"]);
const emily = tree.addChild(cari, 'emily', 'Emily', ['la fam']);
const zoeL = tree.addChild(cari, 'zoeL', 'Zoe L', ['la fam']);

const alyS = tree.addChild(emily, 'alyS', 'Aly S', ['la fam']);
const phoebe = tree.addChild(alyS, 'phoebe', "Phoebe", ['la fam']);

const jennyP = tree.addChild(phoebe, 'jennyP', "Jenny P", ['la fam']);
const oliviaH = tree.addChild(phoebe, 'oliviaH', 'Olivia H', ['la fam']);

const kristinaM = tree.addChild(jennyP, 'kristinaM', "Kristina M", ['la fam']);
const paigeH = tree.addChild(jennyP, 'paigeH', 'Paige H', ['la fam']);

const natalieK = tree.addChild(paigeH, 'natalieK', 'Natalie K', ['la fam']);
const kateS = tree.addChild(natalieK, 'kateS', 'Kate S', ['la fam']);

const brooklynS = tree.addChild(paigeH, 'brooklynS', 'Brooklyn S', ['la fam']);
const ellieA = tree.addChild(brooklynS, 'ellieA', 'Ellie A', ['la fam']);

const sofiaC = tree.addChild(brooklynS, 'sofiaC', 'Sofia C', ['la fam']);
const mishikaK = tree.addChild(sofiaC, 'mishikaK', 'Mishika K', ['la fam']);
const bisrK = tree.addChild(mishikaK, 'bisrK', 'Bisr K');

const lucyB = tree.addChild(oliviaH, 'lucyB', 'Lucy B', ['la fam']);
const alexaM = tree.addChild(lucyB, 'alexaM', 'Alexa M', ['la fam']);

const laurenR = tree.addChild(alexaM, 'laurenR', 'Lauren R', ['la fam']);
const sarahM = tree.addChild(laurenR, 'sarahM', 'Sarah M', ['la fam']);
const teresaR = tree.addChild(laurenR, 'teresaR', 'Teresa R', ['la fam']);

// tequila family 
const lindsayG = tree.add('lindsayG', "Lindsay G", ['tequila family'], josephineS);
const emilyC = tree.addChild(lindsayG, 'emilyC', 'Emily C', ['tequila family']);
const meredithC = tree.addChild(emilyC, 'meredithC', 'Meredith C', ['tequila family']);

const caroline = tree.addChild(meredithC, 'caroline', 'Caroline', ['tequila family']);
const allyP = tree.addChild(caroline, 'allyP', 'AllyP', ['tequila family']);
const astridF = tree.addChild(allyP, 'astridF', 'Astrid F', ['tequila family']);
const zoeN = tree.addChild(allyP, 'zoeN', 'Zoe N', ['tequila family']);

const jillian = tree.addChild(meredithC, 'jillian', 'Jillian', ['tequila family']);
const anna = tree.addChild(jillian, 'anna', 'Anna', ['tequila family']);
const rachelle = tree.addChild(anna, 'rachelle', 'Rachelle', ['tequila family']);
const heatherB = tree.addChild(jillian, 'heatherB', 'Heather B', ['tequila family']);

const peiT = tree.addChild(emilyC, 'peiT', 'Pei T', ['tequila family']);
const samC = tree.addChild(peiT, 'samC', 'Sam C', ['tequila family']);

// la fam x tequila family 
const mOliviaAstrid = tree.marry(astridF, oliviaH);
const savB = tree.addChild(mOliviaAstrid, 'savB', 'Sav B', ['la fam', 'tequila family']);
const emileeM = tree.addChild(savB, 'emileeM', 'Emilee M', ['la fam', 'tequila fam']);
const carissaV = tree.addChild(emileeM, 'carissaV', 'Carissa V', ['la fam', 'tequila fam']);
const kimia = tree.addChild(carissaV, 'kimia', 'Kimia', ['la fam', 'tequila fam']);

// famB
const zhane = tree.add('zhane', 'Zhane', ['famB']);
const eleanor = tree.addChild(zhane, 'eleanor', 'Eleanor', ['famB']);
const angie = tree.addChild(zhane, 'angie', 'Angie', ['famB']);
const laurenH = tree.addChild(zhane, 'laurenH', 'Lauren H', ['famB']);

const mansiL = tree.addChild(eleanor, 'mansiL', 'Mansi L', ['famB']);

const isabellaG = tree.addChild(angie, 'isabellaG', 'Isabella G', ['famB']);
const isaL = tree.addChild(isabellaG, 'isaL', 'Isa L', ['famB']);
const helenG = tree.addChild(isabellaG, 'helenG', 'Helen G', ['famB']);

// famB x dumptruck fam
const mChongjiuHelen = tree.marry(chongjiu, helenG);
const jinhua = tree.addChild(mChongjiuHelen, 'jinhua', 'Jinhua', ['famB', 'dumptruck fam']);
const badriaK = tree.addChild(mChongjiuHelen, 'badriaK', 'Badria K', ['famB', 'dumptruck fam']);

// famB x tequila fam
const mZoeIsa = tree.marry(zoeN, isaL);
const saraP = tree.addChild(mZoeIsa, 'saraP', 'Sara P', ['famB', 'tequila fam']);
const shizuka = tree.addChild(mZoeIsa, 'shizuka', 'Shizuka', ['famB', 'tequila fam']);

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
const djanaya = tree.addChild(mIrisShizuka, 'djanaya', 'Djanaya', ['famB', 'tequila fam', 'famE']);

// sab family
const sheila = tree.addChild(lucia, 'sheila', 'Sheila', ['sab family']);
const danielle = tree.addChild(sheila, 'danielle', 'Danielle', ['sab family']);
const delaneyM = tree.addChild(danielle, 'delaneyM', 'Delaney M', ['sab family']);
const aliciaS = tree.addChild(danielle, 'aliciaS', 'Alicia S', ['sab family']);
const haleyR = tree.addChild(delaneyM, 'haleyR', 'haleyR', ['sab family']);
const lucilleS = tree.addChild(haleyR, 'lucilleS', 'Lucille S', ['sab family']);
const abbyK = tree.addChild(lucilleS, 'abbyK', 'Abby K', ['sab family']);

const addieH = tree.addChild(abbyK, 'addieH', 'Addie H', ['sab family']);
const claireB = tree.addChild(addieH, 'claireB', 'Claire B', ['sab family']);
const rica = tree.addChild(claireB, 'rica', 'Rica', ['sab family']);
const aria = tree.addChild(claireB, 'aria', 'Aria', ['sab family']);

const lilyH = tree.addChild(abbyK, 'lilyH', 'Lily H', ['sab family']);
const gisselle = tree.addChild(lilyH, 'gisselle', 'Gisselle', ['sab family']);
const sydneyK = tree.addChild(lilyH, 'sydneyK', 'Sydney K', ['sab family']);
const amandaM = tree.addChild(sydneyK, 'amandaM', 'Amanda M', ['sab family']);

const kaiya = tree.addChild(sydneyK, 'kaiya', 'Kaiya', ['sab family']);
const teagan = tree.addChild(kaiya, 'teagan', 'Teagan', ['sab family']);
const marycarla = tree.addChild(kaiya, 'marycarla', 'MaryCarla', ['sab family']);
const paigeP = tree.addChild(kaiya, 'paigeP', 'Paige P', ['sab family']);
const elizabethC = tree.addChild(kaiya, 'elizabethC', 'Elizabeth C', ['sab family']);

// cat family
const riesaS = tree.add('riesaS', 'Riesa S', ['cat family']);
const oliviaHokama = tree.addChild(riesaS, 'oliviaHokama', 'Olivia Hokama', ['cat family']);
const caitlinC = tree.addChild(oliviaHokama, 'caitlinC', 'Caitlin C', ['cat family']);
const allyW =  tree.addChild(caitlinC, 'allyW', 'Ally W', ['cat family']);
const jackieL =  tree.addChild(allyW, 'jackieL', 'Jackie L', ['cat family']);
const annalisaM =  tree.addChild(jackieL, 'annalisaM', 'Annalisa M', ['cat family']);
const rivckaM =  tree.addChild(annalisaM, 'rivckaM', 'Rivcka M', ['cat family']);
const lilyM = tree.addChild(annalisaM, 'lilyM', 'Lily M', ['cat family']);

// tea family
const hannahT = tree.add('hannahT', 'Hannah T', ['tea family']);
const mirandaR = tree.addChild(hannahT, 'mirandaR', 'Miranda R', ['tea family']);
const kaitlinN = tree.addChild(hannahT, 'kaitlinN', 'Kaitlin N', ['tea family']);
const alyssaS = tree.addChild(hannahT, 'alyssaS', 'Alyssa S', ['tea family']);
const jessieK = tree.addChild(alyssaS, 'jessieK', 'Jessie K', ['tea family']);

const christinaG = tree.addChild(jessieK, 'christinaG', 'Christina G', ['tea family']);
const ahnnah = tree.addChild(jessieK, 'ahnnah', 'Ahnnah', ['tea family']);
const sarahS = tree.addChild(jessieK, 'sarahS', 'Sarah S', ['tea family']);
const emmaW = tree.addChild(sarahS, 'emmaW', 'Emma W', ['tea family']);

const melissaP = tree.addChild(jessieK, 'melissaP', 'Melissa P', ['tea family']);
const ananyaR = tree.addChild(melissaP, 'ananyaR', 'Ananya R', ['tea family']);
const hannahBP = tree.addChild(ananyaR, 'hannahBP', 'Hannah B.P.', ['tea family']);
const rachelP = tree.addChild(hannahBP, 'rachelP', 'Rachel P', ['tea family']);
const maggie = tree.addChild(rachelP, 'maggie', 'Maggie', ['tea family']);
const njB = tree.addChild(rachelP, 'njB', 'N.J. B', ['tea family']);
const alyssaJ = tree.addChild(njB, 'alyssaJ', 'Alyssa J', ['tea family']);
const aaliyahM = tree.addChild(alyssaJ, 'aaliyahM', 'AaliyahM', ['tea family']);

const madisonM = tree.addChild(jessieK, 'madisonM', 'Madison M', ['tea family']);
const marissaP = tree.addChild(madisonM, 'marissaP', 'Marissa P', ['tea family']);
const maddiE = tree.addChild(marissaP, 'maddiE', 'maddiE', ['tea family']);
const carolineC = tree.addChild(maddiE, 'carolineC', 'Caroline C', ['tea family']);

const ellaB = tree.addChild(maddiE, 'ellaB', 'Ella B', ['tea family']);
const chloeA = tree.addChild(ellaB, 'chloeA', 'Chloe A', ['tea family']);
const chloeC = tree.addChild(ellaB, 'chloeC', 'Chloe C', ['tea family']);
const emiA = tree.addChild(chloeC, 'emiA', 'emiA', ['tea family']);
const tamara = tree.addChild(emiA, 'tamara', 'Tamara', ['tea family']);

const sonaliB = tree.addChild(chloeC, 'sonaliB', 'Sonali B', ['tea family']);
const maliaS = tree.addChild(sonaliB, 'maliaS', 'Malia S', ['tea family']);
const ainslie = tree.addChild(maliaS, 'ainslie', 'Ainslie', ['tea family']);
const oliviaM = tree.addChild(ainslie, 'oliviaM', 'Olivia M', ['tea family']);
const isabelaS = tree.addChild(ainslie, 'isabelaS', 'Isabela S', ['tea family']);
const sandra = tree.addChild(ainslie, 'sandra', 'Sandra', ['tea family']);

const meghan = tree.addChild(sonaliB, 'meghan', 'Meghan', ['tea family']);
const cooper = tree.addChild(meghan, 'cooper', 'Cooper', ['tea family']);
const katieM = tree.addChild(meghan, 'katieM', 'katieM', ['tea family']);
const valerie = tree.addChild(katieM, 'valerie', 'Valerie', ['tea family']);
const ashley = tree.addChild(katieM, 'ashley', 'Ashley', ['tea family']);

// tea familiy x dumptruck fam 
const mLydiaCaroline = tree.marry(lydiaJ, carolineC);
const jasmineJ = tree.addChild(mLydiaCaroline, 'jasmineJ', "Jasmine J", ['tea family', 'dumptruck fam']);
const biancaE = tree.addChild(mLydiaCaroline, 'biancaE', 'Bianca E', ['tea family', 'dumptruck fam'])
const jayrinX = tree.addChild(jasmineJ, 'jayrinX', "Jayrin X", ['tea family', 'dumptruck fam']);
const haileyC = tree.addChild(jayrinX, 'haileyC', "Hailey C", ['tea family', 'dumptruck fam']);

const mBiancaAdrianna = tree.marry(biancaE, adriannaA);
const helenM = tree.addChild(mBiancaAdrianna, 'helenM', 'Helen M', ['tea family', 'dumptruck fam']);
const aaliyahK = tree.addChild(mBiancaAdrianna, 'aaliyahK', 'Aaliyah K', ['tea family', 'dumptruck fam']);

// tea family x dumptruck fam x famf
const mHaileyEliana = tree.marry(haileyC, eliana);
const mariaH = tree.addChild(mHaileyEliana, 'mariaH', 'Maria H', ['tea family', 'dumptruck fam', 'famf']);

// tea family x dumptruck fam x sab family
const mHaileyAmanda = tree.marry(haileyC, amandaM);
const maya = tree.addChild(mHaileyAmanda, 'maya', 'Maya', ['tea family', 'dumptruck fam', 'sab family']);
const juliaBi = tree.addChild(maya, 'juliaBi', 'Julia B', ['tea family', 'dumptruck fam', 'sab family']);
const elizabethR = tree.addChild(maya, 'elizabethR', 'Elizabeth R', ['tea family', 'dumptruck fam', 'sab family']);

// aurora borealis family
const samS = tree.addChild(mirandaR, 'samS', 'Sam S', ['aurora borealis family']);
const shaniaJ = tree.addChild(samS, 'shaniaJ', 'shaniaJ', ['aurora borealis family']);
const aleceS = tree.addChild(samS, 'aleceS', 'Alece S', ['aurora borealis family']);
const taylorB = tree.addChild(aleceS, 'taylorB', 'Taylor B', ['aurora borealis family']);
const kathrynS = tree.addChild(taylorB, 'kathrynS', 'Kathryn S', ['aurora borealis family']);
const thaliaF = tree.addChild(kathrynS, 'thaliaF', 'Thalia Felice', ['aurora borealis family']);
const kikiC = tree.addChild(thaliaF, 'kikiC', 'Kiki C', ['aurora borealis family']);

const jocelynL = tree.addChild(thaliaF, 'jocelynL', 'Jocelyn L', ['aurora borealis family']);
const gretaM = tree.addChild(jocelynL, 'gretaM', 'Greta M', ['aurora borealis family']);
const taylorBes = tree.addChild(gretaM, 'taylorBes', 'Taylor Bes', ['aurora borealis family']);

const beccaS = tree.addChild(jocelynL, 'beccaS', 'Becca S', ['aurora borealis family']);
const natalieM = tree.addChild(beccaS, 'natalieM', 'Natalie M', ['aurora borealis family']);
const courtney = tree.addChild(natalieM, 'courtney', 'Courtney', ['aurora borealis family']);
const elsa = tree.addChild(natalieM, 'elsa', 'Elsa', ['aurora borealis family']);
const addi = tree.addChild(elsa, 'addi', 'Addi', ['aurora borealis family']);

// TnT family
const aviA = tree.addChild(heatherB, 'aviA', 'Avi A', ['T-n-T family']);
const oliviaMy = tree.addChild(aviA, 'oliviaMy', 'Olivia Myhre', ['T-n-T family']);

const emilyW = tree.addChild(christinaG, 'emilyW', 'Emily W', ['T-n-T family']);
const ceceliaL = tree.addChild(emilyW, 'ceceliaL', 'Cecelia L', ['T-n-T family']);
const tayA = tree.addChild(ceceliaL, 'tayA', 'Tay A', ['T-n-T family']);

const juliaA = tree.addChild(emilyW, 'juliaA', 'Julia A', ['T-n-T family']);
const mJuliaOlivia = tree.marry(juliaA, oliviaMy);
const clareM = tree.addChild(mJuliaOlivia, 'clareM', 'Clare M', ['T-n-T family']);
const alissaJ = tree.addChild(mJuliaOlivia, 'alissaJ', 'Alissa J', ['T-n-T family']);

const sydney = tree.addChild(alissaJ, 'sydney', 'Sydney', ['T-n-T family']);
const maryn = tree.addChild(sydney, 'maryn', 'Maryn', ['T-n-T family']);

// exploding kittens fam
const mLilyClare = tree.marry(lilyM, clareM);
const carmenR = tree.addChild(mLilyClare, 'carmenR', 'Carmen R', ['exploding kittens fam']);
const juliaB = tree.addChild(mLilyClare, 'juliaB', 'Julia Blount', ['exploding kittens fam']);
const melodyH = tree.addChild(juliaB, 'melodyH', 'Melody H', ['exploding kittens fam']);
const mckennaA = tree.addChild(juliaB, 'mckennaA', 'mckennaA', ['exploding kittens fam']);

// fluttercup fam
const mRivckaBisr = tree.marry(rivckaM, bisrK);
const amyF = tree.addChild(mRivckaBisr, 'amyF', 'Amy F', ['la fam', 'cat fam', 'fluttercup fam']);
const coletteA = tree.addChild(mRivckaBisr, 'coletteA', 'Colette A', ['la fam', 'cat fam', 'fluttercup fam']);
const sofiaS = tree.addChild(mRivckaBisr, 'sofiaS', 'Sofia S', ['la fam', 'cat fam', 'fluttercup fam']);

const raika = tree.addChild(coletteA, 'raika', 'Raika', ['la fam', 'cat fam', 'fluttercup fam']);
const edith = tree.addChild(sofiaS, 'edith', 'Edith', ['la fam', 'cat fam', 'fluttercup fam']);

// music family
const kendall = tree.add('kendall', 'Kendall', ['music family']);
const lauren = tree.addChild(kendall, 'lauren', 'Lauren', ['music family']);
const marina = tree.addChild(lauren, 'marina', 'Marina', ['music family']);
const talia = tree.addChild(marina, 'talia', 'Talia', ['music family']);
const lexus = tree.addChild(kendall, 'lexus', 'Lexus', ['music family']);
const kendallJr = tree.addChild(lexus, 'kendallJr', 'kendall', ['music family']);

const stephanie = tree.addChild(lexus, 'stephanie', 'Stephanie', ['music family']);
const caitlynB = tree.addChild(stephanie, 'caitlynB', 'Caitlyn B', ['music family']);
const fumika = tree.addChild(caitlynB, 'fumika', 'Fumika', ['music family']);

const carlyC = tree.addChild(lexus, 'carlyC', 'Carly C', ['music family']);
const alaina = tree.addChild(carlyC, 'alaina', 'Alaina', ['music family']);
const leigh = tree.addChild(alaina, 'leigh', 'Leigh', ['music family']);
const janeG = tree.addChild(leigh, 'janeG', 'JaneG', ['music family']);

const emmaT = tree.addChild(carlyC, 'emmaT', 'Emma T', ['music family']);
const joe = tree.addChild(emmaT, 'joe', 'Joe', ['music family']);

const camV = tree.addChild(emmaT, 'camV', 'camV', ['music family']);
const katieA = tree.addChild(camV, 'katieA', 'Katie A', ['music family']);
const sophieF = tree.addChild(katieA, 'sophieF', 'Sophie F', ['music family']);
const sophieHa = tree.addChild(katieA, 'sophieHa', 'Sophie Halgren', ['music family']);
const maddyW = tree.addChild(sophieHa, 'maddyW', 'Maddy W', ['music family']);
const syN = tree.addChild(sophieHa, 'syN', 'Sy N', ['music family']);
const zoey = tree.addChild(syN, 'zoey', 'Zoey', ['music family']);

const sol = tree.addChild(emmaT, 'sol', 'Sol', ['music family']);

const nandini = tree.addChild(sol, 'nandini', 'Nandini', ['music family']);
const katieS = tree.addChild(nandini, 'katieS', 'Katie S', ['music family']);
const isabellaP = tree.addChild(katieS, 'isabellaP', 'Isabella P', ['music family']);
const helenaS = tree.addChild(katieS, 'helenaS', 'Helena S', ['music family']);

const sophieH = tree.addChild(sol, 'sophieH', 'Sophie H', ['music family']);
const paigeHa = tree.addChild(sophieH, 'paigeHa', 'Paige Hayward', ['music family']);
const alexS = tree.addChild(paigeHa, 'alexS', 'Alex Scoog', ['music family']);
const dina = tree.addChild(alexS, 'dina', 'Dina Tsang', ['music family']);
const madison = tree.addChild(dina, 'madison', 'Madison', ['music family']);
const daniellaT = tree.addChild(sophieH, 'daniellaT', 'Dani Tsang', ['music family']);
const samM = tree.addChild(daniellaT, 'samM', 'Sam M', ['music family']);

// firefly fam
const mMarynMaddy = tree.marry(maryn, maddyW);
const sharayu = tree.addChild(mMarynMaddy, 'sharayu', 'Sharayu', ['firefly fam']);
const parker = tree.addChild(mMarynMaddy, 'parker', 'Parker', ['firefly fam']);
const chloeJ = tree.addChild(sharayu, 'chloeJ', 'chloeJ', ['firefly fam']);
const kaira = tree.addChild(parker, 'kaira', 'Kaira', ['firefly fam']);

// the hexes 
const ann = tree.add('ann', 'Ann', ['the hexes']);
const jessica = tree.addChild(ann, 'jessica', 'Jessica', ['the hexes']);
const sammy = tree.addChild(jessica, 'sammy', 'Sammy', ['the hexes']);
const kaitlyn = tree.addChild(sammy, 'kaitlyn', 'Kaitlyn', ['the hexes']);

const sarah = tree.addChild(jessica, 'sarah', 'Sarah', ['the hexes']);
const alexisDi = tree.addChild(sarah, 'alexisDi', 'Alexis Ditoe', ['the hexes']);
const brendaF = tree.addChild(alexisDi, 'brendaF', 'Brenda F', ['the hexes']);
const sashaG = tree.addChild(brendaF, 'sashaG', 'Sasha G', ['the hexes']);
const amythest = tree.addChild(sashaG, 'amythest', 'Amythest', ['the hexes']);

const sashaM = tree.addChild(sashaG, 'sashaM', 'SashaM', ['the hexes']);
const roseH = tree.addChild(sashaG, 'roseH', 'Rose H', ['the hexes']);

const aditiM = tree.addChild(roseH, 'aditiM', 'Aditi M', ['the hexes']);
const savannaR = tree.addChild(aditiM, 'savannaR', 'Savanna R', ['the hexes']);
const vanessaP = tree.addChild(savannaR, 'vanessaP', 'Vanessa P', ['the hexes']);
const britneyI = tree.addChild(vanessaP, 'britneyI', 'Britney I', ['the hexes']);
const avaM = tree.addChild(vanessaP, 'avaM', 'Ava M', ['the hexes']);
const makenzie = tree.addChild(britneyI, 'makenzie', 'Makenzie', ['the hexes']);
const sarra = tree.addChild(makenzie, 'sarra', 'Sarra', ['the hexes']);
const michelleN = tree.addChild(makenzie, 'michelleN', 'Michelle N', ['the hexes']);
const kayleeH = tree.addChild(michelleN, 'kayleeH', 'Kaylee H', ['the hexes']);
const sophieBP = tree.addChild(michelleN, 'sophieBP', 'Sophie B.P.', ['the hexes']);

const mMakenzieTaylor = tree.marry(makenzie, taylorBes);
const kieraS = tree.addChild(mMakenzieTaylor, 'kieraS', 'Kiera S', ['the hexes', 'aurora borealis family']);

const mSashaRose = tree.marry(sashaM, roseH);
const katW = tree.addChild(mSashaRose, 'katW', 'Kat W', ['the hexes']);
const bridgetS = tree.addChild(katW, 'bridgetS', 'BridgetS', ['the hexes']);
const jacquiG = tree.addChild(katW, 'jacquiG', 'Jacqui G', ['the hexes']);
const katherineB = tree.addChild(jacquiG, 'katherineB', 'Katherine Bromet', ['the hexes']);
const annaV = tree.addChild(katherineB, 'annaV', 'Anna Vannoy', ['the hexes']);
const brittanyR = tree.addChild(annaV, 'brittanyR', 'Brittany R', ['the hexes']);
const annabella = tree.addChild(brittanyR, 'annabella', 'Annabella', ['the hexes']);

// boujee family
const allysonY = tree.add('allysonY', 'Allyson', ['boujee family']);
const sydneyR = tree.addChild(allysonY, 'sydneyR', 'Sydney R', ['boujee family']);

const samH = tree.addChild(sydneyR, 'samH', 'Sam H', ['boujee family']);
const kathyH = tree.addChild(samH, 'kathyH', 'Kathy H', ['boujee family']);
const sarahCBoujee = tree.addChild(kathyH, 'sarahCBoujee', 'Sarah C', ['boujee family']);
const abbyLang = tree.addChild(sarahCBoujee, 'abbyLang', 'Abby Lang', ['boujee family']);

const emilyN = tree.addChild(sydneyR, 'emilyN', 'Emily N', ['boujee family']);
const karlieD = tree.addChild(emilyN, 'karlieD', 'Karlie D', ['boujee family']);
const giseleC = tree.addChild(karlieD, 'giseleC', 'Gisele C', ['boujee family']);
const kaycieS = tree.addChild(giseleC, 'kaycieS', 'Kaycie S', ['boujee family']);

const bailey = tree.addChild(emilyN, 'bailey', 'Bailey', ['boujee family']);
const claireD = tree.addChild(bailey, 'claireD', 'Claire D', ['boujee family']);
const rianahS = tree.addChild(bailey, 'rianahS', 'Rianah S', ['boujee family']);
const angeC= tree.addChild(rianahS, 'angeC', 'Ange C', ['boujee family']);
const meganC = tree.addChild(angeC, 'meganC', 'Megan C', ['boujee family']);
const kaitlynC = tree.addChild(meganC, 'kaitlynC', 'Kaitlyn C', ['boujee family']);
const alexiaH = tree.addChild(kaitlynC, 'alexiaH', 'Alexia H', ['boujee family']);
const emiliaS = tree.addChild(kaitlynC, 'emiliaS', 'Emilia S', ['boujee family']);
const mollieC = tree.addChild(emiliaS, 'mollieC', 'Mollie C', ['boujee family']);
const ellieG = tree.addChild(mollieC, 'ellieG', 'Ellie G', ['boujee family']);
const nailah = tree.addChild(ellieG, 'nailah', 'Nailah', ['boujee family']);
const auri = tree.addChild(nailah, 'Auri', 'Auri', ['boujee family']);
const deborah = tree.addChild(auri, 'deborah', 'Deborah', ['boujee family']);

// console.log(JSON.stringify([...tree.people.values()], null, 2));