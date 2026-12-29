// The weekly boss: one very hard picture that arrives every Sunday, the same
// for everyone, from somebody who's been messing about with it.
import { editionOn, sceneFor, sceneNames, dogScenes } from './engine.js';

const BOSSES = [['The Sly Fox', '🦊'], ['The Midnight Raccoon', '🦝'], ['Count Switcheroo', '🧛'], ['The Meddling Wizard', '🧙'],
  ['The Cheeky Monkey', '🐵'], ['The Eight-Armed Bandit', '🐙'], ['The Poltergeist', '👻'], ['The Light-Fingered Parrot', '🦜']];
const TYPES = ['classic', 'mirror', 'dog', 'classic', 'torch'];
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The date of the Sunday that started this week, by the player's own clock. */
export const bossDay = (now = new Date()) => key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()));
/** Who it is that week, and their picture. Always the same for the same Sunday. */
export function bossOf(k) {
  const [y, m, d] = k.split('-').map(Number), week = Math.floor(Date.UTC(y, m - 1, d) / 6048e5), [name, face] = BOSSES[week % BOSSES.length], type = TYPES[week % TYPES.length], ed = editionOn(k);
  return { k, name, face, type, level: 'eagle', spec: { type, level: 'eagle', seed: `boss-${k}`, ed, scene: sceneFor(`boss-${type}`, week, ed, type === 'dog' ? dogScenes(ed) : sceneNames(ed)) } };
}
