import { PRESET_DRAGONS, NAME_BITS } from './roster.js';
import { TRAITS, TRAIT_KEYS, breed, odds } from './genetics.js';

const markings = [1, 2, 4, 8, 4, 2, 1, 16, 32, 16, 32, 8];
export const starters = PRESET_DRAGONS.map((d, id) => ({
  ...d,
  id,
  mask: markings[id],
  roots: [id],
  gen: 1,
}));

export function canPair(a, b) {
  return !a.roots.some((id) => b.roots.includes(id));
}

export function prepare(a, b) {
  if (!canPair(a, b)) throw Error('Select a different family');
  return { pair: [a, b], answers: {}, hatched: false };
}

export function prediction(a, b, key) {
  const chance = odds(key, a.genotype, b.genotype);
  if (chance === 50) return 'Equal chance';
  return chance > 50 ? TRAITS[key].domName : TRAITS[key].recName;
}

export function correct(egg, key) {
  return egg.answers[key] === prediction(...egg.pair, key);
}

export function hatch(egg, dragons, rand = Math.random) {
  if (egg.hatched || !TRAIT_KEYS.every((key) => correct(egg, key))) return null;
  const [a, b] = egg.pair;
  const id = dragons.length;
  const base = NAME_BITS[(id - starters.length) % NAME_BITS.length];
  let name = base;
  for (let n = 2; dragons.some((d) => d.name === name); n++) name = `${base} ${n}`;
  const baby = {
    ...breed(a.genotype, b.genotype, rand),
    id,
    name,
    parents: [a.id, b.id],
    roots: [...a.roots, ...b.roots],
    gen: 1 + Math.max(a.gen, b.gen),
    mask: a.mask | b.mask,
  };
  dragons.push(baby);
  egg.hatched = true;
  return baby;
}

// Preserve both earlier album formats. Old records stored parent names instead of IDs.
export function loadBook(storage) {
  const current = storage.getItem('dragonDenV2');
  if (current) return JSON.parse(current);
  const book = { dragons: [...starters], sound: true };
  const old = JSON.parse(storage.getItem('dragonAlbumV1') || '[]');
  for (const d of old.reverse()) {
    const a = starters.find((p) => p.name === d.parentA);
    const b = starters.find((p) => p.name === d.parentB);
    if (!a || !b || !canPair(a, b) || !TRAIT_KEYS.every((k) => d.genotype?.[k]?.length === 2)) continue;
    book.dragons.push({
      ...d,
      id: book.dragons.length,
      parents: [a.id, b.id],
      roots: [a.id, b.id],
      gen: 2,
      mask: a.mask | b.mask,
    });
  }
  return book;
}
