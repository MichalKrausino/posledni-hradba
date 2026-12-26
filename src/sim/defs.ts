// Everything the game is made of: people, enemies, buildings, the tree, heroes, relics, lands. Numbers live here and nowhere else.
export const TPS = 20;
/** Order of materials everywhere: wood, stone, gold, iron, crystal, ember. */
export const RES = ['drevo', 'kamen', 'zlato', 'zelezo', 'krystal', 'zar'] as const;
export const RES_N = ['dřevo', 'kámen', 'zlato', 'železo', 'krystal', 'žár'], RES_G = ['dřeva', 'kamene', 'zlata', 'železa', 'krystalu', 'žáru'];
export type Cost = readonly number[];
export type Dmg = 'sip' | 'sek' | 'drt' | 'ohen' | 'runa';
export type Arm = 'lehka' | 'stit' | 'kuze' | 'krystal' | 'kamen' | 'vzduch' | 'stroj';
/** How well each kind of blow works against each kind of body. */
export const VS: Record<Dmg, Record<Arm, number>> = {
  sip: { lehka: 1.1, stit: 0.45, kuze: 0.8, krystal: 0.4, kamen: 0.35, vzduch: 1.4, stroj: 0.3 },
  sek: { lehka: 1.1, stit: 0.8, kuze: 1, krystal: 0.6, kamen: 0.6, vzduch: 1, stroj: 1.1 },
  drt: { lehka: 1, stit: 1.3, kuze: 1, krystal: 1.6, kamen: 1.5, vzduch: 0.9, stroj: 1.6 },
  ohen: { lehka: 1.15, stit: 1, kuze: 1.6, krystal: 0.7, kamen: 0.6, vzduch: 0.8, stroj: 1.5 },
  runa: { lehka: 1, stit: 1.25, kuze: 1.1, krystal: 1.1, kamen: 1.25, vzduch: 1.2, stroj: 0.8 },
};
export const DMG_N: Record<Dmg, string> = { sip: 'šípy', sek: 'čepele', drt: 'drtivé rány', ohen: 'oheň', runa: 'runy' };

/* ───────────── Units ───────────── */
export type Shot = 'sip' | 'kamen' | 'sipka' | 'balvan' | 'runa' | 'hliva' | 'plamen' | 'uhel' | 'mrazik';
export interface UDef { n: string; pl: string; m: string; hp: number; sp: number; r: number; dmg: number; dt: Dmg; at: number; rng: number; arm: Arm; s: number; h: number; xp: number; gold: number; cost: number; wind: number; shot?: Shot; fly?: number; build?: number; aim?: 'tvrz' | 'hosp' | 'zed' | 'cokoli'; splash?: number; boss?: boolean; info: string; weak: Dmg[]; elite?: boolean }
const U = (d: Partial<UDef> & { n: string; m: string; hp: number }): UDef => ({ pl: d.n, sp: 2.2, r: 0.34, dmg: 8, dt: 'sek', at: 1.1, rng: 0.9, arm: 'lehka', s: 1, h: 1, xp: 5, gold: 1, cost: 1, wind: 0.45, info: '', weak: [], ...d });
export const UNITS = {
  /* ours */
  kopinik: U({ n: 'Kopiník', pl: 'Kopiníci', m: 'kopinik', hp: 130, sp: 3.4, dmg: 14, at: 0.95, rng: 1.5, arm: 'stit', h: 1.6, info: 'Drží linii. Dobrý proti jezdcům a obrům.' }),
  lucistnik: U({ n: 'Lučištník', pl: 'Lučištníci', m: 'lucistnik', hp: 75, sp: 3.5, dmg: 13, dt: 'sip', at: 1.25, rng: 8, shot: 'sip', wind: 0.6, h: 1.6, info: 'Střílí zpoza hradeb.' }),
  sekernik: U({ n: 'Sekerník', pl: 'Sekerníci', m: 'sekernik', hp: 190, sp: 3.0, dmg: 27, at: 1.15, rng: 1.1, arm: 'stit', h: 1.4, splash: 0.9, wind: 0.5, info: 'Trpaslík v plátu. Seká víc nepřátel najednou.' }),
  medved: U({ n: 'Medvědí jezdec', pl: 'Medvědí jezdci', m: 'medved', hp: 330, sp: 5.2, r: 0.55, dmg: 42, at: 1.2, rng: 1.6, arm: 'kuze', h: 1.9, splash: 0.8, info: 'Rychlý nájezd, který prorazí dav.' }),
  strazce: U({ n: 'Kamenný strážce', pl: 'Kamenný strážce', m: 'strazce', hp: 1500, sp: 2.3, r: 0.8, dmg: 85, dt: 'drt', at: 1.7, rng: 1.9, arm: 'kamen', h: 3.2, splash: 1.8, wind: 0.5, info: 'Padlá věž, která znovu povstala.' }),
  balistka: U({ n: 'Polní balista', m: 'balista', hp: 160, sp: 0, r: 0.4, dmg: 24, dt: 'sip', at: 0.75, rng: 8, shot: 'sip', arm: 'stroj', s: 0.72, h: 0.8, wind: 0.05 }),
  /* the tribes of the Scree */
  sutak: U({ n: 'Suťák', pl: 'Suťáci', m: 'sutak', hp: 52, sp: 2.35, dmg: 8, at: 1.1, h: 1.1, cost: 1, xp: 4, weak: ['sip', 'ohen'], info: 'Slabý, ale nikdy nechodí sám.' }),
  stitoun: U({ n: 'Štítoun', pl: 'Štítouni', m: 'stitoun', hp: 135, sp: 1.8, r: 0.4, dmg: 11, at: 1.25, arm: 'stit', h: 1.25, cost: 2.4, xp: 8, gold: 2, weak: ['drt', 'runa'], info: 'Za dveřmi místo štítu ho šípy skoro nezraní.' }),
  prakovnik: U({ n: 'Prakovník', pl: 'Prakovníci', m: 'prakovnik', hp: 48, sp: 2.2, dmg: 10, dt: 'drt', at: 1.7, rng: 6.5, shot: 'kamen', wind: 0.58, h: 1.1, cost: 1.8, xp: 6, weak: ['sip', 'sek'], info: 'Metá kameny na vojáky i věže.' }),
  hromotluk: U({ n: 'Hromotluk', pl: 'Hromotluci', m: 'hromotluk', hp: 520, sp: 1.55, r: 0.62, dmg: 40, dt: 'drt', at: 1.8, rng: 1.5, arm: 'kuze', h: 2, cost: 8, xp: 24, gold: 6, build: 2, splash: 1.1, wind: 0.5, weak: ['ohen', 'runa'], info: 'Kyj, který rozbíjí hradby.' }),
  kanec: U({ n: 'Kančí jezdec', pl: 'Kančí jezdci', m: 'kanec', hp: 150, sp: 4.6, r: 0.5, dmg: 19, at: 1.1, rng: 1.3, arm: 'kuze', h: 1.5, cost: 3.6, xp: 11, gold: 3, aim: 'hosp', weak: ['ohen', 'sek'], info: 'Obíhá obranu a pálí domy, pily a doly.' }),
  beranidlo: U({ n: 'Beranidlo', pl: 'Beranidla', m: 'beranidlo', hp: 720, sp: 1.15, r: 0.85, dmg: 95, dt: 'drt', at: 2.4, rng: 1.7, arm: 'stroj', h: 1.4, cost: 10, xp: 28, gold: 8, build: 2.6, aim: 'zed', wind: 0.5, weak: ['ohen', 'sek'], info: 'Šípy se od střechy odrazí. Zapal ho, nebo ho rozsekej.' }),
  metac: U({ n: 'Metač', pl: 'Metače', m: 'metac', hp: 420, sp: 1.2, r: 0.8, dmg: 60, dt: 'drt', at: 4.2, rng: 11.5, shot: 'balvan', arm: 'stroj', h: 1.3, cost: 11, xp: 30, gold: 8, build: 2, aim: 'zed', splash: 1.5, wind: 0.2, weak: ['ohen', 'sek'], info: 'Bourá věže z dálky. Vyraz za ním z brány.' }),
  drnohryz: U({ n: 'Náčelník Drnohryz', m: 'drnohryz', hp: 4200, sp: 1.6, r: 0.9, dmg: 70, at: 1.9, rng: 2.2, arm: 'stit', h: 2.7, s: 1.15, cost: 60, xp: 260, gold: 80, build: 2, splash: 1.9, wind: 0.5, boss: true, weak: ['drt', 'runa'], info: 'Vůdce kmenů. Troubí na posily a sám láme brány.' }),
  /* the deep */
  blednik: U({ n: 'Bledník', pl: 'Bledníci', m: 'blednik', hp: 44, sp: 3.4, dmg: 7, at: 0.8, h: 0.9, cost: 1.1, xp: 4, weak: ['ohen', 'sip'], info: 'Bez očí, zato velmi rychlý.' }),
  rypak: U({ n: 'Rypák', pl: 'Rypáci', m: 'rypak', hp: 230, sp: 1.9, r: 0.5, dmg: 24, at: 1.3, arm: 'kuze', h: 1.2, cost: 4.4, xp: 14, gold: 3, build: 1.6, weak: ['ohen', 'sek'], info: 'Podhrabe se pod hradbou a vyleze uvnitř.' }),
  plivac: U({ n: 'Plivač', pl: 'Plivači', m: 'plivac', hp: 95, sp: 2.0, dmg: 15, dt: 'ohen', at: 2.3, rng: 7.5, shot: 'hliva', h: 1.1, cost: 3, xp: 9, gold: 2, build: 1.5, splash: 1.1, wind: 0.5, weak: ['sip', 'sek'], info: 'Žíravina po něm zůstává na zemi a rozežírá zdi.' }),
  druzak: U({ n: 'Drúzák', pl: 'Drúzáci', m: 'druzak', hp: 430, sp: 1.5, r: 0.7, dmg: 34, at: 1.5, rng: 1.4, arm: 'krystal', h: 1, cost: 7, xp: 22, gold: 5, build: 1.3, weak: ['drt'], info: 'Krystalový krunýř odráží šípy. Pomůže kladivo a balvany.' }),
  roj: U({ n: 'Netopýr', pl: 'Hejno netopýrů', m: 'roj', hp: 24, sp: 4.2, r: 0.28, dmg: 5, at: 0.9, arm: 'vzduch', fly: 1.5, h: 0.4, cost: 0.7, xp: 2, gold: 0, aim: 'cokoli', weak: ['sip', 'runa'], info: 'Přeletí každou zeď. Stačí na ně lučištníci.' }),
  zernov: U({ n: 'Žernov', m: 'zernov', hp: 5200, sp: 2.6, r: 1.2, dmg: 90, dt: 'drt', at: 2.2, rng: 3.4, arm: 'kuze', h: 4.5, s: 1, cost: 70, xp: 300, gold: 90, build: 1.8, splash: 2.3, wind: 0.5, boss: true, weak: ['ohen', 'runa'], info: 'Červ s mlýnským kamenem místo tlamy. Zavrtá se a vynoří se jinde.' }),
  /* giants and dragons */
  mechoun: U({ n: 'Mechoun', pl: 'Mechouni', m: 'mechoun', hp: 480, sp: 1.7, r: 0.65, dmg: 36, dt: 'drt', at: 1.6, rng: 1.6, arm: 'kuze', h: 2.4, cost: 7.5, xp: 22, gold: 5, build: 1.4, wind: 0.5, weak: ['ohen'], info: 'Rány se mu zacelují. Oheň hojení zastaví.' }),
  obr: U({ n: 'Horský obr', pl: 'Horští obři', m: 'obr', hp: 1250, sp: 1.35, r: 0.95, dmg: 85, dt: 'drt', at: 2.4, rng: 2.4, arm: 'kuze', h: 4.2, s: 0.86, cost: 20, xp: 60, gold: 16, build: 2.2, splash: 1.8, wind: 0.5, weak: ['sek', 'ohen'], info: 'Hází balvany a hradbu přejde jako plot.' }),
  san: U({ n: 'Saň', pl: 'Saně', m: 'san', hp: 230, sp: 3.4, r: 0.7, dmg: 22, dt: 'ohen', at: 2.2, rng: 5, shot: 'uhel', arm: 'vzduch', fly: 2.7, h: 0.8, cost: 8, xp: 24, gold: 6, build: 1.4, aim: 'cokoli', splash: 1.2, wind: 0.35, weak: ['sip', 'runa'], info: 'Létá nad hradbami a pálí věže shora.' }),
  mlok: U({ n: 'Žhavý mlok', pl: 'Žhaví mloci', m: 'mlok', hp: 105, sp: 2.8, r: 0.5, dmg: 14, dt: 'ohen', at: 1, h: 0.6, cost: 2.4, xp: 8, gold: 2, weak: ['runa', 'drt'], info: 'Když padne, vybuchne. Nenech ho ke zdi.' }),
  mrazouch: U({ n: 'Obr Mrazouch', m: 'obr', hp: 5600, sp: 1.3, r: 1.25, dmg: 130, dt: 'drt', at: 2.6, rng: 3, arm: 'kuze', h: 5.5, s: 1.22, cost: 75, xp: 320, gold: 100, build: 2.2, splash: 2.6, wind: 0.5, boss: true, weak: ['ohen', 'sek'], info: 'Co se k němu přiblíží, mrzne. Hází celé skály.' }),
  sopouch: U({ n: 'Drak Sopouch', m: 'sopouch', hp: 8000, sp: 3.6, r: 1.6, dmg: 58, dt: 'ohen', at: 3, rng: 4, arm: 'kamen', fly: 5, h: 2.6, s: 0.86, cost: 120, xp: 600, gold: 200, build: 1.6, splash: 2.4, boss: true, weak: ['drt', 'runa'], info: 'Na hřbetě mu dýmají sopečné komíny. Když dosedne, je tvoje chvíle.' }),
} satisfies Record<string, UDef>;
export type UKey = keyof typeof UNITS;
export const UD: Record<string, UDef> = UNITS;

/* ───────────── Buildings ───────────── */
export type BKey = 'tvrz' | 'dum' | 'pila' | 'lom' | 'dul' | 'trziste' | 'kasarny' | 'kovarna' | 'ohen' | 'hradba' | 'brana' | 'vez' | 'balista' | 'vrhac' | 'runa' | 'chrlic' | 'obelisk' | 'bodce' | 'smola' | 'mina';
export interface Lvl { cost: Cost; hp: number; dmg?: number; at?: number; rng?: number; inc?: Cost; n?: string; splash?: number }
export interface BDef { n: string; k: 'hosp' | 'vojsko' | 'obrana' | 'pasti'; w: number; h: number; lv: Lvl[]; node?: string; info: string; dt?: Dmg; shot?: Shot; hgt: number; max?: number; near?: 'les' | 'kamen' | 'zlato'; grow?: number; wind?: number; noAir?: boolean }
export const BUILD: Record<BKey, BDef> = {
  tvrz: { n: 'Tvrz', k: 'vojsko', w: 5, h: 5, hgt: 4, info: 'Srdce pevnosti. Když padne, je konec.', lv: [{ cost: [0, 0, 0, 0, 0, 0], hp: 1800, inc: [8, 4, 10, 0, 0, 0] }, { cost: [80, 110, 70, 0, 0, 0], hp: 2800, inc: [12, 8, 18, 0, 0, 0] }, { cost: [140, 220, 150, 6, 6, 6], hp: 4200, inc: [16, 12, 28, 0, 0, 0] }] },
  dum: { n: 'Dům', k: 'hosp', w: 2, h: 2, hgt: 1.8, info: 'Lidé platí daně. Za úsvitu přinese zlato.', grow: 6, lv: [{ cost: [36, 0, 0, 0, 0, 0], hp: 220, inc: [0, 0, 9, 0, 0, 0] }, { cost: [44, 20, 0, 0, 0, 0], hp: 380, inc: [0, 0, 17, 0, 0, 0] }] },
  pila: { n: 'Pila', k: 'hosp', w: 2, h: 2, hgt: 1.5, near: 'les', info: 'Za úsvitu dá dřevo. Čím víc stromů kolem, tím víc.', grow: 5, lv: [{ cost: [26, 0, 8, 0, 0, 0], hp: 220, inc: [18, 0, 0, 0, 0, 0] }, { cost: [30, 24, 14, 0, 0, 0], hp: 340, inc: [31, 0, 0, 0, 0, 0] }] },
  lom: { n: 'Lom', k: 'hosp', w: 2, h: 2, hgt: 1.5, near: 'kamen', info: 'Stojí na ložisku kamene. Za úsvitu dá kámen.', lv: [{ cost: [38, 0, 8, 0, 0, 0], hp: 240, inc: [0, 18, 0, 0, 0, 0] }, { cost: [52, 0, 20, 0, 0, 0], hp: 360, inc: [0, 31, 0, 0, 0, 0] }] },
  dul: { n: 'Zlatý důl', k: 'hosp', w: 2, h: 2, hgt: 1.3, near: 'zlato', info: 'Stojí na zlaté žíle. Vydělá víc než tři domy.', lv: [{ cost: [50, 24, 0, 0, 0, 0], hp: 300, inc: [0, 0, 26, 0, 0, 0] }, { cost: [60, 60, 0, 0, 0, 0], hp: 460, inc: [0, 0, 44, 0, 0, 0] }] },
  trziste: { n: 'Tržiště', k: 'hosp', w: 2, h: 2, hgt: 1.2, max: 1, node: 'L2a', info: 'O čtvrtinu víc zlata za úsvitu. Chybějící dřevo a kámen doplácíš levněji.', lv: [{ cost: [60, 20, 30, 0, 0, 0], hp: 260 }] },
  kasarny: { n: 'Kasárny', k: 'vojsko', w: 3, h: 3, hgt: 2.4, max: 4, info: 'Každé kasárny vycvičí jeden oddíl. Padlí se za úsvitu vrátí.', grow: 26, lv: [{ cost: [70, 34, 16, 0, 0, 0], hp: 520 }, { cost: [60, 80, 40, 0, 0, 0], hp: 800 }] },
  kovarna: { n: 'Kovárna', k: 'vojsko', w: 2, h: 2, hgt: 2.4, max: 1, info: 'Vylepší hrdinovi zbraň a zbroj.', lv: [{ cost: [50, 50, 20, 0, 0, 0], hp: 420 }] },
  ohen: { n: 'Strážný oheň', k: 'vojsko', w: 1, h: 1, hgt: 1.7, info: 'Rozšíří území, na kterém smíš stavět, a v noci osvětlí okolí.', grow: 8, lv: [{ cost: [24, 24, 0, 0, 0, 0], hp: 260, rng: 9 }] },
  hradba: { n: 'Hradba', k: 'obrana', w: 1, h: 1, hgt: 1.3, info: 'Zastaví nepřítele. Táhni prstem a postavíš celou řadu.', lv: [{ cost: [3, 0, 0, 0, 0, 0], hp: 190, n: 'Palisáda' }, { cost: [0, 5, 0, 0, 0, 0], hp: 460, n: 'Kamenná hradba' }, { cost: [0, 7, 0, 1, 0, 0], hp: 950, n: 'Runová hradba' }] },
  brana: { n: 'Brána', k: 'obrana', w: 3, h: 1, hgt: 1.8, info: 'Tvoji projdou, nepřítel ne.', lv: [{ cost: [16, 0, 0, 0, 0, 0], hp: 420, n: 'Dřevěná brána' }, { cost: [10, 26, 0, 0, 0, 0], hp: 1000, n: 'Kamenná brána' }] },
  vez: { n: 'Střelecká věž', k: 'obrana', w: 2, h: 2, hgt: 3, dt: 'sip', shot: 'sip', info: 'Rychlé šípy. Nejlepší na slabé nepřátele a letce.', lv: [{ cost: [44, 0, 0, 0, 0, 0], hp: 340, dmg: 13, at: 0.62, rng: 8.5 }, { cost: [24, 36, 0, 0, 0, 0], hp: 620, dmg: 21, at: 0.55, rng: 9.2 }, { cost: [30, 80, 24, 0, 0, 0], hp: 1000, dmg: 33, at: 0.46, rng: 10 }] },
  balista: { n: 'Balista', k: 'obrana', w: 2, h: 2, hgt: 2, dt: 'drt', shot: 'sipka', node: 'K2a', info: 'Prorazí celou řadu nepřátel, i obra.', lv: [{ cost: [50, 40, 0, 0, 0, 0], hp: 480, dmg: 62, at: 2.1, rng: 10.5 }, { cost: [60, 90, 30, 0, 0, 0], hp: 850, dmg: 112, at: 1.8, rng: 11.5 }] },
  vrhac: { n: 'Vrhač', k: 'obrana', w: 2, h: 2, hgt: 2, dt: 'drt', shot: 'balvan', node: 'K4a', noAir: true, info: 'Hází balvany do davu. Nestřílí na blízko ani na letce.', lv: [{ cost: [70, 60, 0, 0, 0, 0], hp: 460, dmg: 75, at: 3.4, rng: 13, splash: 2.1 }, { cost: [80, 120, 40, 0, 0, 0], hp: 780, dmg: 135, at: 3, rng: 14.5, splash: 2.5 }] },
  runa: { n: 'Runový sloup', k: 'obrana', w: 2, h: 2, hgt: 2.1, dt: 'runa', shot: 'runa', node: 'R1', info: 'Runy projdou štítem i krunýřem.', lv: [{ cost: [0, 56, 0, 0, 3, 0], hp: 420, dmg: 44, at: 1.15, rng: 8.5, n: 'Runový sloup' }, { cost: [0, 60, 30, 0, 5, 0], hp: 700, dmg: 76, at: 1.05, rng: 9.5, n: 'Silnější runy' }] },
  chrlic: { n: 'Chrlič', k: 'obrana', w: 2, h: 2, hgt: 1.8, dt: 'ohen', node: 'O2a', noAir: true, info: 'Zalije vše před sebou ohněm. Krátký dosah.', lv: [{ cost: [20, 56, 0, 0, 0, 3], hp: 620, dmg: 52, at: 0.25, rng: 4.6 }, { cost: [20, 90, 30, 0, 0, 5], hp: 980, dmg: 92, at: 0.25, rng: 5.2 }] },
  obelisk: { n: 'Hvězdný obelisk', k: 'obrana', w: 3, h: 3, hgt: 4.6, node: 'R5', max: 1, info: 'Jednou za noc strhne z nebe hvězdy na místo, které určíš.', lv: [{ cost: [0, 160, 80, 0, 12, 0], hp: 1200 }] },
  bodce: { n: 'Bodce', k: 'pasti', w: 1, h: 1, hgt: 0.3, info: 'Bodají a zpomalují. Po čase se opotřebují.', lv: [{ cost: [9, 0, 0, 0, 0, 0], hp: 260, dmg: 15, at: 0.5 }] },
  smola: { n: 'Smůla', k: 'pasti', w: 1, h: 1, hgt: 0.3, node: 'O1', info: 'Zpomalí všechny, kdo do ní vkročí. Od ohně vzplane.', lv: [{ cost: [12, 0, 0, 0, 0, 0], hp: 1, rng: 1.7 }] },
  mina: { n: 'Trpasličí mina', k: 'pasti', w: 1, h: 1, hgt: 0.3, node: 'O4a', info: 'Čeká, až se kolem shromáždí dav. Pak vybuchne.', lv: [{ cost: [6, 18, 0, 0, 0, 1], hp: 1, dmg: 260, splash: 2.4 }] },
};
/** Squads the barracks can train. */
export const SQUADS: { u: UKey; n: string; size: number; node?: string; cost: Cost }[] = [
  { u: 'kopinik', n: 'Kopiníci', size: 6, cost: [0, 0, 0, 0, 0, 0] }, { u: 'lucistnik', n: 'Lučištníci', size: 6, node: 'L1', cost: [20, 0, 20, 0, 0, 0] }, { u: 'sekernik', n: 'Sekerníci', size: 5, node: 'L2b', cost: [0, 0, 40, 3, 0, 0] }, { u: 'medved', n: 'Medvědí jízda', size: 4, node: 'L4a', cost: [0, 0, 80, 4, 4, 4] },
];

/* ───────────── The tree ───────────── */
export type Br = 'K' | 'R' | 'O' | 'L';
export interface Node { id: string; b: Br; t: number; n: string; info: string; cost: Cost; icon: string; or?: string }
const N = (id: string, n: string, info: string, cost: Cost, icon: string, or?: string): Node => ({ id, b: id[0] as Br, t: +id[1], n, info, cost, icon, or });
export const BRANCH: Record<Br, { n: string; res: number; info: string }> = { K: { n: 'Kámen', res: 3, info: 'Hradby, balisty a stroje. Živí ho železo hordy.' }, R: { n: 'Runy', res: 4, info: 'Kouzelné sloupy, štíty a hvězdy. Živí ho krystal z hlubin.' }, O: { n: 'Oheň', res: 5, info: 'Chrliče, miny a kalené zbraně. Živí ho žár obrů a draků.' }, L: { n: 'Lid', res: 2, info: 'Vojsko, obchod a odvaha. Stačí mu zlato a trocha od každého.' } };
export const TREE: Node[] = [
  N('K1', 'Kamenné hradby', 'Palisády a dřevěné brány můžeš přestavět na kamenné.', [0, 0, 0, 5, 0, 0], 'zed'),
  N('K2a', 'Balisty', 'Odemkne balistu. Její šipka projde celou řadou.', [0, 0, 0, 9, 0, 0], 'balista'),
  N('K2b', 'Zednická škola', 'Stavby stojí o 20 % méně a za úsvitu se samy opraví.', [0, 0, 0, 8, 0, 0], 'zednik'),
  N('K3a', 'Ostnaté hradby', 'Kdo tluče do hradby, sám krvácí.', [0, 0, 0, 13, 0, 0], 'ostny', 'K3b'),
  N('K3b', 'Hluboké základy', 'Hradby vydrží o 60 % víc a nikdo je nepodhrabe.', [0, 0, 0, 13, 0, 0], 'zaklady', 'K3a'),
  N('K4a', 'Vrhače', 'Odemkne vrhač balvanů.', [0, 0, 0, 17, 0, 0], 'vrhac'),
  N('K4b', 'Runová hradba', 'Nejsilnější hradby. Věže vydrží o polovinu víc.', [0, 0, 0, 16, 2, 0], 'runahradba'),
  N('K5', 'Kamenný strážce', 'Padlá věž povstane a bojuje za tebe. Každý úsvit se obnoví.', [0, 60, 0, 28, 0, 0], 'strazce'),
  N('R1', 'Runový sloup', 'Odemkne věž, jejíž střely projdou štítem i krunýřem.', [0, 0, 0, 0, 5, 0], 'runa'),
  N('R2a', 'Mrazivé runy', 'Runové sloupy nepřátele zpomalí a občas zmrazí.', [0, 0, 0, 0, 9, 0], 'mraz'),
  N('R2b', 'Bleskové runy', 'Střela runového sloupu přeskočí na další tři nepřátele.', [0, 0, 0, 0, 9, 0], 'blesk'),
  N('R3a', 'Štít tvrze', 'Tvrz a stavby kolem ní chrání štít, který se obnovuje.', [0, 0, 0, 0, 13, 0], 'stit', 'R3b'),
  N('R3b', 'Runové cesty', 'Mezi tvrzí a strážnými ohni se přeneseš klepnutím.', [0, 0, 0, 0, 11, 0], 'cesty', 'R3a'),
  N('R4a', 'Živé světlo', 'Nepřátelé ve světle ohňů jsou pomalejší a zranitelnější.', [0, 0, 0, 0, 16, 0], 'svetlo'),
  N('R4b', 'Ozvěna', 'Schopnosti hrdiny se obnoví o pětinu dřív.', [0, 0, 0, 0, 16, 0], 'ozvena'),
  N('R5', 'Hvězdný obelisk', 'Odemkne obelisk, který jednou za noc strhne hvězdy z nebe.', [0, 0, 0, 0, 28, 0], 'obelisk'),
  N('O1', 'Smůla', 'Odemkne smůlu. Zpomaluje a od ohně vzplane.', [0, 0, 0, 0, 0, 4], 'smola'),
  N('O2a', 'Chrliče', 'Odemkne chrlič, který zalévá nepřátele ohněm.', [0, 0, 0, 0, 0, 9], 'chrlic'),
  N('O2b', 'Kalené zbraně', 'Hrdina i vojáci dávají o 25 % větší rány.', [0, 0, 0, 0, 0, 9], 'kaleni'),
  N('O3a', 'Zápalné šípy', 'Šípy z věží zapalují. Zapálí i smůlu.', [0, 0, 0, 0, 0, 13], 'sipohen', 'O3b'),
  N('O3b', 'Trhavé střely', 'Balisty a vrhače po zásahu vybuchnou.', [0, 0, 0, 0, 0, 13], 'vybuch', 'O3a'),
  N('O4a', 'Trpasličí miny', 'Odemkne miny do země.', [0, 0, 0, 0, 0, 15], 'mina'),
  N('O4b', 'Dračí zbroj', 'Hrdina a vojáci dostávají o 30 % menší rány. Oheň jim nevadí.', [0, 0, 0, 0, 0, 16], 'zbroj'),
  N('O5', 'Srdce výhně', 'Z tvrze můžeš vypustit vlnu ohně, která přejede celé údolí.', [0, 0, 0, 0, 0, 28], 'srdce'),
  N('L1', 'Lučištníci', 'Kasárny vycvičí lučištníky a každý oddíl má o dva muže víc.', [0, 0, 50, 0, 0, 0], 'luk'),
  N('L2a', 'Tržiště', 'Odemkne tržiště. O čtvrtinu víc zlata a výměna surovin.', [30, 0, 50, 0, 0, 0], 'trh'),
  N('L2b', 'Sekerníci', 'Kasárny vycvičí trpasličí sekerníky.', [0, 0, 70, 4, 0, 0], 'sekera'),
  N('L3a', 'Domobrana', 'Za soumraku vyjdou z každého domu dva obránci.', [0, 0, 90, 2, 2, 2], 'domobrana', 'L3b'),
  N('L3b', 'Veteráni', 'Oddíl, který přežije noc, zesílí. Až třikrát.', [0, 0, 90, 2, 2, 2], 'veterani', 'L3a'),
  N('L4a', 'Medvědí jízda', 'Kasárny vycvičí medvědí jezdce.', [0, 0, 120, 4, 4, 4], 'medved'),
  N('L4b', 'Bubny a prapory', 'Oddíly, které jdou za rohem, bijí o 35 % víc a běží rychleji.', [0, 0, 100, 3, 3, 3], 'buben'),
  N('L5', 'Jeden prapor', 'Dva oddíly navíc bez kasáren. Zatroubení na roh ohromí nepřátele.', [0, 0, 180, 8, 8, 8], 'prapor'),
];
export const NODE: Record<string, Node> = Object.fromEntries(TREE.map(n => [n.id, n]));
/** What must be known before: at least one node of the previous row in the same branch. */
export const opens = (id: string, has: (n: string) => boolean): boolean => { const n = NODE[id]; if (n.t > 1 && !TREE.some(q => q.b === n.b && q.t === n.t - 1 && has(q.id))) return false; return !(n.or && has(n.or)); };

/* ───────────── Heroes ───────────── */
export type HKey = 'kovrad' | 'veleda' | 'ratibor' | 'tisa';
export interface Skill { id: string; n: string; icon: string; cd: number; aim: 'sam' | 'bod' | 'smer'; rng: number; r: number; info: string }
export interface Perk { id: string; n: string; info: string; max: number; icon: string }
export interface Talent { id: string; n: string; info: string }
export interface HDef { n: string; role: string; about: string; m: string; s: number; hp: number; sp: number; dmg: number; dt: Dmg; at: number; rng: number; wind: number; arc: number; shot?: Shot; passive: string; skills: Skill[]; perks: Perk[]; talents: Talent[][]; col: string }
export const PERKS: Perk[] = [
  { id: 'g1', n: 'Ostrá ocel', info: 'Základní útok o 18 % silnější.', max: 5, icon: 'mec' }, { id: 'g2', n: 'Rychlá ruka', info: 'Útočíš o 13 % rychleji.', max: 5, icon: 'rychlost' }, { id: 'g3', n: 'Tuhý kořínek', info: 'O 18 % víc zdraví a hned se kus vyléčíš.', max: 5, icon: 'srdce1' }, { id: 'g4', n: 'Lehký krok', info: 'Běháš o 8 % rychleji.', max: 3, icon: 'boty' }, { id: 'g5', n: 'Soustředění', info: 'Schopnosti se obnoví o 9 % dřív.', max: 4, icon: 'ozvena' },
  { id: 'g7', n: 'Dlouhá paže', info: 'Dosáhneš o 15 % dál.', max: 2, icon: 'dosah' }, { id: 'g8', n: 'Druhý dech', info: 'I v boji se ti pomalu vrací zdraví.', max: 3, icon: 'dech' }, { id: 'g9', n: 'Velitel', info: 'Oddíly mají o 15 % víc zdraví i síly.', max: 3, icon: 'prapor' }, { id: 'g10', n: 'Mistr hradeb', info: 'Věže dávají o 8 % větší rány.', max: 3, icon: 'vez' },
];
const S = (id: string, n: string, icon: string, cd: number, aim: Skill['aim'], rng: number, r: number, info: string): Skill => ({ id, n, icon, cd, aim, rng, r, info }), P = (id: string, n: string, info: string, max = 1, icon = 'hvezda'): Perk => ({ id, n, info, max, icon });
export const HEROES: Record<HKey, HDef> = {
  kovrad: { n: 'Kovrad', role: 'Trpasličí kovář', about: 'Výheň nosí na zádech a svou pevnost v hlavě. Kde stojí on, tam drží zeď.', m: 'kovrad', s: 1.14, hp: 470, sp: 4.5, dmg: 34, dt: 'drt', at: 0.85, rng: 1.75, wind: 0.42, arc: 1.5, col: '#ff9a3c', passive: 'Stavby v jeho blízkosti se samy opravují a všechno staví o desetinu levněji.',
    skills: [S('uder', 'Úder do země', 'uder', 8, 'sam', 0, 3.5, 'Omráčí nepřátele kolem a opraví blízké stavby.'), S('balistka', 'Polní balista', 'balista', 17, 'bod', 5, 1, 'Postaví malou balistu, která chvíli střílí za tebe.'), S('rozzhav', 'Rozžhavení', 'rozzhav', 20, 'sam', 0, 8.5, 'Věže kolem střílejí mnohem rychleji a jejich střely pálí.'), S('kovadlina', 'Kovadlina předků', 'kovadlina', 55, 'bod', 9, 4, 'Z nebe spadne kovadlina a rozdrtí všechno pod sebou.')],
    perks: [P('k1', 'Otřes', 'Úder do země zasáhne o čtvrtinu dál a silněji.', 2, 'uder'), P('k2', 'Dvojice', 'Místo jedné polní balisty postavíš dvě.', 1, 'balista'), P('k3', 'Žhavé jádro', 'Rozžhavení zapálí i nepřátele kolem tebe.', 1, 'rozzhav'), P('k4', 'Ohnivé kladivo', 'Každá třetí rána vybuchne plamenem.', 1, 'kladivo'), P('k5', 'Mistr zedník', 'Opravuješ dvakrát rychleji a dál.', 1, 'zednik'), P('k6', 'Těžší kovadlina', 'Kovadlina má o třetinu větší dopad a nechá po sobě lávu.', 1, 'kovadlina'), P('k7', 'Trpasličí výdrž', 'Pod polovinou zdraví dostáváš o 40 % menší rány.', 1, 'stit'), P('k8', 'Dlouhý knot', 'Polní balisty vydrží déle a dávají větší rány.', 2, 'balista')],
    talents: [[{ id: 'k_a1', n: 'Mozolnaté ruce', info: 'Základní útok +8 %.' }, { id: 'k_a2', n: 'Kovadlo', info: 'Každá čtvrtá rána omráčí.' }, { id: 'k_a3', n: 'Bijec', info: 'Úder do země se obnoví o 25 % dřív.' }], [{ id: 'k_b1', n: 'Kus skály', info: 'Zdraví +12 %.' }, { id: 'k_b2', n: 'Kovaná zástěra', info: 'O 12 % menší rány.' }, { id: 'k_b3', n: 'Nezdolný', info: 'Po pádu se vrátíš dvakrát rychleji.' }], [{ id: 'k_c1', n: 'Zásoby v podzemí', info: 'Začínáš s 60 dřeva a 40 kamene navíc.' }, { id: 'k_c2', n: 'Přesné plány', info: 'Věže mají o 10 % větší dosah.' }, { id: 'k_c3', n: 'Mistrovské dílo', info: 'První věž každé bitvy je zdarma na druhé úrovni.' }]] },
  veleda: { n: 'Veleda', role: 'Runová mágyně', about: 'Kameny kolem ní krouží od dětství. Naučila se jim naslouchat dřív než lidem.', m: 'veleda', s: 1.08, hp: 300, sp: 4.6, dmg: 30, dt: 'runa', at: 0.8, rng: 7.2, wind: 0.42, arc: 0, shot: 'runa', col: '#6fe0ff', passive: 'Každý pátý útok přeskočí jako blesk na další tři nepřátele.',
    skills: [S('koule', 'Ohnivá koule', 'koule', 5, 'smer', 9.5, 2.3, 'Vybuchne při dopadu a zapálí vše kolem.'), S('mraz', 'Mrazivý kruh', 'mraz', 12, 'sam', 0, 4.4, 'Zmrazí nepřátele kolem tebe.'), S('krok', 'Runový krok', 'krok', 9, 'bod', 7.5, 2.2, 'Přeneseš se jinam. Na původním místě vybuchne runa.'), S('hvezdy', 'Hvězdný déšť', 'hvezdy', 62, 'bod', 10, 5.2, 'Na místo, které určíš, padají několik vteřin hvězdy.')],
    perks: [P('v1', 'Rozdvojený plamen', 'Ohnivá koule se rozletí na tři.', 1, 'koule'), P('v2', 'Věčný led', 'Mráz drží o polovinu déle a zmrzlí dostávají větší rány.', 1, 'mraz'), P('v3', 'Ozvěna kroku', 'Runový krok můžeš použít dvakrát po sobě.', 1, 'krok'), P('v4', 'Řetěz blesků', 'Blesk přeskočí už při každém třetím útoku a na pět cílů.', 1, 'blesk'), P('v5', 'Žár run', 'Oheň pálí dvakrát silněji.', 1, 'ohen'), P('v6', 'Obíhající kameny', 'Kameny kolem tebe drtí nepřátele, kteří přijdou blízko.', 2, 'runa'), P('v7', 'Runový štít', 'Po každé schopnosti tě chvíli chrání štít.', 1, 'stit'), P('v8', 'Hvězdokupa', 'Při hvězdném dešti spadne o osm hvězd víc.', 2, 'hvezdy')],
    talents: [[{ id: 'v_a1', n: 'Jasná mysl', info: 'Základní útok +8 %.' }, { id: 'v_a2', n: 'Druhá jiskra', info: 'Blesk přeskočí na jeden cíl navíc.' }, { id: 'v_a3', n: 'Žhavé dlaně', info: 'Ohnivá koule se obnoví o 25 % dřív.' }], [{ id: 'v_b1', n: 'Plášť ze soví letky', info: 'Zdraví +12 %.' }, { id: 'v_b2', n: 'Lehkost', info: 'Rychlost +6 %.' }, { id: 'v_b3', n: 'Poslední runa', info: 'Jednou za noc místo pádu zmrazíš vše kolem a vyléčíš se na 40 %.' }], [{ id: 'v_c1', n: 'Váček krystalů', info: 'Začínáš s 5 krystaly.' }, { id: 'v_c2', n: 'Rytina', info: 'Runové sloupy dávají o 15 % větší rány.' }, { id: 'v_c3', n: 'Hvězdářka', info: 'Hvězdný déšť se obnoví o 25 % dřív.' }]] },
  ratibor: { n: 'Ratibor', role: 'Válečník v první linii', about: 'Poslední z brány u Starého mostu. Od té doby si žádnou jinou bránu vzít nenechal.', m: 'ratibor', s: 1.1, hp: 560, sp: 4.6, dmg: 32, dt: 'sek', at: 0.72, rng: 1.9, wind: 0.46, arc: 1.7, col: '#5fc3e0', passive: 'Seká široko a za každého padlého nepřítele se trochu vyléčí.',
    skills: [S('vypad', 'Výpad', 'vypad', 7, 'smer', 6.5, 1.3, 'Proletíš davem a všechny odhodíš.'), S('stitova', 'Štítová stěna', 'stit', 15, 'sam', 0, 5.5, 'Pět vteřin tě skoro nic nezraní a nepřátelé se vrhnou na tebe.'), S('zastava', 'Zástava', 'prapor', 21, 'sam', 0, 6.5, 'Vojáci u zástavy bijí silněji a hojí se.'), S('vichr', 'Ocelový vichr', 'vichr', 52, 'sam', 0, 2.9, 'Roztočíš se a sekáš všechno kolem, i za běhu.')],
    perks: [P('r1', 'Dvojí výpad', 'Výpad můžeš použít dvakrát po sobě.', 1, 'vypad'), P('r2', 'Ostny štítu', 'Štítová stěna vrací útočníkům většinu ran.', 1, 'ostny'), P('r3', 'Válečný pokřik', 'Zástava sahá dál a zrychlí i pohyb.', 1, 'prapor'), P('r4', 'Krvavá čepel', 'Za každou ránu se trochu vyléčíš.', 2, 'mec'), P('r5', 'Široký sek', 'Sekneš dál do stran a o pětinu silněji.', 2, 'dosah'), P('r6', 'Nezlomný', 'Jednou za noc přežiješ smrtelnou ránu.', 1, 'srdce1'), P('r7', 'Drtivý dopad', 'Výpad omráčí a dá o polovinu větší ránu.', 1, 'vypad'), P('r8', 'Dlouhý vichr', 'Vichr trvá déle a stahuje nepřátele k tobě.', 1, 'vichr')],
    talents: [[{ id: 'r_a1', n: 'Pevné zápěstí', info: 'Základní útok +8 %.' }, { id: 'r_a2', n: 'Protiúder', info: 'Desetina ran nepřítele se mu vrátí.' }, { id: 'r_a3', n: 'Rozběh', info: 'Výpad se obnoví o 25 % dřív.' }], [{ id: 'r_b1', n: 'Zjizvený', info: 'Zdraví +12 %.' }, { id: 'r_b2', n: 'Zbroj po otci', info: 'O 12 % menší rány.' }, { id: 'r_b3', n: 'Hradba z masa', info: 'Štítová stěna trvá o 2 vteřiny déle.' }], [{ id: 'r_c1', n: 'Věrná družina', info: 'Bitvu začínáš s oddílem kopiníků.' }, { id: 'r_c2', n: 'Cvičiště', info: 'Oddíly mají o 12 % víc zdraví i síly.' }, { id: 'r_c3', n: 'Hlas velitele', info: 'Roh zavolaným oddílům na chvíli zdvojnásobí rychlost a vyléčí je.' }]] },
  tisa: { n: 'Tiša', role: 'Stínová lovkyně', about: 'Nikdo neví, kde spí. Ráno jen přibudou šípy v tělech, která tam večer nebyla.', m: 'tisa', s: 1.08, hp: 320, sp: 5.2, dmg: 26, dt: 'sip', at: 0.62, rng: 8.2, wind: 0.5, arc: 0, shot: 'sip', col: '#7fd08a', passive: 'Každý pátý zásah v průměru zraní dvaapůlkrát víc.',
    skills: [S('stin', 'Stín', 'stin', 10, 'sam', 0, 0, 'Zmizíš a zrychlíš. První rána ze stínu je čtyřikrát silnější.'), S('vejir', 'Vějíř šípů', 'vejir', 6, 'smer', 9, 0.55, 'Vystřelíš najednou devět šípů do šířky.'), S('past', 'Past', 'past', 8, 'bod', 5.5, 2.1, 'Chytí první, kdo na ni šlápne, i všechny kolem něj.'), S('tanec', 'Tanec čepelí', 'tanec', 52, 'sam', 0, 9.5, 'Přeskočíš mezi deseti nepřáteli a nikdo tě nezasáhne.')],
    perks: [P('t1', 'Ostří ve tmě', 'Ze stínu jsou silnější hned tři rány.', 1, 'stin'), P('t2', 'Hustší vějíř', 'Ve vějíři je o šest šípů víc.', 2, 'vejir'), P('t3', 'Jedové hroty', 'Každý zásah ještě několik vteřin otravuje.', 2, 'jed'), P('t4', 'Přesná muška', 'O 12 % víc silných zásahů.', 3, 'dosah'), P('t5', 'Průstřel', 'Šípy proletí o jednoho nepřítele dál.', 2, 'sip'), P('t6', 'Mistryně pastí', 'Můžeš mít o dvě pasti víc a po sklapnutí vybuchnou.', 1, 'past'), P('t7', 'Lovecká horečka', 'Každý padlý nepřítel zkrátí čekání na schopnosti.', 1, 'ozvena'), P('t8', 'Delší tanec', 'Tanec čepelí má o šest skoků víc.', 2, 'tanec')],
    talents: [[{ id: 't_a1', n: 'Klidný dech', info: 'Základní útok +8 %.' }, { id: 't_a2', n: 'Slabina', info: 'Silné zásahy jsou třikrát silnější místo dvaapůlkrát.' }, { id: 't_a3', n: 'Plný toulec', info: 'Vějíř šípů se obnoví o 25 % dřív.' }], [{ id: 't_b1', n: 'Otužilost', info: 'Zdraví +12 %.' }, { id: 't_b2', n: 'Kočičí krok', info: 'Rychlost +6 %.' }, { id: 't_b3', n: 'Do stínu', info: 'Pod čtvrtinou zdraví sama zmizíš, jednou za minutu.' }], [{ id: 't_c1', n: 'Stopařka', info: 'Každý den najdeš v kraji o jedno místo s kořistí víc.' }, { id: 't_c2', n: 'Pytlácké finty', info: 'Bodce a pasti dávají o 40 % větší rány.' }, { id: 't_c3', n: 'Mistryně tance', info: 'Tanec čepelí se obnoví o 25 % dřív.' }]] },
};
export const HKEYS = Object.keys(HEROES) as HKey[];
/** Experience needed for the next level. */
export const xpFor = (l: number): number => Math.round(18 + l * 22 + l * l * 3.8);

/* ───────────── Relics ───────────── */
export const RELICS: { id: string; n: string; info: string; icon: string }[] = [
  { id: 'kladivo', n: 'Hlavice z hvězdné rudy', info: 'Věže dávají o 14 % větší rány.', icon: 'r_ruda' }, { id: 'roh', n: 'Měděný roh', info: 'Do oddílů se i v noci pomalu vracejí muži.', icon: 'roh' }, { id: 'lucerna', n: 'Poutníkova lucerna', info: 'Strážné ohně svítí a chrání o třetinu dál.', icon: 'r_lucerna' }, { id: 'plast', n: 'Plášť z mlhy', info: 'Hrdina běhá o 10 % rychleji a každé desáté ráně uhne.', icon: 'r_plast' },
  { id: 'mlok', n: 'Mločí srdce', info: 'Oheň pálí nepřátele o 60 % víc.', icon: 'r_mlok' }, { id: 'zrcadlo', n: 'Zrcadlový krystal', info: 'Šestina střel se od hrdiny odrazí zpět.', icon: 'r_zrcadlo' }, { id: 'vahy', n: 'Kupecké váhy', info: 'Za úsvitu dostaneš o 18 % víc všeho.', icon: 'trh' }, { id: 'semeno', n: 'Semeno horského dubu', info: 'Hradby v noci samy srůstají.', icon: 'r_semeno' },
  { id: 'zub', n: 'Zub ze žernovu', info: 'Obři, draci a náčelníci dostávají o čtvrtinu větší rány.', icon: 'r_zub' }, { id: 'hodiny', n: 'Přesýpací hodiny', info: 'Schopnosti se obnoví o 13 % dřív.', icon: 'r_hodiny' }, { id: 'naramek', n: 'Náramek ze tří kovů', info: 'Hrdina má o 12 % víc zdraví i síly.', icon: 'r_naramek' }, { id: 'uhlik', n: 'Věčný uhlík', info: 'Tvrz sama metá ohnivé koule.', icon: 'r_uhlik' },
  { id: 'mapa', n: 'Mapa starých štol', info: 'Kořist z výprav je o třetinu větší.', icon: 'mapa' }, { id: 'tesak', n: 'Sutí broušený tesák', info: 'Hrdina má o 10 % větší šanci na silný zásah.', icon: 'r_tesak' }, { id: 'pohar', n: 'Pohár veteránů', info: 'Oddíly mají o pětinu víc zdraví a bijí silněji.', icon: 'r_pohar' }, { id: 'pistala', n: 'Kostěná píšťala', info: 'První útok každé noci je o čtvrtinu slabší.', icon: 'r_pistala' },
];

/* ───────────── Nights ───────────── */
export const FACTIONS = [
  { n: 'Horda', res: 3, icon: 'horda', col: '#e08a4a', from: [['sutak', 1, 5], ['prakovnik', 2, 2.4], ['stitoun', 2, 2.6], ['kanec', 3, 2], ['hromotluk', 3, 2], ['beranidlo', 4, 1.6], ['metac', 5, 1.3]] },
  { n: 'Hlubina', res: 4, icon: 'hlubina', col: '#b78cff', from: [['blednik', 1, 5], ['roj', 2, 2.4], ['plivac', 2, 2.2], ['rypak', 3, 2.2], ['druzak', 3, 2.2]] },
  { n: 'Obři a draci', res: 5, icon: 'obri', col: '#ff7a3c', from: [['mlok', 1, 4], ['mechoun', 2, 3], ['san', 3, 2.2], ['obr', 4, 2.2]] },
] as const;
export const NIGHT_NAMES = [['Noc tisíce nohou', 'Bubny za kopcem', 'Rezavý průvod', 'Hlad ze suti', 'Pochod pěstí', 'Dým nad cestou'], ['Šepot pod zemí', 'Bledý příliv', 'Noc bez očí', 'Praskání skály', 'Studené světlo', 'Hlas ze šachty'], ['Kroky v horách', 'Popel ve větru', 'Dech ze severu', 'Rudé oči', 'Hřmění bez mraků', 'Křídla nad sedlem']];
export interface Mod { id: string; n: string; info: string; pow: number; loot: number; icon: string }
export const MODS: Mod[] = [
  { id: 'mlha', n: 'Mlha', info: 'Věže dostřelí jen na tři čtvrtiny.', pow: 0.95, loot: 1.35, icon: 'mlha' }, { id: 'mesic', n: 'Krvavý měsíc', info: 'O 40 % víc nepřátel, dvojnásobná kořist.', pow: 1.4, loot: 2, icon: 'mesic' }, { id: 'boure', n: 'Bouře', info: 'Blesky bijí do všech, do nich i do tebe.', pow: 1, loot: 1.35, icon: 'blesk' }, { id: 'ticho', n: 'Tichá noc', info: 'Přijde jich o třetinu méně. Méně i odnesou.', pow: 0.66, loot: 0.6, icon: 'ticho' }, { id: 'spech', n: 'Uštvaní', info: 'Běží o čtvrtinu rychleji.', pow: 0.95, loot: 1.3, icon: 'rychlost' }, { id: 'krunyr', n: 'Tvrdé kůže', info: 'Vydrží o třetinu víc.', pow: 0.95, loot: 1.4, icon: 'stit' },
];
export const DIFFS = [{ n: 'Pohodová', info: 'Na pohodu. Chyby se odpouštějí.', hp: 0.58, dmg: 0.52, n_: 0.78, loot: 1.25 }, { n: 'Vyvážená', info: 'Musíš přemýšlet, ale vyhrát jde.', hp: 1, dmg: 1, n_: 1.1, loot: 1.05 }, { n: 'Tvrdá', info: 'Pro toho, kdo hru zná.', hp: 1.28, dmg: 1.3, n_: 1.38, loot: 1 }, { n: 'Krutá', info: 'Každá zeď se počítá.', hp: 1.65, dmg: 1.75, n_: 1.65, loot: 0.95 }];

/* ───────────── Lands ───────────── */
export interface Region { id: string; n: string; info: string; biome: string; nights: number; fac: number[]; spawns: number; river: number; hills: number; trees: number; boss?: UKey; mid?: UKey; pos: [number, number]; seed: number; start?: number[]; fort?: boolean; pow: number; tip: string }
export const REGIONS: Region[] = [
  { id: 'brod', n: 'Brod u Tří vrb', info: 'Tichá osada u řeky. Přes brod sem podzim po podzimu chodí hladovější a hladovější hosté.', biome: 'udoli', nights: 4, fac: [0], spawns: 1, river: 1, hills: 0.5, trees: 1, pos: [0.13, 0.76], seed: 11, pow: 0.72, tip: 'Průvodce tě naučí hrát.' },
  { id: 'sedlo', n: 'Medvědí sedlo', info: 'Úzký průsmyk mezi lesy. Kdo ho drží, drží celé údolí. Náčelník Drnohryz to ví taky.', biome: 'hvozd', nights: 6, fac: [0, 2], spawns: 2, river: 0, hills: 1, trees: 1.5, boss: 'drnohryz', pos: [0.27, 0.55], seed: 23, pow: 0.9, tip: 'Poprvé si noc vybíráš.' },
  { id: 'stola', n: 'Stříbrná štola', info: 'Horníci prokopali něco, co prokopat neměli. Od té doby v noci tiše klepe zem.', biome: 'podzim', nights: 6, fac: [0, 1], spawns: 2, river: 1, hills: 1.1, trees: 1, boss: 'zernov', pos: [0.33, 0.83], seed: 37, pow: 1, tip: 'Tvorové z hlubin nosí krystal.' },
  { id: 'schody', n: 'Ledové schody', info: 'Terasy ve věčném sněhu. Obři po nich scházejí do kraje jako po schodech.', biome: 'snih', nights: 7, fac: [2, 0], spawns: 2, river: 1, hills: 1.3, trees: 0.8, boss: 'mrazouch', pos: [0.45, 0.33], seed: 41, pow: 1.08, tip: 'Na obry potřebuješ oheň a balisty.' },
  { id: 'sine', n: 'Síně pod Hřbetem', info: 'Opuštěné trpasličí město pod horou. Slunce sem nesvítí, světlo si musíš přinést.', biome: 'jeskyne', nights: 7, fac: [1, 0], spawns: 3, river: 1, hills: 1.2, trees: 0.7, boss: 'zernov', mid: 'zernov', pos: [0.55, 0.62], seed: 53, pow: 1.12, start: [140, 90, 85, 0, 0, 0], tip: 'V podzemí svítí jen tvoje ohně.' },
  { id: 'rovina', n: 'Spálená rovina', info: 'Kdysi žitná pole, dnes popel a láva. Kmeny i draci se tu perou o každý kámen.', biome: 'popel', nights: 7, fac: [0, 2, 1], spawns: 3, river: 1, hills: 1, trees: 0.6, boss: 'drnohryz', pos: [0.70, 0.80], seed: 67, pow: 1.2, start: [160, 100, 100, 0, 0, 0], tip: 'Láva brání dobře. Použij ji.' },
  { id: 'hnizdo', n: 'Sopouchovo hnízdo', info: 'Hora, která dýchá. Na jejím vrcholu spí drak a každou noc se obrací.', biome: 'popel', nights: 7, fac: [2, 1], spawns: 2, river: 1, hills: 1.25, trees: 0.75, boss: 'sopouch', pos: [0.78, 0.42], seed: 71, pow: 0.98, start: [240, 160, 180, 0, 0, 6], tip: 'Drak dosedne. Počkej si na něj.' },
  { id: 'hradba', n: 'Poslední hradba', info: 'Za tebou je celé Závětří. Před tebou všechno ostatní.', biome: 'podzim', nights: 9, fac: [0, 1, 2], spawns: 3, river: 0, hills: 1.2, trees: 1, boss: 'sopouch', mid: 'drnohryz', pos: [0.90, 0.22], seed: 97, pow: 1.66, tip: 'Velká pevnost už stojí. Udrž ji.', start: [260, 260, 200, 6, 6, 6], fort: true },
];
