// Everything drawn for the four secret combos added in 1.0: their icons and Everything Roll's line of fire.
import { ICONS, drawButterKnife, drawSesame, ink, linear, radial, rrect, type Ctx } from './art';
import { drawCutter, drawWhirl } from './utensils';

const TAU = Math.PI * 2;

/** A lick of fire on the floor behind an Everything Roll pin (128 × 128, scaled to size). Orange, never blue or green. */
export function drawFirePool(c: Ctx, s: number): void {
  const m = s / 2;
  c.beginPath();
  c.arc(m, m, m - 2, 0, TAU);
  c.fillStyle = radial(c, m, m, m, [[0, 'rgba(255,226,120,0.85)'], [0.5, 'rgba(255,140,40,0.7)'], [1, 'rgba(200,60,16,0.45)']]);
  c.fill();
  c.lineWidth = 5;
  c.strokeStyle = 'rgba(120,36,10,0.6)';
  c.stroke();
  // Three little flame tongues.
  for (const [x, y, r] of [[0.36, 0.42, 0.16], [0.6, 0.36, 0.13], [0.52, 0.64, 0.14]]) {
    c.beginPath();
    c.ellipse(s * x, s * y, s * r * 0.6, s * r, 0, 0, TAU);
    c.fillStyle = 'rgba(255,246,200,0.75)';
    c.fill();
  }
}

/** A small flame (about 2r tall) with an ink outline. */
function flame(c: Ctx, x: number, y: number, r: number): void {
  c.beginPath();
  c.moveTo(x, y - r * 1.5);
  c.quadraticCurveTo(x + r * 1.2, y - r * 0.2, x + r * 0.8, y + r * 0.7);
  c.quadraticCurveTo(x, y + r * 1.4, x - r * 0.8, y + r * 0.7);
  c.quadraticCurveTo(x - r * 1.2, y - r * 0.2, x, y - r * 1.5);
  c.closePath();
  c.fillStyle = radial(c, x, y + r * 0.3, r * 1.4, [[0, '#fff2a8'], [0.5, '#ff9a2a'], [1, '#e0481c']]);
  c.fill();
  ink(c, 1.6);
}

/** Icons (36 × 36) for the pause screen, the HUD, the Secrets page and the Cookbook. */
export const COMBO_ICONS: Record<string, (c: Ctx) => void> = {
  // A phone with the game's icon on it (Settings, Help: how to add the game to the home screen).
  ic_home: (c) => {
    rrect(c, 9, 3, 18, 30, 4);
    c.fillStyle = linear(c, 0, 3, 0, 33, [[0, '#6a5a4c'], [1, '#3a2c22']]);
    c.fill();
    ink(c, 2);
    rrect(c, 11.5, 6.5, 13, 21, 2);
    c.fillStyle = '#fff3dc';
    c.fill();
    c.beginPath();
    c.arc(18, 15, 4.6, 0, TAU);
    c.fillStyle = '#e3a24c';
    c.fill();
    ink(c, 1.4);
    c.beginPath();
    c.arc(18, 15, 1.5, 0, TAU);
    c.fillStyle = '#fff3dc';
    c.fill();
    ink(c, 1.1);
    c.fillStyle = '#f2b84b';
    for (const x of [13.5, 18, 22.5]) c.fillRect(x - 1.4, 22.5, 2.8, 2.8);
  },
  // From Scratch: a floury handprint of a badge, a white star on a wooden disc.
  ic_scratch: (c) => {
    c.beginPath();
    c.arc(18, 18, 14, 0, TAU);
    c.fillStyle = radial(c, 14, 13, 16, [[0, '#d9a86a'], [1, '#8a5a2a']]);
    c.fill();
    ink(c, 2);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const r = i % 2 ? 4.6 : 10.5;
      c.lineTo(18 + Math.cos(a) * r, 18 + Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = '#fffaf0';
    c.fill();
    ink(c, 1.5);
  },
  // Everything Roll: the rolling pin with flaming seeds on it.
  ic_evroll: (c) => {
    ICONS.ic_pin(c);
    flame(c, 9, 12, 4.2);
    flame(c, 27, 25, 4.2);
    drawSesame(c, 18, 9, 4.4, 2.9, true);
    drawSesame(c, 20, 28, 4.4, 2.9, true);
  },
  // Cappuccino Twister: a coffee-coloured whirl with foam on top and a splash.
  ic_twister: (c) => {
    c.beginPath();
    c.arc(18, 18, 15, 0, TAU);
    c.fillStyle = radial(c, 14, 13, 17, [[0, '#d9a878'], [1, '#7a4a22']]);
    c.fill();
    ink(c, 2);
    c.save();
    c.translate(2, 2);
    drawWhirl(c, 32);
    c.restore();
    c.fillStyle = '#fff6e0';
    for (const [x, y, r] of [[29, 8, 2.6], [6, 28, 2.2], [31, 27, 1.8]]) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
      ink(c, 1.3);
    }
  },
  // Slice and Dice: the cutter's wheel with two knives flying off it.
  ic_slicedice: (c) => {
    for (const [x, y, a] of [[19, 9, -0.5], [20, 27, 0.5]] as const) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.translate(-8, -4);
      drawButterKnife(c, 24, 8);
      c.restore();
    }
    c.save();
    c.translate(1, 7);
    drawCutter(c, 22);
    c.restore();
  },
  // Seeded Waffle: the waffle stamp with a ring of flaming seeds round it.
  ic_seedwaffle: (c) => {
    c.save();
    c.translate(18, 18);
    c.scale(0.72, 0.72);
    c.translate(-18, -18);
    ICONS.ic_iron(c);
    c.restore();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      c.save();
      c.translate(18 + Math.cos(a) * 14.5, 18 + Math.sin(a) * 14.5);
      c.rotate(a);
      drawSesame(c, 0, 0, 3.8, 2.4, true);
      c.restore();
    }
  },
};
