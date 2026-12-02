import Phaser from 'phaser';
import type { StageDef } from './data';
import { S } from './config';
import { COUNTER_PROPS, FREEZER_PROPS, OVEN_PROPS, drawButcherBlock, drawFreezerFloor, drawOvenFloor, drawStageThumb } from './floors';
import { ICONS, UI_ICONS, ctex, drawBasket, drawGoldToaster, drawStickyBun, drawCoin, drawDrop, drawFlake, drawGem, drawHeal, drawLox, drawLoxStorm, drawMine, drawPin, drawPuddle, drawSesame, drawToast, drawAnt, drawBagel, drawCroissant, drawCrumb, drawElite, drawKnife, drawMold, drawToaster, drawFrostCrumb, drawIceCube, drawPeaPod, drawPopsicle, drawSprinkleFlake, drawPea, drawWarmMug, drawIcePatch, drawTwinkle, drawScoop, drawMeltPuddle, drawFrostedCroissant, drawTyrantJr, drawWaffle, drawFreezerBurn, drawIcicle, drawPizzaSlice, drawButterKnife, drawJamJar, drawPlayerToast, drawJamPool, drawStamp, drawShock, drawStar4, drawStreak, drawChip, drawHitRing, drawEmberCrumb, drawBurntToast, drawHotSauce, drawSauceShot, drawPopcorn, drawPopBit, drawTot, drawRackPost, drawEmberSpark, drawGreaseSpot, drawSlick, drawFlame, drawMoltenMuffin, drawFreezerBurnt, drawFlapjack, drawPancakeShot, drawFireball, drawBroiler, relight, type BagelLook } from './art';
import { UTENSIL_ICONS, drawCutter, drawSaucePool, drawWhirl } from './utensils';
import { COMBO_ICONS, drawFirePool } from './comboart';
import { BIN_PROPS, drawBinFloor, drawCreep, drawCrumbShot, drawDarkness, drawFallingCrumb, drawKing, drawKnight, drawPuffSpore, drawShard, drawStaleCrumb } from './breadbin';
import { PANTRY_PROPS, drawBroilerJr, drawBubble, drawDoughBall, drawDoughShot, drawDoughWall, drawDustBunny, drawFlourCloud, drawFlourSack, drawKnot, drawMoldyLoaf, drawMotherDough, drawPantryFloor, drawPeaCan, drawPepperShaker, drawPepperShot, drawRollingCan, drawShelf, drawSmallMuffin, drawSpore, drawSugarCube, drawTangle } from './pantry';

type G = Phaser.GameObjects.Graphics;

// Every texture is drawn at S× resolution; sprites using them are scaled by 1/S in the world.
function tex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (g: G) => void): void {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.setScale(S);
  draw(g);
  g.generateTexture(key, Math.ceil(w * S), Math.ceil(h * S));
  g.destroy();
}

const golden = { base: '#e3a24c', crust: '#b0642a', hi: '#f8d38c' };
/** How each bagel is drawn, by texture key. */
const BAGEL_LOOKS: Record<string, BagelLook> = {
  bagel_plain: golden,
  bagel_everything: { ...golden, seeds: ['#2a1f1a', '#fbf3dc', '#6b4422', '#f0dca2'], seedCount: 34 },
  bagel_poppy: { ...golden, seeds: ['#1b1f2e', '#323a55'], seedCount: 80, seedSize: 0.75 },
  bagel_cinnamon: { base: '#a8652f', crust: '#6e3a19', hi: '#d9a068', swirl: '#5a2c12', seeds: ['#3d1f2b', '#5e2c40'], seedCount: 10, seedSize: 1.6 },
  bagel_pumpernickel: { base: '#5a3622', crust: '#2a160c', hi: '#8f6146' },
  bagel_blueberry: { base: '#9d8fcf', crust: '#4f3f86', hi: '#d3c9f2', seeds: ['#2b2766', '#3d3a92', '#252050'], seedCount: 16, seedSize: 1.7 },
  bagel_asiago: { ...golden, seeds: ['#ffdc73', '#f2c048', '#c9862a'], seedCount: 12, seedSize: 2.2 },
  bagel_jalapeno: { base: '#e8a94a', crust: '#a9622a', hi: '#f9d585', seeds: ['#3f8f2a', '#ffb52e', '#2c6b1c', '#ffcf4a'], seedCount: 16, seedSize: 2.1 },
  bagel_garlic: { base: '#f0dfbd', crust: '#c2a070', hi: '#fff8e6', seeds: ['#fffbea', '#e3cb8e', '#b48cc2', '#d9c7e6'], seedCount: 18, seedSize: 2 },
  bagel_pretzel: { base: '#b5672b', crust: '#6e3a14', hi: '#e2a05c', seeds: ['#ffffff', '#f4efe6', '#e9e2d4'], seedCount: 15, seedSize: 1.9 },
  bagel_rainbow: { ...golden, icing: '#f9c6dc', seeds: ['#e0533d', '#f2b84b', '#ffe45c', '#7fbf4d', '#5aa9e6', '#a77ee0'], seedCount: 34, seedSize: 1.3, sprinkles: true },
  bagel_onion: { ...golden, seeds: ['#f6e6b6', '#8a5a2a', '#dcbb72'], seedCount: 26, seedSize: 1.45 },
};

/** The large (160px) picture of one bagel, for the menu's hero bagel and the results screen. Drawn the first time it's shown. */
export function bigBagel(scene: Phaser.Scene, key: string, eyes = true): string {
  const look = BAGEL_LOOKS[key] ?? BAGEL_LOOKS.bagel_plain;
  const name = `${key}_big${eyes ? '' : 'body'}`;
  ctex(scene, name, 160, 160, (c) => {
    c.save();
    c.translate(80, 80);
    c.scale(4, 4);
    drawBagel(c, 0, 0, 15.5, look, eyes);
    c.restore();
    relight(c, 160, 160);
  });
  return name;
}

/** The small (40px) bagel with no eyes and the upgraded lighting: the one that runs around, with a `Face` on top. */
export function bodyBagel(scene: Phaser.Scene, key: string): string {
  const look = BAGEL_LOOKS[key] ?? BAGEL_LOOKS.bagel_plain;
  ctex(scene, `${key}_body`, 40, 40, (c) => {
    drawBagel(c, 20, 20, 15.5, look, false);
    relight(c, 40, 40);
  });
  return `${key}_body`;
}

/** One bagel drawn `size` px across, for the title screen's giant bagel. The caller removes it when done. */
export function giantBagel(scene: Phaser.Scene, key: string, size: number, eyes = true): string {
  const look = BAGEL_LOOKS[key] ?? BAGEL_LOOKS.bagel_plain;
  const name = `${key}_giant`;
  if (scene.textures.exists(name)) scene.textures.remove(name);
  ctex(scene, name, size, size, (c) => {
    c.save();
    c.translate(size / 2, size / 2);
    c.scale(size / 40, size / 40);
    drawBagel(c, 0, 0, 15.5, look, eyes);
    c.restore();
    relight(c, size, size);
  });
  return name;
}

/** A crumb gone grey and stale, for the title screen. */
export function staleCrumb(scene: Phaser.Scene): string {
  ctex(scene, 'stale_crumb', 24, 24, (c) => {
    drawCrumb(c, 12, 12, 10);
    // Drain the color inside the crumb's own shape, then lift it a little so it reads as grey, not dark.
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(150,146,140,0.62)';
    c.fillRect(0, 0, 24, 24);
    c.globalCompositeOperation = 'source-over';
  });
  return 'stale_crumb';
}

/** A texture with the upgraded lighting on top (enemies, bosses and pickups; never the XP seeds or flat floor art). */
function lit(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): void {
  ctex(scene, key, w, h, (c) => {
    c.save();
    draw(c);
    c.restore();
    relight(c, w, h);
  });
}

/**
 * Art is drawn the first time it's needed, so opening the game only draws what the menu shows:
 * `makeTextures` (menus and runs), `makeEnemyTextures` (runs and the Cookbook's Enemies tab) and
 * `makeRunTextures` (a run on one stage: its floor and props, plus weapons, shots and hazards).
 * Every call is safe to repeat: a texture that already exists is skipped.
 */
export function makeTextures(scene: Phaser.Scene): void {
  // Bagels (Chunky Cartoon, drawn in art.ts)
  for (const [key, look] of Object.entries(BAGEL_LOOKS)) ctex(scene, key, 40, 40, (c) => drawBagel(c, 20, 20, 15.5, look));
  // The Bakery's floor (256 × 256, seamless) is also the background of the menus.
  ctex(scene, 'floor_stage1', 256, 256, (c) => drawButcherBlock(c, 256));
  // Stage pictures for the stage cards (big) and the menu's stage button (small).
  for (const id of ['stage1', 'stage2', 'stage3', 'stage4', 'stage5']) {
    ctex(scene, `thumb_${id}`, 120, 76, (c) => drawStageThumb(c, id, 120, 76));
    ctex(scene, `thumb_${id}_sm`, 40, 30, (c) => drawStageThumb(c, id, 40, 30));
  }
  // The Stale Crumb is also the kill counter's icon.
  lit(scene, 'en_crumb', 24, 24, (c) => drawCrumb(c, 12, 12, 10));
  // Pickups: bright and glowing so they never read as enemies.
  ctex(scene, 'gem1', 16, 16, (c) => drawGem(c, 16, 8, '#45d9f3', '#e6fbff', '#1b6f86'));
  ctex(scene, 'gem2', 16, 16, (c) => drawGem(c, 16, 10, '#7dff8a', '#efffef', '#22813a'));
  ctex(scene, 'gem3', 16, 16, (c) => drawGem(c, 16, 12.5, '#ff6bd5', '#ffe6f8', '#8f2a78'));
  lit(scene, 'coin', 14, 14, (c) => drawCoin(c, 14));
  lit(scene, 'heal', 18, 18, (c) => drawHeal(c, 18));
  lit(scene, 'chest', 30, 26, (c) => drawBasket(c, 30, 26));
  lit(scene, 'goldchest', 30, 28, (c) => drawGoldToaster(c, 30, 28));
  lit(scene, 'bun', 38, 38, (c) => drawStickyBun(c, 38));
  lit(scene, 'mug', 36, 36, (c) => drawWarmMug(c, 36));
  tex(scene, 'dot', 8, 8, (g) => {
    g.fillStyle(0xffffff).fillCircle(4, 4, 4);
  });
  tex(scene, 'frost_ring', 64, 64, (g) => {
    g.fillStyle(0x6cc7f0, 0.25).fillCircle(32, 32, 31);
    g.lineStyle(3, 0xffffff, 0.95).strokeCircle(32, 32, 30);
  });
  tex(scene, 'ring', 64, 64, (g) => {
    g.fillStyle(0xff3b1f, 0.18).fillCircle(32, 32, 31);
    g.lineStyle(2.5, 0xff3b1f, 0.9).strokeCircle(32, 32, 30);
  });

  // Upgrade icons (36×36)
  for (const [key, draw] of Object.entries(ICONS)) ctex(scene, key, 36, 36, draw);
  for (const [key, draw] of Object.entries(UI_ICONS)) ctex(scene, key, 36, 36, draw);
  for (const [key, draw] of Object.entries({ ...UTENSIL_ICONS, ...COMBO_ICONS })) ctex(scene, key, 36, 36, draw);
}

/** Every enemy's picture, all stages (they are small). */
export function makeEnemyTextures(scene: Phaser.Scene): void {
  // Enemies: dark bodies with red eyes so they never read as loot.
  lit(scene, 'en_crumb', 24, 24, (c) => drawCrumb(c, 12, 12, 10));
  lit(scene, 'en_mold', 32, 32, (c) => drawMold(c, 16, 16, 14));
  lit(scene, 'en_moldling', 22, 22, (c) => drawMold(c, 11, 11, 9.5));
  lit(scene, 'en_elite', 64, 64, (c) => drawElite(c, 32, 33, 27));
  lit(scene, 'en_knife', 40, 14, (c) => drawKnife(c, 14));
  lit(scene, 'en_ant', 20, 14, (c) => drawAnt(c, 14));
  lit(scene, 'en_croissant', 72, 56, (c) => drawCroissant(c));
  lit(scene, 'en_toaster', 84, 76, (c) => drawToaster(c));
  // Freezer enemies
  lit(scene, 'en_fcrumb', 24, 26, (c) => drawFrostCrumb(c, 12, 14, 10));
  lit(scene, 'en_icecube', 30, 30, (c) => drawIceCube(c, 15, 15, 12.5));
  lit(scene, 'en_peapod', 30, 26, (c) => drawPeaPod(c, 14, 14, 11.5));
  lit(scene, 'en_popsicle', 26, 36, (c) => drawPopsicle(c, 26, 36));
  lit(scene, 'en_pophalf', 20, 22, (c) => drawPopsicle(c, 20, 22, 1));
  lit(scene, 'en_fmold', 40, 40, (c) => drawMold(c, 20, 20, 17, { body: '#8fbfae', dark: '#4f8473', hi: '#d6f1ea' }));
  lit(scene, 'en_fmoldling', 24, 24, (c) => drawMold(c, 12, 12, 10, { body: '#8fbfae', dark: '#4f8473', hi: '#d6f1ea' }));
  lit(scene, 'en_sprinkle', 18, 18, (c) => drawSprinkleFlake(c, 18));
  lit(scene, 'en_scoop', 64, 62, (c) => drawScoop(c, 32, 30, 28));
  lit(scene, 'en_fcroissant', 62, 48, (c) => drawFrostedCroissant(c, 62, 48));
  lit(scene, 'en_tyrantjr', 56, 51, (c) => drawTyrantJr(c, 56, 51));
  lit(scene, 'en_waffle', 72, 72, (c) => drawWaffle(c, 72));
  lit(scene, 'en_wafflesq', 26, 26, (c) => drawWaffle(c, 26, true));
  lit(scene, 'en_fburn', 104, 104, (c) => drawFreezerBurn(c, 104));
  ctex(scene, 'melt', 64, 42, (c) => drawMeltPuddle(c, 64, 42));
  // Toaster Oven enemies and hazards
  lit(scene, 'en_ember', 26, 26, (c) => drawEmberCrumb(c, 13, 13, 10));
  lit(scene, 'en_btoast', 30, 38, (c) => {
    c.translate(0, 6);
    drawBurntToast(c, 30, 32);
  });
  lit(scene, 'en_hotsauce', 24, 34, (c) => drawHotSauce(c, 24, 34));
  lit(scene, 'en_popcorn', 30, 30, (c) => drawPopcorn(c, 30, 30));
  lit(scene, 'en_popbit', 18, 18, (c) => drawPopBit(c, 18));
  lit(scene, 'en_tot', 30, 27, (c) => drawTot(c, 30, 27));
  lit(scene, 'en_mscoop', 32, 32, (c) => drawScoop(c, 16, 15, 13.5));
  ctex(scene, 'post', 40, 40, (c) => drawRackPost(c, 40));
  ctex(scene, 'ember', 16, 22, (c) => drawEmberSpark(c, 16, 22));
  ctex(scene, 'grease', 48, 48, (c) => drawGreaseSpot(c, 48));
  ctex(scene, 'flame', 12, 16, (c) => drawFlame(c, 12, 16));
  lit(scene, 'en_muffin', 60, 60, (c) => drawMoltenMuffin(c, 60));
  lit(scene, 'en_fburnt', 64, 64, (c) => drawFreezerBurnt(c, 64));
  // Flapjack Stack: one texture per number of pancakes left (5 down to 1).
  for (let n = 1; n <= 5; n++) lit(scene, `en_flap${n}`, 72, 80, (c) => drawFlapjack(c, 72, 80, n));
  lit(scene, 'en_broiler', 112, 96, (c) => drawBroiler(c, 112, 96));
  // Pantry enemies
  lit(scene, 'en_dustbunny', 26, 26, (c) => drawDustBunny(c, 26));
  lit(scene, 'en_peacan', 30, 34, (c) => drawPeaCan(c, 30, 34));
  lit(scene, 'en_pepper', 26, 34, (c) => drawPepperShaker(c, 26, 34));
  lit(scene, 'en_sugarcube', 30, 30, (c) => drawSugarCube(c, 30));
  lit(scene, 'en_crystal', 18, 18, (c) => drawSugarCube(c, 18, true));
  lit(scene, 'en_pmuffin', 36, 36, (c) => drawSmallMuffin(c, 36));
  lit(scene, 'en_spore', 22, 22, (c) => drawSpore(c, 22));
  lit(scene, 'en_loaf', 64, 58, (c) => drawMoldyLoaf(c, 64, 58));
  lit(scene, 'en_broilerjr', 66, 57, (c) => drawBroilerJr(c, 66, 57));
  lit(scene, 'en_tangle', 78, 74, (c) => drawTangle(c, 78, 74));
  lit(scene, 'en_mdough', 112, 112, (c) => drawMotherDough(c, 112, 112, false));
  lit(scene, 'en_mdough2', 132, 132, (c) => drawMotherDough(c, 132, 132, true));
  lit(scene, 'en_doughball', 26, 26, (c) => drawDoughBall(c, 26));
  // Bread Bin enemies
  lit(scene, 'en_stalecrumb', 24, 24, (c) => drawStaleCrumb(c, 24));
  lit(scene, 'en_bspore', 26, 26, (c) => drawPuffSpore(c, 26));
  lit(scene, 'en_knight_s', 34, 36, (c) => drawKnight(c, 34, 36, true));
  lit(scene, 'en_knight', 34, 36, (c) => drawKnight(c, 34, 36, false));
  lit(scene, 'en_tanglejr', 66, 62, (c) => drawTangle(c, 66, 62));
  lit(scene, 'en_mdoughjr', 86, 86, (c) => drawMotherDough(c, 86, 86, false));
  for (let i = 0; i < 3; i++) lit(scene, `en_king${i ? i + 1 : ''}`, 120, 120, (c) => drawKing(c, 120, 120, i));

}

/** Everything a run needs on top of the menu's art: the stage's own floor, props and big hazard pictures, then weapons, enemies and shots. */
export function makeRunTextures(scene: Phaser.Scene, stage: StageDef): void {
  makeTextures(scene);
  if (stage.floor === 'floor_stage2') ctex(scene, 'floor_stage2', 256, 256, (c) => drawFreezerFloor(c, 256));
  if (stage.floor === 'floor_stage3') ctex(scene, 'floor_stage3', 256, 256, (c) => drawOvenFloor(c, 256));
  if (stage.floor === 'floor_stage4') ctex(scene, 'floor_stage4', 256, 256, (c) => drawPantryFloor(c, 256));
  if (stage.shelves) {
    for (let v = 0; v < 3; v++) {
      ctex(scene, `shelf_h${v}`, 184, 56, (c) => drawShelf(c, 176, 40, true, v + 1));
      ctex(scene, `shelf_v${v}`, 48, 190, (c) => drawShelf(c, 176, 40, false, v + 4));
    }
    ctex(scene, 'can', 44, 44, (c) => drawRollingCan(c, 44));
    ctex(scene, 'floursack', 36, 40, (c) => drawFlourSack(c, 36, 40));
    ctex(scene, 'flourcloud', 128, 128, (c) => drawFlourCloud(c, 128));
    ctex(scene, 'knot_h', 132, 44, (c) => drawKnot(c, 132, 44));
    ctex(scene, 'knot_v', 44, 132, (c) => drawKnot(c, 44, 132));
    ctex(scene, 'dough_h', 148, 44, (c) => drawDoughWall(c, 148, 44));
    ctex(scene, 'dough_v', 44, 148, (c) => drawDoughWall(c, 44, 148));
  }
  if (stage.floor === 'floor_stage5') ctex(scene, 'floor_stage5', 256, 256, (c) => drawBinFloor(c, 256));
  if (stage.creep) ctex(scene, 'creep', 160, 160, (c) => drawCreep(c, 160));
  if (stage.crumbs) ctex(scene, 'fallcrumb', 56, 56, (c) => drawFallingCrumb(c, 56));
  if (stage.dark) {
    ctex(scene, 'darkness', 128, 128, (c) => drawDarkness(c, 128));
    ctex(scene, 'darkness2', 128, 128, (c) => drawDarkness(c, 128, true));
  }
  // Props, scattered over the floor by GameScene.
  const props = stage.props === 'freezer' ? FREEZER_PROPS : stage.props === 'oven' ? OVEN_PROPS : stage.props === 'pantry' ? PANTRY_PROPS : stage.props === 'bin' ? BIN_PROPS : COUNTER_PROPS;
  for (const p of props) ctex(scene, p.key, p.w, p.h, (c) => p.draw(c, p.w, p.h));
  if (stage.ice) {
    ctex(scene, 'ice_patch', 200, 120, (c) => drawIcePatch(c, 200, 120));
    ctex(scene, 'twinkle', 12, 12, (c) => drawTwinkle(c, 12));
  }
  if (stage.grease) ctex(scene, 'slick', 120, 80, (c) => drawSlick(c, 120, 80));
  ctex(scene, 'mine', 10, 10, (c) => drawMine(c, 10));
  // Screen edges: a soft frame that the stage tints (warm or cold), and the red glow at low health.
  ctex(scene, 'vignette', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 14, 32, 32, 46);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,1)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  // A soft speck for the air: flour dust, frost and rising heat.
  ctex(scene, 'mote', 12, 12, (c) => {
    const g = c.createRadialGradient(6, 6, 0, 6, 6, 6);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 12, 12);
  });
  makeEnemyTextures(scene);
  // Player projectiles
  ctex(scene, 'seed', 10, 10, (c) => drawSesame(c, 5, 5, 3.9, 2.5));
  ctex(scene, 'seed_fire', 14, 14, (c) => drawSesame(c, 7, 7, 4.6, 3, true));
  ctex(scene, 'orb', 16, 16, (c) => drawSesame(c, 8, 8, 6, 3.6));
  ctex(scene, 'puddle', 128, 128, (c) => drawPuddle(c, 128));
  ctex(scene, 'loxstorm', 128, 128, (c) => drawLoxStorm(c, 128));
  ctex(scene, 'lox', 30, 18, (c) => drawLox(c, 30, 18));
  ctex(scene, 'pin', 56, 16, (c) => drawPin(c, 56, 16));
  ctex(scene, 'knife_w', 32, 10, (c) => drawButterKnife(c, 32, 10));
  ctex(scene, 'jar', 16, 20, (c) => drawJamJar(c, 16, 20));
  ctex(scene, 'ptoast', 18, 18, (c) => drawPlayerToast(c, 18));
  ctex(scene, 'jam_pool', 128, 128, (c) => drawJamPool(c, 128));
  ctex(scene, 'cutter_w', 30, 30, (c) => drawCutter(c, 30));
  ctex(scene, 'whirl', 64, 64, (c) => drawWhirl(c, 64));
  ctex(scene, 'sauce_pool', 128, 128, (c) => drawSaucePool(c, 128));
  ctex(scene, 'fire_pool', 128, 128, (c) => drawFirePool(c, 128));
  ctex(scene, 'stamp', 128, 128, (c) => drawStamp(c, 128));
  ctex(scene, 'shock', 128, 128, (c) => drawShock(c, 128));
  ctex(scene, 'star4', 12, 12, (c) => drawStar4(c, 12));
  ctex(scene, 'streak', 18, 4, (c) => drawStreak(c, 18, 4));
  ctex(scene, 'chip', 7, 5, (c) => drawChip(c, 7, 5));
  ctex(scene, 'hitring', 40, 40, (c) => drawHitRing(c, 40));
  ctex(scene, 'splash', 8, 8, (c) => drawDrop(c, 4, 4, 3, '#5e3317', '#b8763a'));

  // Enemy projectiles
  ctex(scene, 'flake', 12, 12, (c) => drawFlake(c, 12));
  ctex(scene, 'toast', 18, 18, (c) => drawToast(c, 18));
  ctex(scene, 'pea', 16, 16, (c) => drawPea(c, 16));
  ctex(scene, 'icicle', 30, 11, (c) => drawIcicle(c, 30, 11));
  ctex(scene, 'slice', 20, 20, (c) => drawPizzaSlice(c, 20));
  ctex(scene, 'sauce', 16, 16, (c) => drawSauceShot(c, 16));
  ctex(scene, 'pancake', 20, 20, (c) => drawPancakeShot(c, 20));
  ctex(scene, 'fireball', 16, 16, (c) => drawFireball(c, 16));
  ctex(scene, 'peppershot', 10, 10, (c) => drawPepperShot(c, 10));
  ctex(scene, 'doughshot', 18, 18, (c) => drawDoughShot(c, 18));
  ctex(scene, 'bubble', 40, 40, (c) => drawBubble(c, 40));
  ctex(scene, 'crumbshot', 14, 14, (c) => drawCrumbShot(c, 14));
  ctex(scene, 'shard', 30, 12, (c) => drawShard(c, 30, 12));

}
