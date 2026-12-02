import Phaser from 'phaser';
import type { Enemy, Player, Stats } from './entities';
import { ENEMIES, WEAPONS, type WeaponDef, type WeaponId } from './data';
import type { Sfx } from './sfx';

/** What weapons need from the game scene. */
export interface World {
  player: Player;
  stats: Stats;
  now: number;
  nearest(x: number, y: number, maxR: number): Enemy | null;
  query(x: number, y: number, r: number, cb: (e: Enemy) => void): void;
  /** Like `query`, for picking targets: it looks without touching anything (no creep burned). */
  scan(x: number, y: number, r: number, cb: (e: Enemy) => void): void;
  hit(e: Enemy, dmg: number, kx: number, ky: number, key: string, cd: number, fx?: FxId): boolean;
  /** A small fading dot behind a projectile (level 5 and evolved looks). */
  trailDot(x: number, y: number, color: number): void;
  img(tex: string, x: number, y: number, depth: number): Phaser.GameObjects.Image;
  tweens: Phaser.Tweens.TweenManager;
  shake(ms: number, intensity: number): void;
  playSfx(name: Sfx): void;
  /** Bounces a moving thing off the screen's edges, shelves, short-lived walls and oven knobs. True if it bounced. */
  bounce(o: { x: number; y: number; vx: number; vy: number }, r: number): boolean;
}

/** Hit sound and spark id: a weapon, or one of the secret combos. */
export type FxId = WeaponId | ComboId;

/** The secret combos: 'combo' is Lox and Schmear, the first one. */
export type ComboId = 'combo' | 'toastjam' | 'evroll' | 'twister' | 'slicedice' | 'seedwaffle';

/**
 * A secret combo evolution: two evolved weapons merge into one on the next chest of either kind. The merged weapon lives on
 * `keep` (its `combo` flag is set) and `drop` leaves the build, freeing a slot. `id` is the name it goes by in
 * `save.secrets` and as a hit sound and spark.
 */
export interface ComboDef {
  id: ComboId;
  name: string;
  icon: string;
  blurb: string;
  keep: WeaponId;
  drop: WeaponId;
}
export const COMBOS: ComboDef[] = [
  { id: 'combo', name: 'Lox and Schmear', icon: 'ic_loxschmear', blurb: 'A spinning storm of lox and cream cheese that pulls enemies in.', keep: 'lox', drop: 'puddle' },
  { id: 'toastjam', name: 'Toast and Jam', icon: 'ic_toastjam', blurb: 'Raining toast lands in jam pools that splash.', keep: 'toastpop', drop: 'jar' },
  // 1.0: four more, so every weapon has a partner.
  { id: 'evroll', name: 'Everything Roll', icon: 'ic_evroll', blurb: 'Rolling pins wrapped in flaming seeds that leave a line of fire.', keep: 'pin', drop: 'storm' },
  { id: 'twister', name: 'Cappuccino Twister', icon: 'ic_twister', blurb: 'Tornadoes of scalding foam that pull enemies in and throw coffee.', keep: 'whisk', drop: 'coffee' },
  { id: 'slicedice', name: 'Slice and Dice', icon: 'ic_slicedice', blurb: 'Wheels that never stop, and throw a fan of knives at every bounce.', keep: 'cutter', drop: 'knife' },
  { id: 'seedwaffle', name: 'Seeded Waffle', icon: 'ic_seedwaffle', blurb: 'Every stamp fires a ring of seeds, and a second stamp lands where your seeds are hitting.', keep: 'iron', drop: 'sesame' },
];
/** The first combo, Lox and Schmear. */
export const COMBO = COMBOS[0];
/** The combo a weapon belongs to (as either half), and its partner weapon. Every weapon has one. */
export function comboOf(id: WeaponId): { def: ComboDef; partner: WeaponId } | undefined {
  const def = COMBOS.find((c) => c.keep === id || c.drop === id);
  return def && { def, partner: def.keep === id ? def.drop : def.keep };
}

const GOLD_TINT = 0xffe7a0;
/** Evolved projectiles change color (the fire seeds already have their own texture). */
const EVO_TINT: Partial<Record<WeaponId, number>> = { lox: 0xffc2a8, pin: 0xffd28a, knife: 0xbfe0ff, jar: 0xe0c8ff, toastpop: 0xfff0b0, cutter: 0xffc9a8, whisk: 0xfff3d6 };
const EVO_TRAIL: Record<WeaponId, number> = {
  sesame: 0xff8a3a,
  storm: 0xff7a2a,
  puddle: 0xfff6dc,
  lox: 0xff9a7a,
  coffee: 0xc8601e,
  pin: 0xf6d38c,
  knife: 0xf0f4f8, // silver, not blue: blue dots read as XP seeds
  jar: 0xb07ae0,
  toastpop: 0xffd27a,
  iron: 0xffd27a,
  cutter: 0xff7a52, // tomato red, never blue or green
  whisk: 0xfff0c8,
};

export abstract class Weapon {
  level = 1;
  evolved = false;
  /** Merged into a secret combo (only ever set on a combo's `keep` weapon). */
  combo = false;
  /** A Pizza Cutter wheel has bounced off something (the tutor's tip reads it). */
  bounced = false;
  /** Run time when it evolved (0 if it came back from a saved run): the pair finished first merges first. */
  evolvedAt = 0;
  protected t = 0.3;
  readonly def: WeaponDef;
  constructor(protected w: World, id: WeaponId) {
    this.def = WEAPONS[id];
  }
  abstract update(dt: number): void;
  destroy(): void {}
  /** Hits an enemy with this weapon's own spark and hit sound. */
  protected strike(e: Enemy, dmg: number, kx: number, ky: number, key = '', cd = 0): boolean {
    return this.w.hit(e, dmg, kx, ky, key, cd, this.combo ? this.comboDef!.id : this.def.id);
  }
  /** The combo this weapon keeps when merged. */
  get comboDef(): ComboDef | undefined {
    return COMBOS.find((c) => c.keep === this.def.id);
  }
  /** Icon for the HUD and pause screen (a combo has its own). */
  get icon(): string {
    return this.combo ? this.comboDef!.icon : this.def.icon;
  }
  /** 0 = normal, 1 = level 5 (gold), 2 = evolved (new color and a trail). */
  protected get look(): number {
    return this.evolved ? 2 : this.level >= 5 ? 1 : 0;
  }
  /** Tints a projectile for its look: gold at level 5, the evolution's color when evolved. */
  protected style(img: Phaser.GameObjects.Image): Phaser.GameObjects.Image {
    const look = this.look;
    if (look === 1) img.setTint(GOLD_TINT);
    else if (look === 2 && EVO_TINT[this.def.id]) img.setTint(EVO_TINT[this.def.id]!);
    return img;
  }
  /** Leaves a light trail behind a moving projectile at level 5 and when evolved. */
  protected trail(x: number, y: number, rate = 0.3): void {
    const look = this.look;
    if (!look || Math.random() > rate) return;
    this.w.trailDot(x, y, look === 1 ? 0xffd34d : EVO_TRAIL[this.def.id]);
  }
  /** Fires on a timer; returns true on the frames it should fire. */
  protected tick(dt: number, cd: number): boolean {
    this.t -= dt;
    if (this.t <= 0) {
      this.t += Math.max(0.05, cd);
      if (this.t < 0) this.t = cd;
      return true;
    }
    return false;
  }
  protected aim(range: number): { x: number; y: number } {
    const p = this.w.player;
    const e = this.w.nearest(p.x, p.y, range);
    if (e) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      return { x: dx / d, y: dy / d };
    }
    return { x: p.faceX, y: p.faceY };
  }
}

interface Bullet {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  pierce: number;
  hit: Set<Enemy>;
}

/** Simple straight shots a combo adds to a weapon that has none of its own (knives off a wheel, seeds off a stamp). */
class Volley {
  private list: Bullet[] = [];
  constructor(private w: World, private cap: number) {}
  fire(tex: string, x: number, y: number, angle: number, speed: number, dmg: number, pierce: number, life: number, scale = 1, tint?: number): void {
    if (this.list.length >= this.cap) return;
    const img = this.w.img(tex, x, y, 20);
    img.setRotation(angle).setData('dmg', dmg).setScale(img.scaleX * scale);
    if (tint !== undefined) img.setTint(tint);
    this.list.push({ img, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, pierce, hit: new Set() });
  }
  update(dt: number, r: number, strike: (e: Enemy, dmg: number, kx: number, ky: number) => void, trail?: (x: number, y: number) => void): void {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      b.img.setPosition(b.x, b.y);
      trail?.(b.x, b.y);
      const d = Math.hypot(b.vx, b.vy) || 1;
      this.w.query(b.x, b.y, r, (e) => {
        if (b.pierce <= 0 || b.hit.has(e)) return;
        b.hit.add(e);
        b.pierce--;
        strike(e, b.img.getData('dmg') as number, (b.vx / d) * 50, (b.vy / d) * 50);
      });
      if (b.pierce <= 0 || b.life <= 0) {
        b.img.destroy();
        this.list.splice(i, 1);
      }
    }
  }
  destroy(): void {
    this.list.forEach((b) => b.img.destroy());
    this.list = [];
  }
}

class SesameShot extends Weapon {
  private bullets: Bullet[] = [];
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const cd = (this.evolved ? 0.1 : lv >= 5 ? 0.55 : 0.68) * s.cooldown;
    if (this.tick(dt, cd)) {
      this.w.playSfx('shoot');
      const dir = this.aim(440);
      const base = Math.atan2(dir.y, dir.x);
      if (this.evolved) {
        const n = 1 + s.proj;
        const jitter = (Math.random() - 0.5) * 0.16;
        for (let i = 0; i < n; i++) this.fire(base + jitter + (i - (n - 1) / 2) * 0.12, 17, 3, 'seed_fire');
      } else {
        const count = 1 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + s.proj;
        const dmg = 13.2 * (lv >= 3 ? 1.5 : 1);
        for (let i = 0; i < count; i++) this.fire(base + (i - (count - 1) / 2) * 0.16, dmg, lv >= 5 ? 3 : 2, 'seed');
      }
    }
    const p = this.w.player;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      b.img.setPosition(b.x, b.y);
      this.trail(b.x, b.y, 0.25);
      this.w.query(b.x, b.y, 6 * s.area, (e) => {
        if (b.pierce <= 0 || b.hit.has(e)) return;
        b.hit.add(e);
        b.pierce--;
        const d = Math.hypot(b.vx, b.vy) || 1;
        this.strike(e, (b.img.getData('dmg') as number) * s.damage, (b.vx / d) * 60, (b.vy / d) * 60, '', 0);
      });
      if (b.pierce <= 0 || b.life <= 0 || Math.abs(b.x - p.x) > 900 || Math.abs(b.y - p.y) > 900) {
        b.img.destroy();
        this.bullets.splice(i, 1);
      }
    }
  }
  private fire(angle: number, dmg: number, pierce: number, tex: string): void {
    const p = this.w.player;
    const speed = 480 * this.w.stats.shot;
    const img = this.style(this.w.img(tex, p.x, p.y, 20));
    img.setRotation(angle).setData('dmg', dmg);
    img.setScale(img.scaleX * this.w.stats.area);
    this.bullets.push({ img, x: p.x, y: p.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1.4, pierce, hit: new Set() });
  }
  destroy(): void {
    this.bullets.forEach((b) => b.img.destroy());
    this.bullets = [];
  }
}

class SeedStorm extends Weapon {
  private orbs: Phaser.GameObjects.Image[] = [];
  private angle = 0;
  private layoutKey = '';
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const rings = this.evolved
      ? [
          { r: 55, n: 3, sp: 3.6 },
          { r: 95, n: 5, sp: -2.7 },
          { r: 135, n: 7, sp: 2.1 },
        ]
      : [{ r: 62 * (lv >= 5 ? 1.3 : 1), n: 3 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0), sp: 3.2 * (lv >= 5 ? 1.3 : 1) }];
    const total = rings.reduce((a, r) => a + r.n, 0);
    const key = `${total}-${this.evolved}-${this.look}`;
    if (key !== this.layoutKey) {
      this.destroy();
      this.layoutKey = key;
      for (let i = 0; i < total; i++) this.orbs.push(this.style(this.w.img(this.evolved ? 'seed_fire' : 'orb', 0, 0, 21)));
    }
    this.angle += dt;
    this.w.playSfx('storm'); // throttled to an occasional shimmer
    const dmg = (this.evolved ? 16 : 8 * (lv >= 3 ? 1.5 : 1)) * s.damage;
    const p = this.w.player;
    let k = 0;
    for (const ring of rings) {
      for (let i = 0; i < ring.n; i++) {
        const a = this.angle * ring.sp + (i / ring.n) * Math.PI * 2;
        const r = ring.r * s.area;
        const x = p.x + Math.cos(a) * r;
        const y = p.y + Math.sin(a) * r;
        const o = this.orbs[k++];
        o.setPosition(x, y).setRotation(a + Math.PI / 2);
        this.trail(x, y, 0.08);
        this.w.query(x, y, 9 * s.area, (e) => {
          this.strike(e, dmg, Math.cos(a) * 90, Math.sin(a) * 90, 'storm', 0.45);
        });
      }
    }
  }
  destroy(): void {
    this.orbs.forEach((o) => o.destroy());
    this.orbs = [];
    this.layoutKey = '';
  }
}

/** A pool on the floor (Cream Cheese Puddle, Jam Jar): it slows what stands in it and hurts it on the weapon's 0.5s tick. */
interface Pool {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  r: number;
  life: number;
}

/** The shared pool logic of the two puddle weapons. */
abstract class PoolWeapon extends Weapon {
  protected pools: Pool[] = [];
  private soakT = 0;
  /** Drops a pool that grows in with a little bounce. */
  protected addPool(img: Phaser.GameObjects.Image, x: number, y: number, r: number, life: number): void {
    img.setScale(0);
    this.w.tweens.add({ targets: img, scale: img.getData('base') * ((r * 2) / 128), duration: 180, ease: 'Back.Out' });
    this.pools.push({ img, x, y, r, life });
  }
  /**
   * One frame of every pool: slow what's in it, hurt it on the tick, and fade out spent pools.
   * `first` (the Cream Cheese aura) goes before the others; `touch` runs on each enemy in a pool before the hit.
   */
  protected soak(dt: number, dmg: number, first: Pool | null = null, touch?: (e: Enemy, pl: Pool) => void): void {
    this.soakT -= dt;
    const hurt = this.soakT <= 0;
    if (hurt) this.soakT = 0.5;
    const one = (pl: Pool): void => {
      pl.life -= dt;
      this.w.query(pl.x, pl.y, pl.r, (e) => {
        e.slowUntil = this.w.now + 0.3;
        touch?.(e, pl);
        if (hurt) this.strike(e, dmg, 0, 0, '', 0);
      });
    };
    if (first) one(first);
    for (let i = this.pools.length - 1; i >= 0; i--) {
      const pl = this.pools[i];
      one(pl);
      if (pl.life <= 0) {
        const img = pl.img;
        this.w.tweens.add({ targets: img, alpha: 0, duration: 250, onComplete: () => img.destroy() });
        this.pools.splice(i, 1);
      }
    }
  }
  destroy(): void {
    this.pools.forEach((p) => p.img.destroy());
    this.pools = [];
  }
}

class CreamPuddle extends PoolWeapon {
  private aura: Pool | null = null;
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const p = this.w.player;
    const r = (this.evolved ? 50 : 42 * (lv >= 3 ? 1.35 : 1)) * s.area;
    const dmg = (this.evolved ? 12 : 7 * (lv >= 5 ? 1.6 : 1)) * s.damage;
    if (this.tick(dt, (this.evolved ? 2.0 : 2.6) * s.cooldown)) {
      const count = this.evolved ? 3 : 1 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const target = this.randomTarget();
        const life = (this.evolved ? 3.5 : 3 * (lv >= 5 ? 1.5 : 1)) * s.dur;
        const img = this.w.img('puddle', target.x, target.y, 2);
        if (this.look === 1) img.setTint(0xfff0c0);
        img.setAlpha(0.9);
        this.addPool(img, target.x, target.y, r, life);
      }
    }
    if (this.evolved) {
      const ar = 115 * s.area;
      if (!this.aura) {
        const img = this.w.img('puddle', p.x, p.y, 1);
        img.setAlpha(0.55);
        this.aura = { img, x: p.x, y: p.y, r: ar, life: Infinity };
      }
      this.aura.x = p.x;
      this.aura.y = p.y;
      this.aura.r = ar;
      this.aura.img.setPosition(p.x, p.y).setScale(((ar * 2) / 128) * this.aura.img.getData('base'));
    }
    this.soak(dt, dmg, this.aura);
  }
  private randomTarget(): { x: number; y: number } {
    const p = this.w.player;
    const cands: Enemy[] = [];
    this.w.scan(p.x, p.y, 230, (e) => {
      if (cands.length < 30) cands.push(e);
    });
    if (cands.length) {
      const e = cands[Math.floor(Math.random() * cands.length)];
      return { x: e.x, y: e.y };
    }
    const a = Math.random() * Math.PI * 2;
    return { x: p.x + Math.cos(a) * 60, y: p.y + Math.sin(a) * 60 };
  }
  destroy(): void {
    super.destroy();
    this.aura?.img.destroy();
    this.aura = null;
  }
}

interface Rang {
  img: Phaser.GameObjects.Image;
  dx: number;
  dy: number;
  t: number;
  phase: number;
  id: string;
}

class LoxBoomerang extends Weapon {
  private rangs: Rang[] = [];
  private seq = 0;
  /** Lox and Schmear: the schmear storm around you. */
  private storm: Phaser.GameObjects.Image | null = null;
  private stormTick = 0;
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const p = this.w.player;
    const range = (this.combo ? 150 : this.evolved ? 150 : 200 * (lv >= 5 ? 1.3 : 1)) * s.area;
    const size = (this.combo ? 1.6 : lv >= 5 || this.evolved ? 1.4 : 1) * s.area;
    const dmg = (this.combo ? 20 : this.evolved ? 20 : 16 * (lv >= 3 ? 1.5 : 1)) * s.damage;
    const T = 1.1 * s.dur;
    if (this.combo) this.updateStorm(dt);
    if (this.evolved) {
      const n = (this.combo ? 6 : 4) + s.proj;
      if (this.rangs.length !== n) {
        this.rangs.forEach((rg) => rg.img.destroy());
        this.rangs = [];
        for (let i = 0; i < n; i++) {
          const img = this.style(this.w.img('lox', p.x, p.y, 21));
          img.setScale(img.scaleX * size);
          this.rangs.push({ img, dx: 0, dy: 0, t: 0, phase: (i / n) * Math.PI * 2, id: `lox${i}` });
        }
      }
    } else if (this.tick(dt, 1.9 * s.cooldown)) {
      const count = 1 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + s.proj;
      this.w.playSfx('lox');
      const dir = this.aim(320);
      const base = Math.atan2(dir.y, dir.x);
      for (let i = 0; i < count; i++) {
        const a = base + (i - (count - 1) / 2) * 0.7;
        const img = this.style(this.w.img('lox', p.x, p.y, 21));
        img.setScale(img.scaleX * size);
        this.rangs.push({ img, dx: Math.cos(a), dy: Math.sin(a), t: 0, phase: 0, id: `lox${this.seq++}` });
      }
    }
    for (let i = this.rangs.length - 1; i >= 0; i--) {
      const r = this.rangs[i];
      r.t += dt;
      let x: number;
      let y: number;
      if (this.evolved) {
        const a = this.w.now * (this.combo ? 3 : 2.4) + r.phase;
        const d = range * (0.75 + 0.5 * Math.sin(this.w.now * 1.7 + r.phase));
        x = p.x + Math.cos(a) * d;
        y = p.y + Math.sin(a) * d;
      } else {
        const d = range * Math.sin((Math.PI * r.t) / T);
        x = p.x + r.dx * d;
        y = p.y + r.dy * d;
      }
      r.img.setPosition(x, y).setRotation(r.t * 14);
      this.trail(x, y, 0.35);
      this.w.query(x, y, 12 * size, (e) => {
        const kd = Math.hypot(e.x - x, e.y - y) || 1;
        this.strike(e, dmg, ((e.x - x) / kd) * 120, ((e.y - y) / kd) * 120, r.id, 0.35);
      });
      if (!this.evolved && r.t >= T) {
        r.img.destroy();
        this.rangs.splice(i, 1);
      }
    }
  }
  /** The schmear storm: a swirling cream-cheese ring that slows, hurts and pulls enemies in toward the circling lox. */
  private updateStorm(dt: number): void {
    const s = this.w.stats;
    const p = this.w.player;
    const r = 180 * s.area;
    if (!this.storm) {
      this.storm = this.w.img('loxstorm', p.x, p.y, 1).setAlpha(0.5);
    }
    this.storm.setPosition(p.x, p.y).setScale(((r * 2) / 128) * this.storm.getData('base')).setRotation(this.w.now * 1.6);
    this.stormTick -= dt;
    const doTick = this.stormTick <= 0;
    if (doTick) this.stormTick = 0.35;
    const dmg = 18 * s.damage;
    this.w.query(p.x, p.y, r, (e) => {
      e.slowUntil = this.w.now + 0.3;
      // Pull toward the ring of lox (not onto you), never bosses or heavy elites.
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (!e.boss && e.mass < 5 && d > r * 0.55) {
        e.kx -= ((dx / d) * 780 * dt) / e.mass;
        e.ky -= ((dy / d) * 780 * dt) / e.mass;
      }
      if (doTick) this.strike(e, dmg, 0, 0, '', 0);
    });
  }
  destroy(): void {
    this.rangs.forEach((r) => r.img.destroy());
    this.rangs = [];
    this.storm?.destroy();
    this.storm = null;
  }
}

class CoffeeSplash extends Weapon {
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const cd = (this.evolved ? 1.1 : 1.15 * (lv >= 5 ? 0.8 : 1)) * s.cooldown;
    if (!this.tick(dt, cd)) return;
    const p = this.w.player;
    const range = (this.evolved ? 190 : 150 * (lv >= 5 ? 1.3 : 1)) * s.area;
    const half = this.evolved ? 0.42 : lv >= 3 ? 0.65 : 0.45;
    const dmg = (this.evolved ? 22 : 15 * (lv >= 2 ? 1.4 : 1)) * s.damage;
    // Aim at the nearest enemy in reach (falls back to the direction of travel).
    const aim = this.aim(range * 1.2);
    const base = Math.atan2(aim.y, aim.x);
    const dirs: number[] = [];
    if (this.evolved) for (let i = 0; i < 8; i++) dirs.push(base + (i / 8) * Math.PI * 2);
    else {
      dirs.push(base);
      if (lv >= 4) dirs.push(base + Math.PI);
    }
    this.w.query(p.x, p.y, range, (e) => {
      const a = Math.atan2(e.y - p.y, e.x - p.x);
      for (const d of dirs) {
        if (Math.abs(Phaser.Math.Angle.Wrap(a - d)) <= half) {
          this.strike(e, dmg, Math.cos(a) * 220, Math.sin(a) * 220, '', 0);
          break;
        }
      }
    });
    this.w.playSfx('splash');
    // Visual: droplets fanning out
    for (const d of dirs) {
      const n = this.evolved ? 6 : 12;
      for (let i = 0; i < n; i++) {
        const a = d + (Math.random() * 2 - 1) * half;
        const dist = range * (0.55 + Math.random() * 0.45);
        const img = this.w.img('splash', p.x, p.y, 22);
        if (this.look === 1) img.setTint(GOLD_TINT);
        else if (this.look === 2) img.setTint(0xff9a4a);
        const sc = img.scaleX * (0.8 + Math.random() * 1.2);
        img.setScale(sc);
        this.w.tweens.add({
          targets: img,
          x: p.x + Math.cos(a) * dist,
          y: p.y + Math.sin(a) * dist,
          alpha: 0,
          duration: 260 + Math.random() * 120,
          ease: 'Cubic.Out',
          onComplete: () => img.destroy(),
        });
      }
    }
  }
}

interface RollingPin {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  dx: number;
  dy: number;
  life: number;
  hit: Set<Enemy>;
  size: number;
  drip: number;
}

/** Everything Roll's numbers (measured against Baker's Dozen and Everything Inferno side by side). */
const ROLL = { cd: 3.4, pin: 28, seeds: 8, ringR: 92, seed: 16, every: 0.11, fireR: 13, fireLife: 1.5, fire: 10, cap: 90 };
/** Cappuccino Twister's numbers. */
const TWIST = { n: 2, r: 88, dmg: 17, pull: 700, splashCd: 1.3, splashR: 125, splash: 22 };
/** Slice and Dice's numbers. */
const DICE = { wheel: 21, fan: 7, spread: 0.2, knife: 20, flickCd: 0.9, cap: 70 };
/** Seeded Waffle's numbers. */
const SEEDW = { seedCd: 0.14, seed: 16, ring: 14, ringDmg: 20, second: 0.75, markFor: 2 };

class RollingPinW extends PoolWeapon {
  private pins: RollingPin[] = [];
  /** Everything Roll: flaming seeds circling the bagel. */
  private orbs: Phaser.GameObjects.Image[] = [];
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const p = this.w.player;
    const size = (lv >= 5 || this.evolved ? 1.5 : 1) * s.area;
    const dmg = (this.combo ? ROLL.pin : this.evolved ? 32 : 21.5 * (lv >= 3 ? 1.5 : 1)) * s.damage;
    if (this.combo) this.roll(dt);
    if (this.tick(dt, (this.combo ? ROLL.cd : this.evolved ? 3.8 : 3) * s.cooldown)) {
      // Roll toward the nearest enemy (falls back to the direction of travel).
      const aim = this.aim(420);
      const base = Math.atan2(aim.y, aim.x);
      const angles: number[] = [];
      if (this.evolved) for (let i = 0, n = 13 + s.proj; i < n; i++) angles.push(base + (i / n) * Math.PI * 2);
      else {
        const count = 1 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + s.proj;
        for (let i = 0; i < count; i++) angles.push(base + (i - (count - 1) / 2) * 0.45);
      }
      this.w.shake(60, 0.0015);
      this.w.playSfx('pin');
      for (const a of angles) {
        const img = this.style(this.w.img('pin', p.x, p.y, 19));
        if (this.combo) img.setTint(0xffb070);
        img.setScale(img.scaleX * size).setRotation(a + Math.PI / 2);
        this.pins.push({ img, x: p.x, y: p.y, dx: Math.cos(a), dy: Math.sin(a), life: 2.4, hit: new Set(), size, drip: 0 });
      }
    }
    for (let i = this.pins.length - 1; i >= 0; i--) {
      const pin = this.pins[i];
      pin.x += pin.dx * 270 * s.shot * dt;
      pin.y += pin.dy * 270 * s.shot * dt;
      pin.life -= dt;
      pin.img.setPosition(pin.x, pin.y);
      this.trail(pin.x, pin.y, 0.35);
      // Everything Roll: a short line of fire behind each pin.
      if (this.combo) {
        pin.drip -= dt;
        if (pin.drip <= 0 && this.pools.length < ROLL.cap) {
          pin.drip = ROLL.every;
          this.addPool(this.w.img('fire_pool', pin.x, pin.y, 2).setAlpha(0.65), pin.x, pin.y, ROLL.fireR * s.area, ROLL.fireLife * s.dur);
        }
      }
      // Wobble the pin a little to sell the roll.
      pin.img.setScale(pin.img.getData('base') * pin.size, pin.img.getData('base') * pin.size * (0.85 + 0.15 * Math.sin(pin.life * 30)));
      this.w.query(pin.x, pin.y, 30 * pin.size, (e) => {
        if (pin.hit.has(e)) return;
        const rx = e.x - pin.x;
        const ry = e.y - pin.y;
        const along = Math.abs(rx * pin.dx + ry * pin.dy);
        const lateral = Math.abs(-rx * pin.dy + ry * pin.dx);
        if (along < 8 * pin.size + e.radius && lateral < 28 * pin.size + e.radius) {
          pin.hit.add(e);
          this.strike(e, dmg, pin.dx * 250, pin.dy * 250, '', 0);
        }
      });
      if (pin.life <= 0) {
        pin.img.destroy();
        this.pins.splice(i, 1);
      }
    }
    if (this.combo) this.soak(dt, ROLL.fire * s.damage);
  }
  /** Everything Roll: the ring of flaming seeds round the bagel (what is left of Everything Inferno). */
  private roll(dt: number): void {
    const s = this.w.stats;
    const p = this.w.player;
    while (this.orbs.length < ROLL.seeds) this.orbs.push(this.w.img('seed_fire', p.x, p.y, 21));
    const r = ROLL.ringR * s.area;
    const dmg = ROLL.seed * s.damage;
    for (let i = 0; i < this.orbs.length; i++) {
      const a = this.w.now * 3 + (i / this.orbs.length) * Math.PI * 2;
      const x = p.x + Math.cos(a) * r;
      const y = p.y + Math.sin(a) * r;
      this.orbs[i].setPosition(x, y).setRotation(a + Math.PI / 2);
      if (Math.random() < 0.08) this.w.trailDot(x, y, 0xff7a2a);
      this.w.query(x, y, 9 * s.area, (e) => {
        this.strike(e, dmg, Math.cos(a) * 90, Math.sin(a) * 90, 'storm', 0.45);
      });
    }
  }
  destroy(): void {
    super.destroy();
    this.pins.forEach((p) => p.img.destroy());
    this.pins = [];
    this.orbs.forEach((o) => o.destroy());
    this.orbs = [];
  }
}


/** Up to n different enemies within r of the player, then random spots near it. */
function pickTargets(w: World, n: number, r: number): { x: number; y: number }[] {
  const p = w.player;
  const cands: Enemy[] = [];
  w.scan(p.x, p.y, r, (e) => {
    if (cands.length < 60) cands.push(e);
  });
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cands[i], cands[j]] = [cands[j], cands[i]];
  }
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    if (i < cands.length) out.push({ x: cands[i].x, y: cands[i].y });
    else {
      const a = Math.random() * Math.PI * 2;
      const d = 50 + Math.random() * r * 0.5;
      out.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
    }
  }
  return out;
}

/** Something thrown in an arc that lands after T seconds. */
interface Lob {
  img: Phaser.GameObjects.Image;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  T: number;
  h: number;
  spin: number;
  land: (x: number, y: number) => void;
}

function updateLobs(lobs: Lob[], dt: number, trail?: (x: number, y: number) => void): void {
  for (let i = lobs.length - 1; i >= 0; i--) {
    const l = lobs[i];
    l.t += dt;
    const k = Math.min(1, l.t / l.T);
    const x = l.x0 + (l.x1 - l.x0) * k;
    const y = l.y0 + (l.y1 - l.y0) * k - Math.sin(Math.PI * k) * l.h;
    l.img.setPosition(x, y).setRotation(l.img.rotation + l.spin * dt);
    if (trail && l.t > 0) trail(x, y);
    if (k >= 1) {
      l.img.destroy();
      lobs.splice(i, 1);
      l.land(l.x1, l.y1);
    }
  }
}

class ButterKnife extends Weapon {
  private knives: Omit<Bullet, 'pierce'>[] = [];
  private fanT = 1;
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const fast = lv >= 5 || this.evolved;
    const dmg = this.evolved ? 22 : 14 * (lv >= 3 ? 1.5 : 1);
    if (this.tick(dt, (this.evolved ? 1.1 : lv >= 5 ? 1.15 : 1.4) * s.cooldown)) {
      const dir = this.aim(460);
      const base = Math.atan2(dir.y, dir.x);
      const n = (this.evolved ? 3 : 1 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0)) + s.proj;
      for (let i = 0; i < n; i++) this.throw(base + (i - (n - 1) / 2) * 0.1, dmg, fast);
      this.w.playSfx('knife');
    }
    if (this.evolved) {
      // Cutlery Drawer: fans of knives in four directions, on top of the normal throws.
      this.fanT -= dt;
      if (this.fanT <= 0) {
        this.fanT += 2.2 * s.cooldown;
        const p = this.w.player;
        const base = Math.atan2(p.faceY, p.faceX);
        const n = 5 + s.proj;
        for (let d = 0; d < 4; d++) for (let i = 0; i < n; i++) this.throw(base + (d * Math.PI) / 2 + (i - (n - 1) / 2) * 0.16, dmg, true);
        this.w.playSfx('clatter');
      }
    }
    const p = this.w.player;
    for (let i = this.knives.length - 1; i >= 0; i--) {
      const b = this.knives[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      b.img.setPosition(b.x, b.y);
      this.trail(b.x, b.y, 0.3);
      this.w.query(b.x, b.y, 10 * s.area, (e) => {
        if (b.hit.has(e)) return;
        b.hit.add(e);
        const d = Math.hypot(b.vx, b.vy) || 1;
        this.strike(e, (b.img.getData('dmg') as number) * s.damage, (b.vx / d) * 50, (b.vy / d) * 50, '', 0);
      });
      if (b.life <= 0 || Math.abs(b.x - p.x) > 900 || Math.abs(b.y - p.y) > 900) {
        b.img.destroy();
        this.knives.splice(i, 1);
      }
    }
  }
  private throw(angle: number, dmg: number, fast: boolean): void {
    const p = this.w.player;
    const speed = (fast ? 640 : 520) * this.w.stats.shot;
    const img = this.style(this.w.img('knife_w', p.x, p.y, 20));
    img.setRotation(angle).setData('dmg', dmg);
    img.setScale(img.scaleX * this.w.stats.area * (fast ? 1.2 : 1));
    this.knives.push({ img, x: p.x, y: p.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: fast ? 1.15 : 0.9, hit: new Set() });
  }
  destroy(): void {
    this.knives.forEach((b) => b.img.destroy());
    this.knives = [];
  }
}

class JamJar extends PoolWeapon {
  private lobs: Lob[] = [];
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const ev = this.evolved;
    if (this.tick(dt, (ev ? 3 : 2.5) * s.cooldown)) {
      const n = (ev ? 2 : 1 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0)) + s.proj;
      const p = this.w.player;
      for (const tg of pickTargets(this.w, n, 260)) {
        const img = this.style(this.w.img('jar', p.x, p.y, 22));
        img.setScale(img.scaleX * 1.2);
        this.lobs.push({ img, x0: p.x, y0: p.y, x1: tg.x, y1: tg.y, t: 0, T: 0.55 / s.shot, h: 70, spin: 9, land: (x, y) => this.land(x, y) });
      }
    }
    updateLobs(this.lobs, dt, (x, y) => this.trail(x, y, 0.4));
    const dmg = (ev ? 10 : 6 * (lv >= 5 ? 1.5 : 1)) * s.damage;
    this.soak(dt, dmg, null, (e, pl) => {
      if (!ev || e.boss) return;
      // Jam Session: the pool pulls enemies toward its middle.
      const dx = pl.x - e.x;
      const dy = pl.y - e.y;
      const d = Math.hypot(dx, dy);
      if (d > 6) {
        const step = Math.min(d - 6, (70 / e.mass) * dt);
        e.x += (dx / d) * step;
        e.y += (dy / d) * step;
      }
    });
  }
  private land(x: number, y: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const ev = this.evolved;
    const splashR = (ev ? 60 : 40) * s.area;
    const dmg = (ev ? 30 : 18 * (lv >= 5 ? 1.5 : 1)) * s.damage;
    this.w.query(x, y, splashR, (e) => {
      const d = Math.hypot(e.x - x, e.y - y) || 1;
      this.strike(e, dmg, ((e.x - x) / d) * 80, ((e.y - y) / d) * 80, '', 0);
    });
    this.w.playSfx('jar');
    const r = (ev ? 100 : 46 * (lv >= 3 ? 1.3 : 1)) * s.area;
    const life = (ev ? 4.5 : 3 * (lv >= 5 ? 1.4 : 1)) * s.dur;
    this.addPool(this.w.img('jam_pool', x, y, 2).setAlpha(0.92), x, y, r, life);
  }
  destroy(): void {
    super.destroy();
    this.lobs.forEach((l) => l.img.destroy());
    this.lobs = [];
  }
}

class ToasterPop extends PoolWeapon {
  private lobs: Lob[] = [];
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const ev = this.evolved;
    const p = this.w.player;
    if (this.tick(dt, (ev ? 2.5 : lv >= 5 ? 1.6 : 2) * s.cooldown)) {
      this.w.playSfx('toastpop');
      if (ev) {
        // Toast Barrage: toast rains down all over the screen.
        for (const tg of pickTargets(this.w, (this.combo ? 14 : 12) + s.proj, 420)) {
          const img = this.style(this.w.img('ptoast', tg.x, tg.y - 320, 22));
          img.setScale(img.scaleX * 1.4);
          this.lobs.push({ img, x0: tg.x + (Math.random() - 0.5) * 60, y0: tg.y - 320, x1: tg.x, y1: tg.y, t: -Math.random() * 0.4, T: 0.45, h: 0, spin: 6, land: (x, y) => this.land(x, y) });
        }
      } else {
        const n = 2 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + s.proj;
        for (const tg of pickTargets(this.w, n, 240)) {
          const img = this.style(this.w.img('ptoast', p.x, p.y, 22));
          img.setScale(img.scaleX * 1.4);
          this.lobs.push({ img, x0: p.x, y0: p.y, x1: tg.x, y1: tg.y, t: 0, T: 0.5 / s.shot, h: 90, spin: 8, land: (x, y) => this.land(x, y) });
        }
      }
    }
    // A toast that hasn't started falling yet waits off to the side.
    for (const l of this.lobs) if (l.t < 0) l.img.setVisible(false);
    updateLobs(this.lobs, dt, (x, y) => this.trail(x, y, 0.3));
    for (const l of this.lobs) if (l.t >= 0) l.img.setVisible(true);
    // Toast and Jam: the jam pools slow and hurt what stands in them.
    if (this.combo) this.soak(dt, 11 * s.damage);
  }
  private land(x: number, y: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const ev = this.evolved;
    const r = (ev ? 42 : 34 * (lv >= 5 ? 1.3 : 1)) * s.area;
    // The combo's hits stay under 30 so they don't set off the freeze-frame all the time.
    const dmg = (this.combo ? 26 : ev ? 30 : 24 * (lv >= 3 ? 1.5 : 1)) * s.damage;
    this.w.query(x, y, r, (e) => {
      const d = Math.hypot(e.x - x, e.y - y) || 1;
      this.strike(e, dmg, ((e.x - x) / d) * 120, ((e.y - y) / d) * 120, '', 0);
    });
    if (this.combo) this.jam(x, y);
    // Crumbs fly out where it lands.
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2;
      const img = this.w.img('dot', x, y, 21);
      img.setTint(0xe9b56a).setScale(img.scaleX * 0.6);
      this.w.tweens.add({ targets: img, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, alpha: 0, duration: 260, onComplete: () => img.destroy() });
    }
  }
  /** Toast and Jam: a toast that lands in a jam pool makes it splash; one that lands on bare floor leaves a new pool. */
  private jam(x: number, y: number): void {
    const s = this.w.stats;
    const pool = this.pools.find((pl) => Math.hypot(pl.x - x, pl.y - y) < pl.r);
    if (pool) {
      const r = pool.r + 34 * s.area;
      this.w.query(pool.x, pool.y, r, (e) => {
        const d = Math.hypot(e.x - pool.x, e.y - pool.y) || 1;
        this.strike(e, 16 * s.damage, ((e.x - pool.x) / d) * 140, ((e.y - pool.y) / d) * 140, '', 0);
      });
      pool.life = Math.min(pool.life + 0.6, 4 * s.dur);
      // The splash: jam drops flying out past the pool's edge.
      for (let i = 0; i < 7; i++) {
        const a = Math.random() * Math.PI * 2;
        const img = this.w.img('dot', pool.x, pool.y, 21);
        img.setTint(0xb0407a).setScale(img.scaleX * (0.7 + Math.random() * 0.6));
        this.w.tweens.add({ targets: img, x: pool.x + Math.cos(a) * r, y: pool.y + Math.sin(a) * r, alpha: 0, duration: 300, ease: 'Cubic.Out', onComplete: () => img.destroy() });
      }
      this.w.playSfx('jar');
    } else if (this.pools.length < 7) {
      this.addPool(this.w.img('jam_pool', x, y, 2).setAlpha(0.92), x, y, 52 * s.area, 3 * s.dur);
    }
  }
  destroy(): void {
    super.destroy();
    this.lobs.forEach((l) => l.img.destroy());
    this.lobs = [];
  }
}

interface Wheel {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  left: number;
  life: number;
  id: string;
  drip: number;
}

/** Pizza Cutter: wheels that cut through everything and bounce off the screen's edges and anything solid. */
class PizzaCutter extends PoolWeapon {
  private wheels: Wheel[] = [];
  private seq = 0;
  /** Slice and Dice: the knives the wheels throw. */
  private knives = new Volley(this.w, DICE.cap);
  private flickT = 0.5;
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const ev = this.evolved;
    const p = this.w.player;
    const size = (lv >= 5 || ev ? 1.3 : 1) * s.area;
    const dmg = (this.combo ? DICE.wheel : ev ? 20 : 12 * (lv >= 3 ? 1.5 : 1)) * s.damage;
    const flick = this.combo && this.tick2(dt, DICE.flickCd * s.cooldown);
    // Pizza Party keeps its three wheels rolling for good; a lost one is thrown again.
    const want = (ev ? 3 : 1 + (lv >= 4 ? 1 : 0)) + s.proj;
    if (ev ? this.wheels.length < want && this.tick(dt, 0.5) : this.tick(dt, 2.7 * s.cooldown)) {
      const n = ev ? want - this.wheels.length : want;
      const dir = this.aim(420);
      const base = Math.atan2(dir.y, dir.x);
      const speed = 340 * s.shot;
      this.w.playSfx('cutter');
      for (let i = 0; i < n; i++) {
        const a = base + (i - (n - 1) / 2) * (ev ? (Math.PI * 2) / n : 0.5);
        const img = this.style(this.w.img('cutter_w', p.x, p.y, 20));
        img.setScale(img.scaleX * size);
        const left = ev ? Infinity : 3 + (lv >= 2 ? 1 : 0) + (lv >= 5 ? 1 : 0);
        this.wheels.push({ img, x: p.x, y: p.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, left, life: ev ? Infinity : 6, id: `cut${this.seq++ % 40}`, drip: 0 });
      }
    }
    const R = 15 * size;
    for (let i = this.wheels.length - 1; i >= 0; i--) {
      const wh = this.wheels[i];
      wh.x += wh.vx * dt;
      wh.y += wh.vy * dt;
      wh.life -= dt;
      // Out of bounces, the wheel rolls off the screen.
      if (wh.left > 0 && this.w.bounce(wh, R)) {
        wh.left--;
        this.bounced = true;
        this.w.playSfx('ting');
        // Slice and Dice: a fan of knives flies off the bounce, the way the wheel is now heading.
        if (this.combo) {
          const base = Math.atan2(wh.vy, wh.vx);
          for (let k = 0; k < DICE.fan; k++) this.knife(wh.x, wh.y, base + (k - (DICE.fan - 1) / 2) * DICE.spread);
          this.w.playSfx('clatter');
        }
      }
      // Between bounces each wheel flicks one knife at whatever is nearest to it.
      if (flick) {
        const e = this.w.nearest(wh.x, wh.y, 300);
        if (e) this.knife(wh.x, wh.y, Math.atan2(e.y - wh.y, e.x - wh.x));
      }
      wh.img.setPosition(wh.x, wh.y).setRotation(wh.img.rotation + 16 * dt);
      this.trail(wh.x, wh.y, 0.4);
      const d = Math.hypot(wh.vx, wh.vy) || 1;
      this.w.query(wh.x, wh.y, R, (e) => {
        this.strike(e, dmg, (wh.vx / d) * 70, (wh.vy / d) * 70, wh.id, 0.45);
      });
      // Pizza Party: a line of hot sauce behind each wheel.
      if (ev) {
        wh.drip -= dt;
        if (wh.drip <= 0 && this.pools.length < 60) {
          wh.drip = 0.07;
          this.addPool(this.w.img('sauce_pool', wh.x, wh.y, 2).setAlpha(0.7), wh.x, wh.y, 14 * s.area, 1.1 * s.dur);
        }
      }
      if (wh.life <= 0 || Math.abs(wh.x - p.x) > 700 || Math.abs(wh.y - p.y) > 900) {
        wh.img.destroy();
        this.wheels.splice(i, 1);
      }
    }
    if (ev) this.soak(dt, 8 * s.damage);
    if (this.combo)
      this.knives.update(dt, 10 * s.area, (e, d, kx, ky) => this.strike(e, d * s.damage, kx, ky), (x, y) => {
        if (Math.random() < 0.2) this.w.trailDot(x, y, 0xf0f4f8);
      });
  }
  private tick2(dt: number, cd: number): boolean {
    this.flickT -= dt;
    if (this.flickT > 0) return false;
    this.flickT = Math.max(0.05, cd);
    return true;
  }
  private knife(x: number, y: number, angle: number): void {
    const s = this.w.stats;
    this.knives.fire('knife_w', x, y, angle, 640 * s.shot, DICE.knife, 99, 1.0, 1.2 * s.area, 0xbfe0ff);
  }
  destroy(): void {
    super.destroy();
    this.wheels.forEach((wh) => wh.img.destroy());
    this.wheels = [];
    this.knives.destroy();
  }
}

interface Whirl {
  img: Phaser.GameObjects.Image;
  dx: number;
  dy: number;
  t: number;
  turn: number;
  id: string;
}

/** Whisk Whirl: a small whirlwind that wanders out in a loop and comes back. It never pulls seeds or coins. */
class WhiskWhirl extends Weapon {
  private whirls: Whirl[] = [];
  private seq = 0;
  private mixers: Phaser.GameObjects.Image[] = [];
  private splashT = 0.6;
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const p = this.w.player;
    if (this.evolved) {
      this.mixer(dt);
      return;
    }
    const r = 30 * (lv >= 2 ? 1.3 : 1) * s.area;
    const dmg = 9 * (lv >= 3 ? 1.5 : 1) * s.damage;
    const range = 165 * (lv >= 5 ? 1.3 : 1) * s.area;
    const T = (lv >= 5 ? 2.5 : 2.1) * s.dur;
    if (this.tick(dt, (lv >= 5 ? 2.7 : 2.9) * s.cooldown)) {
      const n = 1 + (lv >= 4 ? 1 : 0) + s.proj;
      const dir = this.aim(300);
      const base = Math.atan2(dir.y, dir.x);
      this.w.playSfx('whisk');
      for (let i = 0; i < n; i++) {
        const a = base + (i * Math.PI * 2) / n;
        const img = this.style(this.w.img('whirl', p.x, p.y, 21));
        this.whirls.push({ img, dx: Math.cos(a), dy: Math.sin(a), t: 0, turn: i % 2 ? -1 : 1, id: `wh${this.seq++ % 40}` });
      }
    }
    for (let i = this.whirls.length - 1; i >= 0; i--) {
      const wl = this.whirls[i];
      wl.t += dt * s.shot;
      const k = Math.min(1, wl.t / T);
      // Out along the aim and back, swinging wide to one side: a loop that ends at the bagel.
      const out = range * Math.sin(Math.PI * k);
      const side = range * 0.55 * Math.sin(Math.PI * 2 * k) * wl.turn;
      const x = p.x + wl.dx * out - wl.dy * side;
      const y = p.y + wl.dy * out + wl.dx * side;
      const grow = Math.min(1, k * 6, (1 - k) * 6);
      wl.img.setPosition(x, y).setRotation(wl.img.rotation - 13 * dt).setScale(wl.img.getData('base') * ((r * 2) / 64) * (0.4 + 0.6 * grow));
      this.trail(x, y, 0.3);
      this.w.query(x, y, r, (e) => {
        const d = Math.hypot(e.x - x, e.y - y) || 1;
        // A light sideways shove, the way a whirl would spin things round.
        this.strike(e, dmg, (-(e.y - y) / d) * 60, ((e.x - x) / d) * 60, wl.id, lv >= 5 ? 0.24 : 0.3);
      });
      if (k >= 1) {
        wl.img.destroy();
        this.whirls.splice(i, 1);
      }
    }
  }
  /** Stand Mixer: one big slow tornado circling you (Honey adds more), pulling light enemies in. */
  private mixer(dt: number): void {
    const s = this.w.stats;
    const p = this.w.player;
    if (this.whirls.length) {
      this.whirls.forEach((wl) => wl.img.destroy());
      this.whirls = [];
    }
    const tw = this.combo;
    const n = (tw ? TWIST.n : 1) + s.proj;
    if (this.mixers.length > n || (tw && this.mixers.length && !this.mixers[0].getData('foam'))) {
      this.mixers.forEach((m) => m.destroy());
      this.mixers = [];
    }
    // Cappuccino Twister: coffee-brown foam instead of cream.
    while (this.mixers.length < n) this.mixers.push((tw ? this.w.img('whirl', p.x, p.y, 21).setTint(0xd9a878).setData('foam', true) : this.style(this.w.img('whirl', p.x, p.y, 21))).setAlpha(0.9));
    const r = (tw ? TWIST.r : 78) * s.area;
    const dmg = (tw ? TWIST.dmg : 16) * s.damage;
    const pull = tw ? TWIST.pull : 620;
    const now = this.w.now;
    let splash = false;
    if (tw) {
      this.splashT -= dt;
      if (this.splashT <= 0) {
        this.splashT = TWIST.splashCd * s.cooldown;
        splash = true;
        this.w.playSfx('splash');
      }
    }
    this.w.playSfx('mixer'); // throttled to a low hum now and then
    for (let i = 0; i < n; i++) {
      const a = now * 0.85 * s.shot + (i / n) * Math.PI * 2;
      const d = (118 + 34 * Math.sin(now * 0.6 + i)) * s.area;
      const x = p.x + Math.cos(a) * d;
      const y = p.y + Math.sin(a) * d;
      this.mixers[i].setPosition(x, y).setRotation(-now * 9).setScale(this.mixers[i].getData('base') * ((r * 2) / 64));
      this.trail(x + (Math.random() - 0.5) * r, y + (Math.random() - 0.5) * r, 0.25);
      this.w.query(x, y, r * 1.9, (e) => {
        const dx = e.x - x;
        const dy = e.y - y;
        const ed = Math.hypot(dx, dy) || 1;
        // Pull toward the tornado: never bosses or heavy elites.
        if (!e.boss && !ENEMIES[e.kind].flat && e.mass < 5 && ed > 10) {
          e.kx -= ((dx / ed) * pull * dt) / e.mass;
          e.ky -= ((dy / ed) * pull * dt) / e.mass;
        }
        if (ed < r + e.radius) this.strike(e, dmg, 0, 0, `mix${i}`, 0.3);
      });
      if (splash) this.splash(x, y);
    }
  }
  /** Cappuccino Twister: scalding coffee thrown out all round a tornado. */
  private splash(x: number, y: number): void {
    const s = this.w.stats;
    const r = TWIST.splashR * s.area;
    this.w.query(x, y, r, (e) => {
      const a = Math.atan2(e.y - y, e.x - x);
      this.strike(e, TWIST.splash * s.damage, Math.cos(a) * 160, Math.sin(a) * 160, '', 0);
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      const dist = r * (0.6 + Math.random() * 0.4);
      const img = this.w.img('splash', x, y, 22).setTint(0xff9a4a);
      img.setScale(img.scaleX * (0.8 + Math.random() * 1.2));
      this.w.tweens.add({ targets: img, x: x + Math.cos(a) * dist, y: y + Math.sin(a) * dist, alpha: 0, duration: 260 + Math.random() * 120, ease: 'Cubic.Out', onComplete: () => img.destroy() });
    }
  }
  destroy(): void {
    this.whirls.forEach((wl) => wl.img.destroy());
    this.whirls = [];
    this.mixers.forEach((m) => m.destroy());
    this.mixers = [];
  }
}

interface Shock {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  t: number;
  hit: Set<Enemy>;
}

class WaffleStomp extends Weapon {
  private shocks: Shock[] = [];
  /** Seeded Waffle: the seed stream and the rings of seeds off each stamp. */
  private seeds = new Volley(this.w, 140);
  private seedT = 0.2;
  /** The enemy the seed stream last hit, and until when the mark holds. */
  private mark: Enemy | null = null;
  private markUntil = 0;
  update(dt: number): void {
    const s = this.w.stats;
    const lv = this.level;
    const ev = this.evolved;
    const p = this.w.player;
    if (this.combo) {
      this.seedT -= dt;
      if (this.seedT <= 0) {
        this.seedT = Math.max(0.05, SEEDW.seedCd * s.cooldown);
        const dir = this.aim(440);
        const a = Math.atan2(dir.y, dir.x) + (Math.random() - 0.5) * 0.14;
        this.seeds.fire('seed_fire', p.x, p.y, a, 480 * s.shot, SEEDW.seed, 3, 1.3, s.area);
        this.w.playSfx('shoot');
      }
      this.seeds.update(dt, 6 * s.area, (e, d, kx, ky) => {
        if (d === SEEDW.seed && e.hp > 0) {
          this.mark = e;
          this.markUntil = this.w.now + SEEDW.markFor;
        }
        this.strike(e, d * s.damage, kx, ky);
      });
    }
    if (this.tick(dt, (ev ? 3.2 : lv >= 5 ? 1.9 : 2.3) * s.cooldown)) {
      const r = (ev ? 140 : 70 * (lv >= 3 ? 1.25 : 1)) * s.area;
      const dmg = (ev ? 110 : 48 * (lv >= 2 ? 1.4 : 1)) * s.damage;
      this.stamp(p.x, p.y, r, dmg);
      if (lv >= 4 && !ev) {
        const e = this.w.nearest(p.x, p.y, 260);
        if (e && Math.hypot(e.x - p.x, e.y - p.y) > r * 0.8) this.stamp(e.x, e.y, r * 0.7, dmg);
      }
      if (ev) {
        const img = this.w.img('shock', p.x, p.y, 3);
        this.shocks.push({ img, x: p.x, y: p.y, t: 0, hit: new Set() });
      }
      if (this.combo) {
        this.ring(p.x, p.y);
        // The second stamp lands on whatever the seeds marked (it has to be alive, in reach and clear of the first).
        const m = this.mark;
        if (m && m.hp > 0 && this.w.now < this.markUntil && Math.hypot(m.x - p.x, m.y - p.y) < 480) {
          this.stamp(m.x, m.y, r * SEEDW.second, dmg * SEEDW.second);
          this.ring(m.x, m.y);
        }
        this.mark = null;
      }
      this.w.playSfx('stamp');
      this.w.shake(ev ? 140 : 70, ev ? 0.004 : 0.002);
    }
    // Belgian Slam: a ring rolls outward from the stamp.
    for (let i = this.shocks.length - 1; i >= 0; i--) {
      const sh = this.shocks[i];
      sh.t += dt;
      const k = Math.min(1, sh.t / 0.5);
      const r = (140 + 150 * k) * s.area;
      sh.img.setScale(sh.img.getData('base') * ((r * 2) / 128)).setAlpha(1 - k * 0.8);
      this.w.query(sh.x, sh.y, r, (e) => {
        if (sh.hit.has(e)) return;
        const dx = e.x - sh.x;
        const dy = e.y - sh.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < r - 24) return;
        sh.hit.add(e);
        this.strike(e, 40 * s.damage, (dx / d) * 260, (dy / d) * 260, '', 0);
      });
      if (k >= 1) {
        sh.img.destroy();
        this.shocks.splice(i, 1);
      }
    }
  }
  private stamp(x: number, y: number, r: number, dmg: number): void {
    const daze = this.level >= 5 || this.evolved;
    this.w.query(x, y, r, (e) => {
      const dx = e.x - x;
      const dy = e.y - y;
      const d = Math.hypot(dx, dy) || 1;
      this.strike(e, dmg, (dx / d) * 300, (dy / d) * 300, '', 0);
      if (daze) e.slowUntil = Math.max(e.slowUntil, this.w.now + 0.8);
    });
    const img = this.w.img('stamp', x, y, 3);
    if (this.look === 1) img.setTint(0xffe28a);
    const sc = img.getData('base') * ((r * 2) / 128);
    img.setScale(sc * 1.25).setAlpha(0.95);
    this.w.tweens.add({ targets: img, scale: sc, duration: 90, ease: 'Quad.In' });
    this.w.tweens.add({ targets: img, alpha: 0, delay: 200, duration: 260, onComplete: () => img.destroy() });
  }
  /** Seeded Waffle: a ring of piercing seeds out of a stamp. */
  private ring(x: number, y: number): void {
    const s = this.w.stats;
    const off = Math.random() * Math.PI * 2;
    for (let i = 0; i < SEEDW.ring; i++) this.seeds.fire('seed_fire', x, y, off + (i / SEEDW.ring) * Math.PI * 2, 420 * s.shot, SEEDW.ringDmg, 4, 0.8, 1.2 * s.area);
  }
  destroy(): void {
    this.shocks.forEach((s) => s.img.destroy());
    this.shocks = [];
    this.seeds.destroy();
    this.mark = null;
  }
}

export function createWeapon(w: World, id: WeaponId): Weapon {
  switch (id) {
    case 'sesame':
      return new SesameShot(w, id);
    case 'storm':
      return new SeedStorm(w, id);
    case 'puddle':
      return new CreamPuddle(w, id);
    case 'lox':
      return new LoxBoomerang(w, id);
    case 'coffee':
      return new CoffeeSplash(w, id);
    case 'pin':
      return new RollingPinW(w, id);
    case 'knife':
      return new ButterKnife(w, id);
    case 'jar':
      return new JamJar(w, id);
    case 'toastpop':
      return new ToasterPop(w, id);
    case 'iron':
      return new WaffleStomp(w, id);
    case 'cutter':
      return new PizzaCutter(w, id);
    case 'whisk':
      return new WhiskWhirl(w, id);
  }
}
