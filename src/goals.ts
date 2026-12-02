import { BAGELS, BAKERY, STAGES } from './data';
import { COMBOS } from './weapons';
import { fmtTime } from './config';
import type { SaveData } from './save';
import type { GoalStatus } from './progress';

/** A challenge on the Goals page: a one-time Dough reward for something fun. */
export interface ChallengeDef {
  id: string;
  name: string;
  /** Dough paid once, the first time it's done. */
  reward: number;
  icon: string;
  status(save: SaveData): GoalStatus;
}

/** The first three stages: the challenges written before the Pantry keep meaning what they said. */
const BUILT = STAGES.slice(0, 3);
/** The original six bagels (Plain to Onion), marked `starter` in BAGELS. */
const STARTERS = BAGELS.filter((b) => b.starter).map((b) => b.id);
/** Every bagel but the secret one, and every stage that can be played (the M18 challenges cover the whole game). */
const REGULARS = BAGELS.filter((b) => !b.secret).map((b) => b.id);
const ALL_STAGES = STAGES.filter((st) => st.built);
const BAKERY_RANKS = BAKERY.reduce((a, u) => a + u.costs.length, 0);

function count(n: number, target: number, best = false): GoalStatus {
  const v = Math.min(n, target);
  return { done: n >= target, frac: Math.min(1, n / target), progress: `${best ? 'best ' : ''}${v.toLocaleString()} of ${target.toLocaleString()}` };
}

function flag(done: boolean): GoalStatus {
  return { done, frac: done ? 1 : 0, progress: done ? 'done' : 'not yet' };
}

/** A clear is recorded in the bests: any key starting with this mode prefix (e.g. 'stage2q') that was cleared. */
function clearedBest(save: SaveData, test: (stage: string, bagel: string) => boolean): boolean {
  return Object.entries(save.best ?? {}).some(([k, b]) => {
    const [stage, bagel] = k.split(':');
    return b.cleared && test(stage, bagel);
  });
}

function crispyCleared(save: SaveData): number {
  return BUILT.filter((st) => (save.crispyClears?.[st.id] ?? 0) > 0).length;
}

/** Longest Endless run: the record, or older Endless bests ('stage1e:', 'stage1ex:'). */
function endlessBest(save: SaveData): number {
  let t = save.records?.endless ?? 0;
  for (const [k, b] of Object.entries(save.best ?? {})) if (/^stage\d+ex?:/.test(k)) t = Math.max(t, b.time);
  return t;
}

export const CHALLENGES: ChallengeDef[] = [
  { id: 'nohit', name: 'Beat a stage boss without getting hit in the fight', reward: 60, icon: 'ic_crown', status: (s) => flag(!!s.noHitBoss) },
  { id: 'kills', name: 'Defeat 1,000 enemies in one run', reward: 30, icon: 'en_crumb', status: (s) => count(s.records?.kills ?? 0, 1000, true) },
  { id: 'level', name: 'Reach level 25 in one run', reward: 30, icon: 'ic_bolt', status: (s) => count(s.records?.level ?? 1, 25, true) },
  { id: 'evos', name: 'Evolve 4 weapons in one run', reward: 40, icon: 'ic_star', status: (s) => count(s.records?.evos ?? 0, 4, true) },
  { id: 'noheal', name: 'Clear a stage without picking up any healing', reward: 50, icon: 'heal', status: (s) => flag(!!s.noHealClear) },
  {
    id: 'all3',
    name: `Clear all ${BUILT.length} stages`,
    reward: 75,
    icon: 'ic_crown',
    status: (s) => count(BUILT.filter((st) => (s.stageClears?.[st.id] ?? 0) > 0).length, BUILT.length),
  },
  { id: 'crispy1', name: 'Clear a stage on Extra Crispy', reward: 60, icon: 'ic_flame', status: (s) => flag(crispyCleared(s) > 0) },
  { id: 'crispy3', name: `Clear all ${BUILT.length} stages on Extra Crispy`, reward: 150, icon: 'ic_flame', status: (s) => count(crispyCleared(s), BUILT.length) },
  {
    id: 'endless10',
    name: 'Survive 10:00 in Endless',
    reward: 60,
    icon: 'ic_clock',
    status: (s) => {
      const t = endlessBest(s);
      return { done: t >= 600, frac: Math.min(1, t / 600), progress: `best ${fmtTime(Math.min(t, 600))} of 10:00` };
    },
  },
  { id: 'endless3', name: 'Beat the boss 3 times in one Endless run', reward: 100, icon: 'ic_crown', status: (s) => count(s.records?.endlessBosses ?? 0, 3, true) },
  {
    id: 'quickall',
    name: `Clear a Quick Run on the first ${BUILT.length} stages`,
    reward: 40,
    icon: 'ic_bolt',
    status: (s) => count(BUILT.filter((st) => clearedBest(s, (k) => k === `${st.id}q` || k === `${st.id}qx`)).length, BUILT.length),
  },
  {
    id: 'bagels6',
    name: 'Clear a stage with each of the first 6 bagels',
    reward: 100,
    icon: 'bagel_plain',
    status: (s) => count(STARTERS.filter((id) => clearedBest(s, (_, b) => b === id)).length, STARTERS.length),
  },
  // The Pantry (M15)
  { id: 'pantry', name: 'Clear the Pantry', reward: 60, icon: 'ic_crown', status: (s) => flag((s.stageClears?.stage4 ?? 0) > 0) },
  { id: 'pantryx', name: 'Clear the Pantry on Extra Crispy', reward: 100, icon: 'ic_flame', status: (s) => flag((s.crispyClears?.stage4 ?? 0) > 0) },
  // The Bread Bin (M16)
  { id: 'breadbin', name: 'Clear the Bread Bin', reward: 80, icon: 'ic_crown', status: (s) => flag((s.stageClears?.stage5 ?? 0) > 0) },
  { id: 'breadbinx', name: 'Clear the Bread Bin on Extra Crispy', reward: 120, icon: 'ic_flame', status: (s) => flag((s.crispyClears?.stage5 ?? 0) > 0) },
  { id: 'creep', name: 'Burn away 25 patches of Stale creep in one run', reward: 50, icon: 'ic_bolt', status: (s) => count(s.records?.creep ?? 0, 25, true) },
  { id: 'pizzaparty', name: 'Evolve the Pizza Cutter into Pizza Party', reward: 40, icon: 'ic_cutter', status: (s) => flag(s.cookbook.includes('cutter')) },
  { id: 'standmixer', name: 'Evolve the Whisk Whirl into the Stand Mixer', reward: 40, icon: 'ic_whisk', status: (s) => flag(s.cookbook.includes('whisk')) },
  { id: 'banish', name: 'Bin 5 cards in one run', reward: 40, icon: 'ic_bk_bin', status: (s) => count(s.records?.banish ?? 0, 5, true) },
  { id: 'strike', name: 'Strike! Flatten 12 enemies with one rolling can', reward: 50, icon: 'ic_bolt', status: (s) => count(s.records?.strike ?? 0, 12, true) },
  // Replay (M18)
  { id: 'daily1', name: 'Clear a Daily Run', reward: 50, icon: 'ic_cal', status: (s) => flag((s.daily?.wins ?? 0) > 0) },
  { id: 'daily7', name: 'Play the Daily Run 7 days in a row', reward: 100, icon: 'ic_cal', status: (s) => count(s.daily?.best ?? 0, 7, true) },
  { id: 'oneweapon', name: 'Clear a stage with only one weapon', reward: 80, icon: 'ic_star', status: (s) => flag(!!s.records?.oneWeapon) },
  { id: 'nochest', name: 'Clear a stage without opening a chest', reward: 80, icon: 'chest', status: (s) => flag(!!s.records?.noChest) },
  { id: 'level35', name: 'Reach level 35 in one run', reward: 80, icon: 'ic_bolt', status: (s) => count(s.records?.level ?? 1, 35, true) },
  {
    id: 'secrets3',
    name: 'Find the secret bagel and 2 secret recipes',
    reward: 100,
    icon: 'ic_secret',
    status: (s) => count(BAGELS.filter((b) => b.secret && s.unlocked.includes(b.id)).length + Math.min(2, COMBOS.filter((cd) => (s.secrets ?? []).includes(cd.id)).length), 3),
  },
  {
    id: 'quick5',
    name: `Clear a Quick Run on all ${ALL_STAGES.length} stages`,
    reward: 80,
    icon: 'ic_bolt',
    status: (s) => count(ALL_STAGES.filter((st) => clearedBest(s, (k) => k === `${st.id}q` || k === `${st.id}qx`)).length, ALL_STAGES.length),
  },
  {
    id: 'bagels11',
    name: `Clear a stage with each of the ${REGULARS.length} regular bagels`,
    reward: 150,
    icon: 'bagel_plain',
    status: (s) => count(REGULARS.filter((id) => clearedBest(s, (_, b) => b === id)).length, REGULARS.length),
  },
  {
    id: 'bakeryfull',
    name: 'Fill every Bakery upgrade',
    reward: 150,
    icon: 'ic_bk_oven',
    status: (s) => count(BAKERY.reduce((a, u) => a + Math.min(u.costs.length, s.upgrades[u.id] ?? 0), 0), BAKERY_RANKS),
  },
  // From Scratch (1.0): a clear with an empty Bakery, one per stage. For masters.
  ...ALL_STAGES.map((st, i): ChallengeDef => ({
    id: `scratch${st.num}`,
    name: `Clear ${st.name} From Scratch`,
    reward: [80, 120, 160, 200, 300][i] ?? 300,
    icon: 'ic_scratch',
    status: (s) => flag((s.scratchClears?.[st.id] ?? 0) > 0),
  })),
];
/** The 30 challenges of 0.19: the Golden Bagel is still earned by these, so nobody who has it loses it to the new ones. */
export const GOLDEN = CHALLENGES.slice(0, 30);

/** Pays every challenge that is done but not paid yet. Returns the ones it paid. */
export function claimGoals(save: SaveData): ChallengeDef[] {
  const paid = new Set(save.goalsPaid ?? []);
  const out = CHALLENGES.filter((c) => !paid.has(c.id) && c.status(save).done);
  for (const c of out) {
    save.dough += c.reward;
    paid.add(c.id);
  }
  if (out.length) save.goalsPaid = [...paid];
  return out;
}

/** Challenges paid but not yet seen on the Goals page (they give the Goals button a red dot). */
export function unseenGoals(save: SaveData): string[] {
  const seen = new Set(save.goalsSeen ?? []);
  return (save.goalsPaid ?? []).filter((id) => !seen.has(id));
}
