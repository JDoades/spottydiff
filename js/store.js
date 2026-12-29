// Saving. Everything lives in localStorage on the device.
const PRE = 'spotty:';
const memory = {};
export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PRE + key);
    return raw == null ? memory[key] ?? fallback : JSON.parse(raw);
  } catch { return memory[key] ?? fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(PRE + key, JSON.stringify(value)); return true; }
  catch { memory[key] = value; return false; }
}
const KEYS = ['settings', 'games', 'records', 'daily', 'badges', 'prefs', 'replays', 'coach', 'bosses', 'ghosts'];
export const exportAll = () => ({ app: 'spottydiff', v: 1, data: Object.fromEntries(KEYS.map((k) => [k, load(k, null)])) });
export function importAll(obj) {
  if (obj?.app !== 'spottydiff' || !obj.data || typeof obj.data !== 'object') return false;
  for (const k of KEYS) if (obj.data[k] != null) save(k, obj.data[k]);
  return true;
}
export function wipe() {
  for (const k of [...KEYS, 'installAsked']) { delete memory[k]; try { localStorage.removeItem(PRE + k); } catch {} }
}
export const DEFAULTS = {
  timer: false, limit: 0, left: true, awake: true, haptics: true, sounds: true,
  theme: 'auto', accent: 'sun', motion: true, ghost: true, confetti: 'spots', marks: 'spots',
};
