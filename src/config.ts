// Render scale: the canvas is drawn at device pixels so text and shapes stay sharp on retina phones.
// World and UI code work in CSS pixels; the world camera zooms by S and UI sizes are multiplied by S.
export const S = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);

/** Extra world-camera zoom so characters read bigger on a phone (the owner asked for +20%). */
export const ZOOM = 1.2;

/** Titan One (open license, bundled in src/assets) for every word in the game; the rest are fallbacks for symbols it lacks. */
export const FONT = '"Titan One", "Trebuchet MS", "Arial Rounded MT Bold", system-ui, sans-serif';

/** The game's version, from package.json. */
export const VERSION: string = __APP_VERSION__;
/** The zip build (`npm run build:zip`): the game packed to run inside a game-hosting site's frame. */
export const ZIP = import.meta.env.MODE === 'zip';

export const COLORS = {
  bg: 0x2b2118,
  panel: 0x3d2e22,
  panelLight: 0x56412f,
  cream: 0xfff3dc,
  gold: 0xf2b84b,
  red: 0xe0533d,
  green: 0x7fbf4d,
  xp: 0x6cc7f0,
  dim: 0x000000,
};

export const CSS = {
  cream: '#fff3dc',
  gold: '#f2b84b',
  red: '#e0533d',
  muted: '#c9b49a',
  dark: '#2b2118',
};

/** Safe-area insets in CSS px (notch / home indicator). */
export function safeInsets(): { top: number; bottom: number } {
  // Asked for every frame by the HUD, so the measured value is kept for a second at a time.
  const now = performance.now();
  if (insets && now - insetsAt < 1000) return insets;
  const el = document.getElementById('safe');
  if (!el) return { top: 0, bottom: 0 };
  const cs = getComputedStyle(el);
  insets = { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 };
  insetsAt = now;
  return insets;
}
let insets: { top: number; bottom: number } | null = null;
let insetsAt = 0;
if (typeof window !== 'undefined') window.addEventListener('resize', () => (insets = null));

/** Debug flags from the URL, e.g. ?speed=4&god for testing. */
const params = new URLSearchParams(window.location.search);
export const DEBUG = {
  speed: Math.max(1, Math.min(20, Number(params.get('speed')) || 1)),
  god: params.has('god'),
  start: Number(params.get('t')) || 0,
  /** Bots tuning the stage dials: `?hurt=1.4&tough=1.2` replace the stage's own `hurt` and `tough` for that page. */
  hurt: Number(params.get('hurt')) || 0,
  tough: Number(params.get('tough')) || 0,
};

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
