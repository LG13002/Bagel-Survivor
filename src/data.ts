// All tunable game content lives here.
import type { SongId } from './music';

export type WeaponId = 'sesame' | 'storm' | 'puddle' | 'lox' | 'coffee' | 'pin' | 'knife' | 'jar' | 'toastpop' | 'iron' | 'cutter' | 'whisk';
export type ToppingId = 'butter' | 'dough' | 'caffeine' | 'oven' | 'salt' | 'glaze' | 'honey' | 'jam' | 'seasoning' | 'frosting' | 'oil' | 'vanilla';

/** How a locked weapon is earned. 'boss' = beat that boss or mini-boss once; 'mugs' = Warm Mugs picked up in total; 'cookbook' = evolutions found; 'coins' = Dough coins picked up in total. */
export interface WeaponGoal {
  kind: 'boss' | 'mugs' | 'cookbook' | 'coins';
  boss?: string;
  target: number;
  text: string;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  icon: string;
  blurb: string;
  levels: string[]; // description of what level N (index N-1) adds; index 0 = on pickup
  evolveWith: ToppingId;
  evoName: string;
  evoBlurb: string;
  /** Locked weapons never show on level-up cards until this goal is met. */
  unlock?: WeaponGoal;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  sesame: {
    id: 'sesame',
    name: 'Sesame Shot',
    icon: 'ic_sesame',
    blurb: 'Fires seeds at the nearest enemy.',
    levels: ['Fires seeds at the nearest enemy.', '+1 seed', '+50% damage', '+1 seed', 'Seeds pierce +1, fire faster'],
    evolveWith: 'caffeine',
    evoName: 'Seed Gatling',
    evoBlurb: 'A stream of piercing seeds.',
  },
  storm: {
    id: 'storm',
    name: 'Seed Storm',
    icon: 'ic_storm',
    blurb: 'Seeds orbit you like a shield.',
    levels: ['Seeds orbit you like a shield.', '+1 orbiting seed', '+50% damage', '+1 orbiting seed', 'Wider and faster orbit'],
    evolveWith: 'oven',
    evoName: 'Everything Inferno',
    evoBlurb: 'Three rings of flaming seeds.',
  },
  puddle: {
    id: 'puddle',
    name: 'Cream Cheese Puddle',
    icon: 'ic_puddle',
    blurb: 'Sticky puddles that slow and hurt.',
    levels: ['Sticky puddles that slow and hurt.', '+1 puddle', 'Bigger puddles', '+1 puddle', 'More damage, lasts longer'],
    evolveWith: 'butter',
    evoName: 'Schmear Flood',
    evoBlurb: 'The floor around you becomes schmear.',
  },
  lox: {
    id: 'lox',
    name: 'Lox Boomerang',
    icon: 'ic_lox',
    blurb: 'A salmon slice flies out and back.',
    levels: ['A salmon slice flies out and back.', '+1 boomerang', '+50% damage', '+1 boomerang', 'Bigger, flies further'],
    evolveWith: 'glaze',
    evoName: 'Lox Cyclone',
    evoBlurb: 'Boomerangs never stop circling.',
  },
  coffee: {
    id: 'coffee',
    name: 'Hot Coffee Splash',
    icon: 'ic_coffee',
    blurb: 'Scalding splash where you are heading.',
    levels: ['Scalding splash where you are heading.', '+40% damage', 'Wider splash', 'Splash both ways', 'Faster and longer reach'],
    evolveWith: 'salt',
    evoName: 'Espresso Nova',
    evoBlurb: 'Splashes in every direction.',
  },
  pin: {
    id: 'pin',
    name: 'Rolling Pin',
    icon: 'ic_pin',
    blurb: 'Rolls across the screen, big knockback.',
    levels: ['Rolls across the screen, big knockback.', '+1 pin', '+50% damage', '+1 pin', 'Bigger pins'],
    evolveWith: 'dough',
    evoName: 'Baker’s Dozen',
    evoBlurb: 'Thirteen pins in every direction.',
  },
  knife: {
    id: 'knife',
    name: 'Piercing Butter Knife',
    icon: 'ic_knife',
    blurb: 'Knives pierce every enemy in a line.',
    levels: ['Knives pierce every enemy in a line.', '+1 knife', '+50% damage', '+1 knife', 'Longer, faster knives'],
    evolveWith: 'honey',
    evoName: 'Cutlery Drawer',
    evoBlurb: 'Fans of knives in four directions.',
    unlock: { kind: 'boss', boss: 'waffle', target: 1, text: 'Beat the Frozen Waffle' },
  },
  jar: {
    id: 'jar',
    name: 'Jam Jar Lob',
    icon: 'ic_jar',
    blurb: 'Lobbed jars leave sticky, slowing jam.',
    levels: ['Lobbed jars leave sticky, slowing jam.', '+1 jar', 'Bigger pools', '+1 jar', 'More damage, longer pools'],
    evolveWith: 'jam',
    evoName: 'Jam Session',
    evoBlurb: 'Big pools pull enemies to the middle.',
    unlock: { kind: 'mugs', target: 15, text: 'Pick up 15 Warm Mugs' },
  },
  toastpop: {
    id: 'toastpop',
    name: 'Toaster Pop',
    icon: 'ic_toastpop',
    blurb: 'Toast pops up and lands on enemies.',
    levels: ['Toast pops up and lands on enemies.', '+1 toast', '+50% damage', '+1 toast', 'Bigger splash, pops faster'],
    evolveWith: 'seasoning',
    evoName: 'Toast Barrage',
    evoBlurb: 'A rain of toast across the screen.',
    unlock: { kind: 'boss', boss: 'fburn', target: 1, text: 'Beat the Freezer Burn' },
  },
  iron: {
    id: 'iron',
    name: 'Waffle Stomp',
    icon: 'ic_iron',
    blurb: 'Heavy stamps around you, big shove.',
    levels: ['Heavy stamps around you, big shove.', '+40% damage', 'Bigger stamp', 'A second stamp on a nearby enemy', 'Faster, and dazes enemies'],
    evolveWith: 'frosting',
    evoName: 'Belgian Slam',
    evoBlurb: 'A giant stamp and a shockwave ring.',
    unlock: { kind: 'cookbook', target: 6, text: 'Discover 6 evolutions' },
  },
  cutter: {
    id: 'cutter',
    name: 'Pizza Cutter',
    icon: 'ic_cutter',
    blurb: 'A wheel that cuts through and bounces.',
    levels: ['A wheel that cuts through and bounces.', '+1 bounce', '+50% damage', '+1 wheel', 'Bigger wheels, +1 bounce'],
    evolveWith: 'oil',
    evoName: 'Pizza Party',
    evoBlurb: 'Three wheels that leave hot sauce trails.',
    unlock: { kind: 'boss', boss: 'mdough', target: 1, text: 'Beat Mother Dough' },
  },
  whisk: {
    id: 'whisk',
    name: 'Whisk Whirl',
    icon: 'ic_whisk',
    blurb: 'A whirlwind wanders out and circles back.',
    levels: ['A whirlwind wanders out and circles back.', 'Bigger whirl', '+50% damage', '+1 whirl', 'Longer trips, spins faster'],
    evolveWith: 'vanilla',
    evoName: 'Stand Mixer',
    evoBlurb: 'A big slow tornado that pulls enemies in.',
    unlock: { kind: 'coins', target: 500, text: 'Pick up 500 Dough coins' },
  },
};

export interface ToppingDef {
  id: ToppingId;
  name: string;
  icon: string;
  blurb: string;
  /** Offered only once this weapon is unlocked (the new toppings arrive with their weapons). */
  weapon?: WeaponId;
}

export const TOPPINGS: Record<ToppingId, ToppingDef> = {
  butter: { id: 'butter', name: 'Extra Butter', icon: 'ic_butter', blurb: '+10% area' },
  dough: { id: 'dough', name: 'Fresh Dough', icon: 'ic_dough', blurb: '+15% max health, heal 25' },
  caffeine: { id: 'caffeine', name: 'Caffeine', icon: 'ic_caffeine', blurb: '+8% attack speed' },
  oven: { id: 'oven', name: 'Hot Oven', icon: 'ic_oven', blurb: '+10% damage' },
  salt: { id: 'salt', name: 'Salt Crystals', icon: 'ic_salt', blurb: '+25% pickup range' },
  glaze: { id: 'glaze', name: 'Glaze', icon: 'ic_glaze', blurb: '+7% move speed' },
  honey: { id: 'honey', name: 'Honey', icon: 'ic_honey', blurb: '+4% damage; +1 projectile at levels 1 and 4', weapon: 'knife' },
  jam: { id: 'jam', name: 'Jam', icon: 'ic_jam', blurb: '+15% duration: puddles, pools, boomerangs', weapon: 'jar' },
  seasoning: { id: 'seasoning', name: 'Everything Seasoning', icon: 'ic_seasoning', blurb: '+luck: better cards and chests', weapon: 'toastpop' },
  frosting: { id: 'frosting', name: 'Cream Cheese Frosting', icon: 'ic_frosting', blurb: '-1 damage from every hit', weapon: 'iron' },
  oil: { id: 'oil', name: 'Olive Oil', icon: 'ic_oil', blurb: '+10% shot speed: seeds, knives, pins, wheels', weapon: 'cutter' },
  vanilla: { id: 'vanilla', name: 'Vanilla', icon: 'ic_vanilla', blurb: '+5% XP from seeds', weapon: 'whisk' },
};

export type StageId = 'stage1' | 'stage2' | 'stage3' | 'stage4' | 'stage5';

/** One spawn-table step: regular enemies picked by weight until stage time `until` (seconds). */
export interface MixStep {
  until: number;
  table: [EnemyKind, number][];
}

/** Everything that makes one stage what it is. The run reads all of this from the picked stage. */
export interface StageDef {
  id: StageId;
  num: number;
  name: string;
  /** One line on the stage card. */
  story: string;
  /** Picture on the stage card and the menu's stage button. */
  thumb: string;
  /** Difficulty pips on the stage card, 1 to 3. */
  pips: number;
  /** Clear this stage to unlock this one (null = always open). */
  unlockAfter: StageId | null;
  unlockText: string;
  /** False until the stage's content exists: shown as "Coming soon" and can't be picked. */
  built: boolean;
  floor: string; // tiling texture, 256 × 256
  props: 'counter' | 'freezer' | 'oven' | 'pantry' | 'bin';
  /** Freezer hazards: slippery ice patches on the floor, frost when standing still, Warm Mug drops. */
  ice?: boolean;
  frost?: boolean;
  mug?: boolean;
  /** Toaster Oven hazards: coil flare-ups (warned strips that burn), grease pops (leave a slick), solid rack posts. */
  coils?: boolean;
  grease?: boolean;
  posts?: boolean;
  /** The Pantry: solid shelves that make aisles (enemies path around them), rolling cans and flour puffs. */
  shelves?: boolean;
  cans?: boolean;
  flour?: boolean;
  /** The Bread Bin: Stale creep (grey patches that slow you and that weapons burn back), falling crumbs, and a dim bin lit around the bagel. */
  creep?: boolean;
  crumbs?: boolean;
  dark?: boolean;
  /** Dough multiplier for runs on this stage. */
  dough: number;
  /** 1.0: the Bakery rank this stage is tuned around (0 = none). The stage card warns below it, and the Daily's kit rises to it. */
  bakery?: number;
  /** XP multiplier for every seed picked up on this stage (default 1). */
  xp?: number;
  // Difficulty dials
  /** Extra health on regular enemies (bosses and elites excluded). */
  hpBonus: number;
  /** Regular enemy health is hpBonus × (1 + stageT / hpGrowth): lower grows faster over the run. */
  hpGrowth: number;
  /** Spawn speed: 1 = Stage 1's pace, higher spawns faster. */
  spawnRate: number;
  /** Contact damage multiplier for every enemy. */
  dmg: number;
  /** 1.0: everything that hurts you on this stage (touch, shots, hazards) hits this much harder (default 1). Later stages
   * are tuned around owning Bakery upgrades: bigger hits are what keep Hard Crust's flat block from cancelling the ramp. */
  hurt?: number;
  /** 1.0: health multiplier for every enemy on this stage, elites and bosses included (default 1). */
  tough?: number;
  // Cast
  mix: MixStep[];
  /** The ring waves every 30s after the mini-boss: alternating kinds. */
  wave: { kinds: [EnemyKind, EnemyKind]; banner: string };
  /** Lines of fast enemies every 20s from 2:00, or null for none. */
  lines: EnemyKind | null;
  /** Elites at 0:45 and every 60s after, taking turns through this list. */
  elites: { kind: EnemyKind; banner: string; color: string }[];
  /** One-off surprise elites at a stage time. */
  extras?: { at: number; kind: EnemyKind; banner: string; color: string }[];
  /** `line`: what the mini-boss says under its name when it arrives. */
  mini: { kind: EnemyKind; name: string; banner: string; line: string };
  /** `card`: the boss's line on the big announcement card when it arrives. */
  /** `phase2`: it changes at half health (the boss bar marks the spot). `marks`: other shares of health where it changes. */
  boss: { kind: EnemyKind; name: string; banner: string; card: string; phase2?: boolean; marks?: number[] };
  /** One line of story on the results screen the first time the stage is cleared. */
  outro: string;
  music: { run: SongId; boss: SongId };
}

const BAKERY_STAGE: StageDef = {
  id: 'stage1',
  num: 1,
  name: 'The Bakery',
  story: 'The Stale has crept onto the counter. Hold the line!',
  thumb: 'thumb_stage1',
  pips: 1,
  unlockAfter: null,
  unlockText: '',
  built: true,
  floor: 'floor_stage1',
  props: 'counter',
  dough: 1,
  hpBonus: 1.1,
  hpGrowth: 180,
  spawnRate: 1,
  dmg: 1,
  mix: [
    { until: 45, table: [['crumb', 1]] },
    { until: 90, table: [['crumb', 70], ['mold', 30]] },
    { until: 150, table: [['crumb', 50], ['mold', 30], ['knife', 20]] },
    { until: Infinity, table: [['crumb', 40], ['mold', 32], ['knife', 28]] },
  ],
  wave: { kinds: ['moldling', 'crumb'], banner: 'The crumbs close in!' },
  lines: 'ant',
  elites: [{ kind: 'elite', banner: 'A Giant Mold appears!', color: '#9fd36a' }],
  mini: { kind: 'croissant', name: 'Crusty Croissant', banner: 'Crusty Croissant!', line: 'Prepare to be flaked!' },
  boss: { kind: 'toaster', name: 'The Toaster Tyrant', banner: 'THE TOASTER TYRANT', card: "You're toast!" },
  outro: 'The Stale retreats to the Freezer. Follow it!',
  music: { run: 'run', boss: 'boss' },
};

// Their difficulty dials are first guesses, tuned with the bot benchmark when each stage is built.
export const STAGES: StageDef[] = [
  BAKERY_STAGE,
  {
    ...BAKERY_STAGE,
    id: 'stage2',
    num: 2,
    name: 'The Freezer',
    story: 'The Stale is freezing the leftovers solid. Thaw them out.',
    thumb: 'thumb_stage2',
    pips: 2,
    unlockAfter: 'stage1',
    unlockText: 'Beat the Toaster Tyrant',
    built: true,
    floor: 'floor_stage2',
    props: 'freezer',
    ice: true,
    frost: true,
    mug: true,
    dough: 1.2,
    bakery: 1,
    hpGrowth: 160,
    // Contact damage trimmed so hazards and the new elites carry the extra difficulty (bot: ~12% more damage taken than Stage 1).
    dmg: 0.94,
    hurt: 1.2,
    tough: 1.1,
    mix: [
      { until: 45, table: [['fcrumb', 1]] },
      { until: 90, table: [['fcrumb', 65], ['popsicle', 35]] },
      { until: 120, table: [['fcrumb', 45], ['popsicle', 25], ['icecube', 18], ['peapod', 12]] },
      { until: Infinity, table: [['fcrumb', 36], ['popsicle', 22], ['icecube', 16], ['peapod', 12], ['fmold', 14]] },
    ],
    wave: { kinds: ['popsicle', 'fcrumb'], banner: 'The frost closes in!' },
    lines: 'sprinkle',
    elites: [
      { kind: 'scoop', banner: 'An Ice Cream Scoop! Mind the melt.', color: '#f7a8c2' },
      { kind: 'fcroissant', banner: 'A Frosted Croissant appears!', color: '#bfe6fb' },
    ],
    extras: [{ at: 240, kind: 'tyrantjr', banner: 'Tyrant Jr. wants a turn!', color: '#ffb36b' }],
    mini: { kind: 'waffle', name: 'Frozen Waffle', banner: 'Frozen Waffle!', line: 'Chill out!' },
    boss: { kind: 'fburn', name: 'The Freezer Burn', banner: 'THE FREEZER BURN', card: 'Time to feel the burn!', phase2: true },
    outro: 'The Stale flees into the Toaster Oven. After it!',
    music: { run: 'frun', boss: 'fboss' },
  },
  {
    ...BAKERY_STAGE,
    id: 'stage3',
    num: 3,
    name: 'The Toaster Oven',
    story: 'Deep in the oven, the Stale is burning everything to a crisp.',
    thumb: 'thumb_stage3',
    pips: 3,
    unlockAfter: 'stage2',
    unlockText: 'Beat the Freezer Burn',
    built: true,
    floor: 'floor_stage3',
    props: 'oven',
    coils: true,
    grease: true,
    posts: true,
    dough: 1.4,
    bakery: 2,
    // The owner asked for a slightly harder oven after playing Part 2: 10% less XP.
    xp: 0.9,
    hpGrowth: 145,
    // Bot benchmark with the full cast: about 11% more damage taken per minute than the Freezer (target +10%).
    dmg: 1.06,
    hurt: 1.35,
    tough: 1.15,
    spawnRate: 1.04,
    mix: [
      { until: 45, table: [['ember', 1]] },
      { until: 90, table: [['ember', 62], ['popcorn', 38]] },
      { until: 120, table: [['ember', 44], ['popcorn', 24], ['btoast', 18], ['hotsauce', 14]] },
      { until: Infinity, table: [['ember', 30], ['popcorn', 20], ['btoast', 16], ['hotsauce', 12], ['tot', 14], ['mscoop', 8]] },
    ],
    wave: { kinds: ['mscoop', 'ember'], banner: 'The heat closes in!' },
    lines: 'wafflebit',
    elites: [{ kind: 'muffin', banner: 'A Molten Muffin! Mind the fire.', color: '#ff9a3c' }],
    extras: [{ at: 240, kind: 'fburnt', banner: 'The Freezer Burn is back for revenge!', color: '#ff7a5c' }],
    mini: { kind: 'flapjack', name: 'Flapjack Stack', banner: 'Flapjack Stack!', line: "You're about to get flattened!" },
    boss: { kind: 'broiler', name: 'The Broiler', banner: 'THE BROILER', card: 'Things are heating up!', phase2: true },
    outro: 'The oven is yours. But in the bread bin, a crown glints in the dark...',
    music: { run: 'orun', boss: 'oboss' },
  },
  {
    ...BAKERY_STAGE,
    id: 'stage4',
    num: 4,
    name: 'The Pantry',
    story: 'The Stale has raided the pantry. Clear the shelves.',
    thumb: 'thumb_stage4',
    pips: 4,
    unlockAfter: 'stage3',
    unlockText: 'Beat the Broiler',
    built: true,
    floor: 'floor_stage4',
    props: 'pantry',
    shelves: true,
    cans: true,
    flour: true,
    dough: 1.6,
    bakery: 3,
    xp: 0.9,
    hpGrowth: 135,
    // Bot benchmark (pin, storm and lox at 2:00 and 3:30, two passes): 27% more damage taken per minute than the oven
    // at 1.12, 7% more at 0.98. Shelves and cans carry the rest, so contact damage sits below the oven's.
    dmg: 0.94,
    hurt: 1.55,
    tough: 1.2,
    spawnRate: 1.04,
    mix: [
      { until: 45, table: [['dustbunny', 1]] },
      { until: 90, table: [['dustbunny', 62], ['sugarcube', 38]] },
      // Molten Muffins wait until 2:00, so the first two minutes teach shelves and cans with the simpler enemies.
      { until: 120, table: [['dustbunny', 44], ['sugarcube', 24], ['peacan', 14], ['pepper', 14]] },
      { until: 165, table: [['dustbunny', 36], ['sugarcube', 24], ['peacan', 12], ['pepper', 13], ['spore', 9]] },
      { until: Infinity, table: [['dustbunny', 32], ['sugarcube', 20], ['peacan', 12], ['pepper', 13], ['pmuffin', 10], ['spore', 9]] },
    ],
    wave: { kinds: ['sugarcube', 'dustbunny'], banner: 'The dust closes in!' },
    lines: 'wafflebit',
    elites: [{ kind: 'loaf', banner: 'A Moldy Loaf! It breathes spores.', color: '#a9cf6a' }],
    extras: [{ at: 240, kind: 'broilerjr', banner: 'Broiler Jr. wants a turn!', color: '#ff9a3c' }],
    mini: { kind: 'tangle', name: 'Spaghetti Tangle', banner: 'Spaghetti Tangle!', line: "You're in a knot now!" },
    boss: { kind: 'mdough', name: 'Mother Dough', banner: 'MOTHER DOUGH', card: 'I have been rising for a hundred years.', phase2: true },
    outro: 'The shelves are clear. Only the bread bin is left, and the King is waiting.',
    music: { run: 'prun', boss: 'pboss' },
  },
  {
    ...BAKERY_STAGE,
    id: 'stage5',
    num: 5,
    name: 'The Bread Bin',
    story: 'The Stale King waits in the dark. End this.',
    thumb: 'thumb_stage5',
    pips: 5,
    unlockAfter: 'stage4',
    unlockText: 'Beat Mother Dough',
    built: true,
    floor: 'floor_stage5',
    props: 'bin',
    creep: true,
    crumbs: true,
    dark: true,
    dough: 1.8,
    bakery: 4,
    xp: 0.9,
    hpGrowth: 125,
    dmg: 1.1,
    hurt: 1.75,
    tough: 1.3,
    spawnRate: 1.12,
    mix: [
      { until: 45, table: [['stalecrumb', 1]] },
      { until: 90, table: [['stalecrumb', 66], ['bspore', 34]] },
      { until: 120, table: [['stalecrumb', 58], ['bspore', 26], ['knight', 16]] },
      // From 2:00 one regular from each earlier stage joins in: the whole kitchen has turned.
      { until: Infinity, table: [['stalecrumb', 34], ['bspore', 18], ['knight', 10], ['tot', 9], ['fcrumb', 10], ['ember', 9], ['dustbunny', 10]] },
    ],
    wave: { kinds: ['bspore', 'stalecrumb'], banner: 'The Stale closes in!' },
    lines: 'crumbmarch',
    // The gauntlet: each elite slot brings back an old boss, smaller, with one of its attacks.
    elites: [
      { kind: 'tyrantjr', banner: 'The Toaster Tyrant is back!', color: '#ffb36b' },
      { kind: 'fburnt', banner: 'The Freezer Burn is back!', color: '#ff7a5c' },
      { kind: 'broilerjr', banner: 'The Broiler is back!', color: '#ff9a3c' },
      { kind: 'tanglejr', banner: 'The Spaghetti Tangle is back!', color: '#f0d27a' },
    ],
    mini: { kind: 'mdoughjr', name: 'Mother Dough', banner: 'Mother Dough returns!', line: 'I rise again!' },
    boss: { kind: 'king', name: 'The Stale King', banner: 'THE STALE KING', card: 'Everything goes stale in the end.', marks: [2 / 3, 1 / 3] },
    outro: 'The Stale King has crumbled. The bakery is warm again.',
    music: { run: 'brun', boss: 'king' },
  },
];

export function stageById(id: string | undefined): StageDef {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

export const MAX_LEVEL = 5;
export const MAX_SLOTS = 4;

export type Quirk = 'none' | 'trail' | 'raisin' | 'tank' | 'aura' | 'dash' | 'aged' | 'spicy' | 'mixin' | 'ward' | 'twist';

/** stageclear / stagetime: clear, or survive `target` seconds in, the goal's `stage`. */
export type GoalKind = 'clear' | 'time' | 'kills' | 'noheal' | 'cookbook' | 'stageclear' | 'stagetime' | 'stagebagels' | 'rainbow';

export interface BagelDef {
  id: string;
  name: string;
  tex: string;
  weapon: WeaponId;
  quirk: string;
  quirkId: Quirk;
  goal: { kind: GoalKind; target: number; text: string; stage?: StageId } | null;
  hp: number;
  speed: number;
  choices: number;
  allStats: number; // flat bonus multiplier on damage/area/speed
  /** Secret bagel: shown as "???" (name, goal and picture) until it's unlocked. */
  secret?: boolean;
  /** One of the original six bagels (Plain to Onion), counted by the "clear a stage with each" challenge. */
  starter?: boolean;
}

export const BAGELS: BagelDef[] = [
  {
    id: 'plain',
    name: 'Plain Jane',
    tex: 'bagel_plain',
    weapon: 'sesame',
    quirk: '+10% to all stats. The easy starter.',
    quirkId: 'none',
    goal: null,
    hp: 100,
    speed: 140,
    choices: 3,
    allStats: 0.1,
    starter: true,
  },
  {
    id: 'everything',
    name: 'Everything Ed',
    tex: 'bagel_everything',
    weapon: 'storm',
    quirk: '4 upgrade choices instead of 3. Lower health.',
    quirkId: 'none',
    goal: { kind: 'clear', target: 1, text: 'Clear Stage 1' },
    hp: 75,
    speed: 145,
    choices: 4,
    allStats: 0,
    starter: true,
  },
  {
    id: 'poppy',
    name: 'Poppy',
    tex: 'bagel_poppy',
    weapon: 'lox',
    quirk: 'Leaves a trail of poppy seeds that hurt enemies. Starts with Lox Boomerang.',
    quirkId: 'trail',
    goal: { kind: 'time', target: 180, text: 'Survive 3:00 in one run' },
    hp: 100,
    speed: 150,
    choices: 3,
    allStats: 0,
    starter: true,
  },
  {
    id: 'cinnamon',
    name: 'Cinnamon Raisin',
    tex: 'bagel_cinnamon',
    weapon: 'pin',
    quirk: 'Heals 1 health for every 20 enemies defeated. Starts with Rolling Pin.',
    quirkId: 'raisin',
    goal: { kind: 'kills', target: 5000, text: 'Defeat 5,000 enemies in total' },
    hp: 100,
    speed: 140,
    choices: 3,
    allStats: 0,
    starter: true,
  },
  {
    id: 'pumpernickel',
    name: 'Pumpernickel',
    tex: 'bagel_pumpernickel',
    weapon: 'coffee',
    quirk: 'Tanky and slow. Enemies that touch you take damage and bounce off.',
    quirkId: 'tank',
    goal: { kind: 'noheal', target: 1, text: 'Beat the Toaster Tyrant without picking up a heal' },
    hp: 160,
    speed: 122,
    choices: 3,
    allStats: 0,
    starter: true,
  },
  {
    id: 'onion',
    name: 'Onion Olly',
    tex: 'bagel_onion',
    weapon: 'puddle',
    quirk: 'A tear-gas aura slows and hurts enemies near you. Starts with Cream Cheese Puddle.',
    quirkId: 'aura',
    goal: { kind: 'cookbook', target: 6, text: 'Discover 6 evolutions' },
    hp: 90,
    speed: 140,
    choices: 3,
    allStats: 0,
    starter: true,
  },
  // Phase 2: the Freezer bagels
  {
    id: 'blueberry',
    name: 'Blueberry',
    tex: 'bagel_blueberry',
    weapon: 'lox',
    quirk: 'Juicy Dash: flick to dash, safe from hits (5s cooldown). Starts with Lox Boomerang.',
    quirkId: 'dash',
    goal: { kind: 'stageclear', target: 1, stage: 'stage2', text: 'Clear the Freezer' },
    hp: 90,
    speed: 145,
    choices: 3,
    allStats: 0,
  },
  {
    id: 'asiago',
    name: 'Asiago',
    tex: 'bagel_asiago',
    weapon: 'puddle',
    quirk: 'Aged: starts 10% weaker, then +1% damage every 5s, up to +45%. Starts with Cream Cheese Puddle.',
    quirkId: 'aged',
    goal: { kind: 'stagebagels', target: 3, stage: 'stage2', text: 'Clear the Freezer with 3 different bagels' },
    hp: 100,
    speed: 138,
    choices: 3,
    allStats: 0,
  },
  // Phase 2: the Toaster Oven bagel
  {
    id: 'jalapeno',
    name: 'Jalapeño Cheddar',
    tex: 'bagel_jalapeno',
    weapon: 'coffee',
    quirk: 'Spicy: 15% of hits set enemies on fire, and the fire spreads when they fall. Starts with Hot Coffee Splash.',
    quirkId: 'spicy',
    goal: { kind: 'stageclear', target: 1, stage: 'stage3', text: 'Clear the Toaster Oven' },
    hp: 95,
    speed: 140,
    choices: 3,
    allStats: 0,
  },
  // Phase 3: the Pantry bagel
  {
    id: 'garlic',
    name: 'Garlic',
    tex: 'bagel_garlic',
    weapon: 'pin',
    quirk: 'Warding: +35% damage to elites and bosses, and elites drop health. Starts with Rolling Pin.',
    quirkId: 'ward',
    goal: { kind: 'stageclear', target: 1, stage: 'stage4', text: 'Clear the Pantry' },
    hp: 100,
    speed: 140,
    choices: 3,
    allStats: 0,
  },
  // Phase 3: the Bread Bin bagel
  {
    id: 'pretzel',
    name: 'Pretzel',
    tex: 'bagel_pretzel',
    weapon: 'storm',
    quirk: 'Twisted: every 4th level-up, pick two cards. Starts with Seed Storm.',
    quirkId: 'twist',
    goal: { kind: 'stageclear', target: 1, stage: 'stage5', text: 'Clear the Bread Bin' },
    hp: 100,
    speed: 140,
    choices: 3,
    allStats: 0,
  },
  // M11: the secret bagel
  {
    id: 'rainbow',
    name: 'Rainbow',
    tex: 'bagel_rainbow',
    weapon: 'sesame', // replaced by a random open weapon at the start of each run
    quirk: 'Mix-in: starts with a random weapon and sees 4 cards on every level-up.',
    quirkId: 'mixin',
    goal: { kind: 'rainbow', target: 5, text: 'Clear all 5 stages, each with a different bagel' },
    hp: 100,
    speed: 140,
    choices: 4,
    allStats: 0,
    secret: true,
  },
];

export interface UpgradeDef {
  id: string;
  icon: string;
  name: string;
  blurb: string;
  costs: number[];
  /** Bakery tab: 0 = Basics, 1 = Extras. */
  tab?: 0 | 1;
}

export const BAKERY: UpgradeDef[] = [
  { id: 'hp', icon: 'ic_bk_crust', name: 'Thicker Crust', blurb: '+10 health a rank', costs: [20, 60, 140, 300, 600] },
  { id: 'dmg', icon: 'ic_bk_oven', name: 'Hotter Oven', blurb: '+6% damage a rank', costs: [25, 75, 170, 355, 690] },
  { id: 'speed', icon: 'ic_bk_rise', name: 'Quick Rise', blurb: '+4% speed a rank', costs: [15, 45, 110, 245, 485] },
  { id: 'magnet', icon: 'ic_bk_sticky', name: 'Sticky Seeds', blurb: '+15% reach a rank', costs: [15, 45, 110, 245, 485] },
  { id: 'proof', icon: 'ic_bk_proof', name: 'Proofing', blurb: '+3% seed XP a rank', costs: [20, 60, 140, 300, 600] },
  // Extras (Phase 2)
  { id: 'luck', icon: 'ic_bk_luck', name: 'Lucky Seed', blurb: '+5% luck a rank', costs: [25, 75, 170, 355, 690], tab: 1 },
  { id: 'reroll', icon: 'ic_bk_reroll', name: 'Reroll Rack', blurb: '+1 reroll per run', costs: [30, 80, 170, 340, 625], tab: 1 },
  { id: 'revive', icon: 'ic_bk_revive', name: 'Second Bake', blurb: 'Revive once per run', costs: [60, 160, 310, 560, 970], tab: 1 },
  { id: 'armor', icon: 'ic_bk_armor', name: 'Hard Crust', blurb: '-1 damage each hit', costs: [25, 75, 170, 355, 690], tab: 1 },
  { id: 'bin', icon: 'ic_bk_bin', name: 'Day-Old Bin', blurb: '+1 card to bin a run', costs: [30, 80, 170, 340, 625], tab: 1 },
];

export type EnemyKind =
  | 'crumb' | 'mold' | 'moldling' | 'knife' | 'ant' | 'elite' | 'croissant' | 'toaster'
  // The Freezer
  | 'fcrumb' | 'icecube' | 'peapod' | 'popsicle' | 'pophalf' | 'fmold' | 'fmoldling' | 'sprinkle'
  | 'scoop' | 'fcroissant' | 'tyrantjr' | 'waffle' | 'wafflesq' | 'fburn'
  // The Toaster Oven
  | 'ember' | 'btoast' | 'hotsauce' | 'popcorn' | 'popbit' | 'tot' | 'wafflebit' | 'mscoop'
  | 'muffin' | 'fburnt' | 'flapjack' | 'broiler'
  // The Pantry
  | 'dustbunny' | 'peacan' | 'pepper' | 'sugarcube' | 'crystal' | 'pmuffin' | 'spore'
  | 'loaf' | 'broilerjr' | 'tangle' | 'mdough' | 'doughball'
  // The Bread Bin
  | 'stalecrumb' | 'crumbmarch' | 'knight' | 'bspore' | 'tanglejr' | 'mdoughjr' | 'king';

export interface EnemyDef {
  tex: string;
  hp: number;
  speed: number;
  dmg: number;
  radius: number;
  xp: number;
  mass: number; // knockback resistance
  /** How it moves: chase (default), 'line' (flies straight across, like ants), 'charge' (stops, shakes, dashes), 'shoot' (keeps its distance and fires). */
  ai?: 'line' | 'charge' | 'shoot';
  /** Dash speed for chargers. */
  dash?: number;
  /** Splits into these when beaten. */
  split?: { kind: EnemyKind; n: number };
  /** Colour of the crumbs it bursts into. */
  burst?: number;
  /** Elites, mini-bosses and bosses: flat health (no growth over the run), never recycled or capped. */
  flat?: boolean;
  /** Shooters: what they fire (default: one Pea Pod pea). */
  shot?: { tex: string; n: number; spread: number; speed: number; dmg: number; r: number; every: number; life?: number };
  /** Chargers: bounce off shelves instead of stopping against them. */
  bounce?: boolean;
  /** Leaves a small, short-lived ember spark where it dies. */
  ember?: boolean;
  /** Drips small melt puddles as it walks. */
  drip?: boolean;
  /** Carries a shield that halves damage until it has soaked up this much (grows with the stage like health), then breaks off. */
  shield?: number;
  /** Pops into a ring of this many short-lived shots when beaten (never one straight at you). */
  pop?: number;
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  crumb: { tex: 'en_crumb', hp: 8, speed: 62, dmg: 5, radius: 9, xp: 1, mass: 1 },
  mold: { tex: 'en_mold', hp: 22, speed: 40, dmg: 8, radius: 12, xp: 2, mass: 1.6, split: { kind: 'moldling', n: 2 }, burst: 0x76a83e },
  moldling: { tex: 'en_moldling', hp: 8, speed: 55, dmg: 5, radius: 8, xp: 1, mass: 1, burst: 0x76a83e },
  knife: { tex: 'en_knife', hp: 26, speed: 50, dmg: 12, radius: 10, xp: 3, mass: 1.3, ai: 'charge', dash: 430, burst: 0xdfe5ea },
  ant: { tex: 'en_ant', hp: 12, speed: 95, dmg: 6, radius: 7, xp: 1, mass: 0.8, ai: 'line' },
  elite: { tex: 'en_elite', hp: 260, speed: 46, dmg: 14, radius: 24, xp: 15, mass: 5, burst: 0x76a83e, flat: true },
  croissant: { tex: 'en_croissant', hp: 1300, speed: 72, dmg: 15, radius: 30, xp: 30, mass: 12, flat: true },
  toaster: { tex: 'en_toaster', hp: 5000, speed: 38, dmg: 25, radius: 36, xp: 0, mass: 40, flat: true },
  // The Freezer
  fcrumb: { tex: 'en_fcrumb', hp: 8, speed: 71, dmg: 5, radius: 9, xp: 1, mass: 1, burst: 0xcfe9f7 },
  icecube: { tex: 'en_icecube', hp: 30, speed: 44, dmg: 13, radius: 12, xp: 3, mass: 2, ai: 'charge', dash: 380, burst: 0xbfe6fb },
  peapod: { tex: 'en_peapod', hp: 20, speed: 50, dmg: 6, radius: 11, xp: 3, mass: 1.2, ai: 'shoot', burst: 0x7fc24a },
  popsicle: { tex: 'en_popsicle', hp: 24, speed: 46, dmg: 8, radius: 11.5, xp: 2, mass: 1.4, split: { kind: 'pophalf', n: 2 }, burst: 0xf0705a },
  pophalf: { tex: 'en_pophalf', hp: 9, speed: 60, dmg: 5, radius: 8, xp: 1, mass: 1, burst: 0xf0705a },
  fmold: { tex: 'en_fmold', hp: 70, speed: 38, dmg: 10, radius: 16, xp: 5, mass: 3, split: { kind: 'fmoldling', n: 2 }, burst: 0x9cc7b8 },
  fmoldling: { tex: 'en_fmoldling', hp: 10, speed: 52, dmg: 5, radius: 9, xp: 1, mass: 1, burst: 0x9cc7b8 },
  sprinkle: { tex: 'en_sprinkle', hp: 10, speed: 105, dmg: 6, radius: 7, xp: 1, mass: 0.8, ai: 'line', burst: 0xffffff },
  scoop: { tex: 'en_scoop', hp: 300, speed: 40, dmg: 14, radius: 24, xp: 15, mass: 5, burst: 0xf59ab4, flat: true },
  fcroissant: { tex: 'en_fcroissant', hp: 650, speed: 66, dmg: 14, radius: 23, xp: 20, mass: 8, burst: 0xcfe9f7, flat: true },
  tyrantjr: { tex: 'en_tyrantjr', hp: 900, speed: 44, dmg: 18, radius: 23, xp: 20, mass: 10, burst: 0xb8c3cc, flat: true },
  waffle: { tex: 'en_waffle', hp: 1500, speed: 62, dmg: 16, radius: 30, xp: 30, mass: 12, split: { kind: 'wafflesq', n: 4 }, burst: 0xdda04a, flat: true },
  wafflesq: { tex: 'en_wafflesq', hp: 30, speed: 72, dmg: 7, radius: 11, xp: 2, mass: 1.2, burst: 0xdda04a },
  fburn: { tex: 'en_fburn', hp: 6000, speed: 34, dmg: 25, radius: 44, xp: 0, mass: 40, burst: 0xd9472e, flat: true },
  // The Toaster Oven
  ember: { tex: 'en_ember', hp: 9, speed: 72, dmg: 5, radius: 9, xp: 1, mass: 1, burst: 0xff8a3a, ember: true },
  btoast: { tex: 'en_btoast', hp: 36, speed: 44, dmg: 14, radius: 13, xp: 3, mass: 2.2, ai: 'charge', dash: 360, burst: 0x5a2f14 },
  hotsauce: { tex: 'en_hotsauce', hp: 22, speed: 50, dmg: 6, radius: 11, xp: 3, mass: 1.2, ai: 'shoot', burst: 0xe0331f, shot: { tex: 'sauce', n: 3, spread: 0.26, speed: 125, dmg: 7, r: 7, every: 2.9 } },
  popcorn: { tex: 'en_popcorn', hp: 22, speed: 48, dmg: 8, radius: 11, xp: 2, mass: 1.3, split: { kind: 'popbit', n: 3 }, burst: 0xffe9a8 },
  popbit: { tex: 'en_popbit', hp: 7, speed: 84, dmg: 4, radius: 7.5, xp: 1, mass: 0.8, burst: 0xfff6d8 },
  tot: { tex: 'en_tot', hp: 30, speed: 58, dmg: 8, radius: 11, xp: 2, mass: 1.6, burst: 0xb8c3cc },
  wafflebit: { tex: 'en_wafflesq', hp: 14, speed: 100, dmg: 6, radius: 10, xp: 1, mass: 0.9, ai: 'line', burst: 0xdda04a },
  mscoop: { tex: 'en_mscoop', hp: 44, speed: 38, dmg: 9, radius: 13, xp: 3, mass: 2, burst: 0xf59ab4, drip: true },
  muffin: { tex: 'en_muffin', hp: 340, speed: 44, dmg: 15, radius: 24, xp: 15, mass: 5, burst: 0xff8a3a, flat: true },
  fburnt: { tex: 'en_fburnt', hp: 950, speed: 40, dmg: 17, radius: 26, xp: 20, mass: 10, burst: 0xd9472e, flat: true },
  flapjack: { tex: 'en_flap5', hp: 1700, speed: 50, dmg: 16, radius: 30, xp: 30, mass: 12, burst: 0xe0a24a, flat: true },
  broiler: { tex: 'en_broiler', hp: 7000, speed: 32, dmg: 26, radius: 46, xp: 0, mass: 40, burst: 0xff6a2a, flat: true },
  // The Pantry
  dustbunny: { tex: 'en_dustbunny', hp: 8, speed: 80, dmg: 5, radius: 9, xp: 1, mass: 0.8, burst: 0xb9b2aa },
  peacan: { tex: 'en_peacan', hp: 42, speed: 46, dmg: 11, radius: 13, xp: 3, mass: 2.4, ai: 'charge', dash: 370, bounce: true, burst: 0x9fb2bd },
  pepper: { tex: 'en_pepper', hp: 24, speed: 50, dmg: 6, radius: 11, xp: 3, mass: 1.2, ai: 'shoot', burst: 0x3a3632, shot: { tex: 'peppershot', n: 5, spread: 0.15, speed: 165, dmg: 6, r: 5, every: 3, life: 1.1 } },
  sugarcube: { tex: 'en_sugarcube', hp: 26, speed: 47, dmg: 8, radius: 11.5, xp: 2, mass: 1.4, split: { kind: 'crystal', n: 3 }, burst: 0xffffff },
  crystal: { tex: 'en_crystal', hp: 8, speed: 84, dmg: 4, radius: 7.5, xp: 1, mass: 0.8, burst: 0xeaf6ff },
  pmuffin: { tex: 'en_pmuffin', hp: 60, speed: 42, dmg: 10, radius: 14, xp: 4, mass: 2.6, burst: 0xff8a3a },
  spore: { tex: 'en_spore', hp: 10, speed: 66, dmg: 5, radius: 8, xp: 1, mass: 0.7, burst: 0x9fc85a },
  loaf: { tex: 'en_loaf', hp: 420, speed: 40, dmg: 15, radius: 25, xp: 15, mass: 6, burst: 0x8fb04e, flat: true },
  broilerjr: { tex: 'en_broilerjr', hp: 1100, speed: 38, dmg: 18, radius: 26, xp: 20, mass: 10, burst: 0xff6a2a, flat: true },
  tangle: { tex: 'en_tangle', hp: 1700, speed: 52, dmg: 16, radius: 30, xp: 30, mass: 12, burst: 0xf0d27a, flat: true },
  mdough: { tex: 'en_mdough', hp: 8200, speed: 30, dmg: 27, radius: 46, xp: 0, mass: 40, burst: 0xf3e3c0, flat: true },
  doughball: { tex: 'en_doughball', hp: 26, speed: 62, dmg: 8, radius: 10, xp: 2, mass: 1.4, burst: 0xf3e3c0 },
  // The Bread Bin
  stalecrumb: { tex: 'en_stalecrumb', hp: 9, speed: 76, dmg: 5, radius: 9, xp: 1, mass: 0.9, burst: 0xa7a199 },
  crumbmarch: { tex: 'en_stalecrumb', hp: 12, speed: 100, dmg: 6, radius: 9, xp: 1, mass: 0.9, ai: 'line', burst: 0xa7a199 },
  knight: { tex: 'en_knight_s', hp: 52, speed: 40, dmg: 11, radius: 13, xp: 4, mass: 3, burst: 0xd9a85c, shield: 34 },
  bspore: { tex: 'en_bspore', hp: 12, speed: 60, dmg: 5, radius: 9, xp: 2, mass: 0.8, burst: 0x9fc85a, pop: 5 },
  tanglejr: { tex: 'en_tanglejr', hp: 1100, speed: 46, dmg: 16, radius: 26, xp: 20, mass: 10, burst: 0xf0d27a, flat: true },
  mdoughjr: { tex: 'en_mdoughjr', hp: 2300, speed: 32, dmg: 18, radius: 34, xp: 30, mass: 14, burst: 0xf3e3c0, flat: true },
  king: { tex: 'en_king', hp: 9500, speed: 30, dmg: 28, radius: 46, xp: 0, mass: 40, burst: 0xa7a199, flat: true },
};

// Run pacing (seconds)
export const RUN = {
  eliteAt: 45,
  eliteEvery: 60,
  miniBossAt: 150,
  bossAt: 270,
  waveEvery: 30,
  antsFrom: 120,
  antsEvery: 20,
  maxEnemies: 260,
  earlyMaxEnemies: 180, // cap before 3:00
};

/** XP needed to go from level `lvl` to `lvl + 1`. */
export function xpNeeded(lvl: number): number {
  return Math.round(4 + lvl * 2 + Math.pow(lvl, 1.55));
}

/** The Cookbook's Enemies tab: one page per stage, in the order you meet them (regulars, then elites, mini-boss, boss). */
export interface BookEnemy {
  kind: EnemyKind;
  name: string;
  /** One line on what it does. */
  blurb: string;
  /** Bosses and mini-bosses get a gold frame, and a crown once beaten. */
  role?: 'elite' | 'mini' | 'boss';
}

export const ENEMY_BOOK: Record<StageId, BookEnemy[]> = {
  stage1: [
    { kind: 'crumb', name: 'Stale Crumb', blurb: 'The smallest of the Stale. They come in crowds.' },
    { kind: 'mold', name: 'Mold Blob', blurb: 'Slow and squishy. Splits into two Moldlings.' },
    { kind: 'moldling', name: 'Moldling', blurb: 'A little piece of Mold Blob, a bit quicker.' },
    { kind: 'knife', name: 'Rogue Knife', blurb: 'Lines up, then dashes straight at you.' },
    { kind: 'ant', name: 'Sugar Ant', blurb: 'Marches across in long, fast lines.' },
    { kind: 'elite', name: 'Giant Mold', blurb: 'A huge mold that can drop a gold toaster.', role: 'elite' },
    { kind: 'croissant', name: 'Crusty Croissant', blurb: 'Fires rings of flakes. Always drops a Sticky Bun.', role: 'mini' },
    { kind: 'toaster', name: 'The Toaster Tyrant', blurb: 'Throws burnt toast. Beat him to clear the Bakery.', role: 'boss' },
  ],
  stage2: [
    { kind: 'fcrumb', name: 'Frost Crumb', blurb: 'A frozen crumb, a little faster than the stale ones.' },
    { kind: 'popsicle', name: 'Popsicle', blurb: 'Snaps into two halves when it breaks.' },
    { kind: 'pophalf', name: 'Popsicle Half', blurb: 'Half a popsicle, still chasing you.' },
    { kind: 'icecube', name: 'Ice Cube', blurb: 'Shakes, then charges in a straight line.' },
    { kind: 'peapod', name: 'Pea Pod', blurb: 'Keeps its distance and lobs frozen peas.' },
    { kind: 'fmold', name: 'Freezer Mold', blurb: 'Tough, frosty mold. Splits when it breaks.' },
    { kind: 'fmoldling', name: 'Freezer Moldling', blurb: 'A chip off the Freezer Mold.' },
    { kind: 'sprinkle', name: 'Snowflake Sprinkles', blurb: 'Zip across in long lines.' },
    { kind: 'scoop', name: 'Ice Cream Scoop', blurb: 'Leaves pink melt puddles that slow you.', role: 'elite' },
    { kind: 'fcroissant', name: 'Frosted Croissant', blurb: 'A chilly cousin of the Crusty Croissant.', role: 'elite' },
    { kind: 'tyrantjr', name: 'Tyrant Jr.', blurb: 'A surprise at 4:00. Throws a fan of toast.', role: 'elite' },
    { kind: 'waffle', name: 'Frozen Waffle', blurb: 'Charges three times, then rests. Splits into squares.', role: 'mini' },
    { kind: 'wafflesq', name: 'Waffle Square', blurb: 'A broken bit of the Frozen Waffle.' },
    { kind: 'fburn', name: 'The Freezer Burn', blurb: 'Icicle volleys and frost circles. Time to feel the burn!', role: 'boss' },
  ],
  stage3: [
    { kind: 'ember', name: 'Ember Crumb', blurb: 'Leaves a little flame where it falls.' },
    { kind: 'popcorn', name: 'Popcorn Kernel', blurb: 'Pops into three bits when it breaks.' },
    { kind: 'popbit', name: 'Popcorn Bit', blurb: 'Small and quick.' },
    { kind: 'btoast', name: 'Burnt Toast', blurb: 'Flips, then charges at you.' },
    { kind: 'hotsauce', name: 'Hot Sauce', blurb: 'Squirts a spread of three hot drops.' },
    { kind: 'tot', name: 'Toaster Tot', blurb: 'A tiny toaster, demoted from the Bakery.' },
    { kind: 'mscoop', name: 'Melting Scoop', blurb: 'Drips small melt puddles as it goes.' },
    { kind: 'wafflebit', name: 'Waffle Bit', blurb: 'Races across the oven in lines.' },
    { kind: 'muffin', name: 'Molten Muffin', blurb: 'Leaves a fire trail and bursts into embers.', role: 'elite' },
    { kind: 'fburnt', name: 'Freezer Burn, Again', blurb: 'Back for revenge at 4:00, a bit smaller.', role: 'elite' },
    { kind: 'flapjack', name: 'Flapjack Stack', blurb: 'Throws pancakes. Gets faster as it loses them.', role: 'mini' },
    { kind: 'broiler', name: 'The Broiler', blurb: 'Sweeping flame lines and fireballs. Things are heating up!', role: 'boss' },
  ],
  stage4: [
    { kind: 'dustbunny', name: 'Dust Bunny', blurb: 'Fast, fluffy, and never alone.' },
    { kind: 'sugarcube', name: 'Sugar Cube', blurb: 'Shatters into three sharp crystals.' },
    { kind: 'crystal', name: 'Sugar Crystal', blurb: 'A quick little shard of Sugar Cube.' },
    { kind: 'peacan', name: 'Rolling Pea Can', blurb: 'Charges, and bounces off the shelves.' },
    { kind: 'pepper', name: 'Pepper Shaker', blurb: 'Shakes out a short cone of pepper.' },
    { kind: 'pmuffin', name: 'Molten Muffin', blurb: 'Demoted from the oven. Still leaves a little fire.' },
    { kind: 'spore', name: 'Mold Spore', blurb: 'Drifts out of a Moldy Loaf, or in on its own.' },
    { kind: 'wafflebit', name: 'Waffle Bit', blurb: 'Hops over the shelves in long lines.' },
    { kind: 'loaf', name: 'Moldy Loaf', blurb: 'Slow and tough. Breathes out puffs of spores.', role: 'elite' },
    { kind: 'broilerjr', name: 'Broiler Jr.', blurb: 'A surprise at 4:00. One flame line at a time.', role: 'elite' },
    { kind: 'tangle', name: 'Spaghetti Tangle', blurb: 'Lashes noodle lines and knots a doorway shut.', role: 'mini' },
    { kind: 'mdough', name: 'Mother Dough', blurb: 'Popping bubbles, then dough walls. She has been rising for a hundred years.', role: 'boss' },
    { kind: 'doughball', name: 'Dough Ball', blurb: 'A little piece of Mother Dough, sent to fetch you.' },
  ],
  stage5: [
    { kind: 'stalecrumb', name: 'Stone Crumb', blurb: 'Stale all the way through. Grey, hard and quick.' },
    { kind: 'bspore', name: 'Puff Spore', blurb: 'Pops into a ring of spores. The gap always faces you.' },
    { kind: 'knight', name: 'Crouton Knight', blurb: 'Its crust shield halves every hit until it cracks off.' },
    { kind: 'tot', name: 'Toaster Tot', blurb: 'Back from the oven for the last stand.' },
    { kind: 'fcrumb', name: 'Frost Crumb', blurb: 'Back from the Freezer for the last stand.' },
    { kind: 'ember', name: 'Ember Crumb', blurb: 'Back from the oven. Still leaves a little flame.' },
    { kind: 'dustbunny', name: 'Dust Bunny', blurb: 'Back from the Pantry, and still never alone.' },
    { kind: 'tyrantjr', name: 'The Toaster Tyrant', blurb: 'First of the old bosses to return. A fan of toast.', role: 'elite' },
    { kind: 'fburnt', name: 'The Freezer Burn', blurb: 'Second to return. One warned icicle fan at a time.', role: 'elite' },
    { kind: 'broilerjr', name: 'The Broiler', blurb: 'Third to return. One flame line at a time.', role: 'elite' },
    { kind: 'tanglejr', name: 'The Spaghetti Tangle', blurb: 'Last to return. Noodle lines, but no knots.', role: 'elite' },
    { kind: 'mdoughjr', name: 'Mother Dough', blurb: 'Smaller, with her bubbles and dough blobs. No walls.', role: 'mini' },
    { kind: 'king', name: 'The Stale King', blurb: 'Crumbs and knights, then shards, then the dark. Everything goes stale in the end.', role: 'boss' },
  ],
};
