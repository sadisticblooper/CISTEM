function trait(label, dom, domName, recName) {
  return { label, dom, rec: dom.toLowerCase(), domName, recName };
}
export const TRAITS = {
  color: trait('Body colour', 'B', 'Blue', 'Green'),
  horns: trait('Horns', 'H', 'Horns', 'No horns'),
  spots: trait('Spots', 'S', 'Spots', 'Plain'),
  wings: trait('Wings', 'W', 'Wings', 'No wings'),
  tail: trait('Tail spikes', 'T', 'Spiky', 'Smooth'),
  breath: trait('Breath', 'F', 'Fire', 'Bubbles'),
  size: trait('Size', 'L', 'Big', 'Small'),
};
export const TRAIT_KEYS = Object.keys(TRAITS);
const BONUSES = [
  { id: 'gold', label: 'Golden scales' },
  { id: 'eyes', label: 'Three eyes' },
  { id: 'stars', label: 'Star spots' },
  { id: 'crown', label: 'Tiny crown' },
];

export function randomGenotype(rand = Math.random) {
  return Object.fromEntries(
    TRAIT_KEYS.map((k) => {
      const { dom, rec } = TRAITS[k];
      const copy = () => (rand() < 0.5 ? dom : rec);
      return [k, [copy(), copy()].sort().join('')];
    }),
  );
}

export function visible(k, pair) {
  const t = TRAITS[k];
  return pair.includes(t.dom) ? t.domName : t.recName;
}

export function phenotypeOf(g, mutation = null) {
  const p = { dominant: {} };
  for (const k of TRAIT_KEYS) {
    p.dominant[k] = g[k].includes(TRAITS[k].dom);
    p[k] = visible(k, g[k]);
  }
  if (mutation?.id === 'gold') p.color = 'Gold';
  if (mutation?.id === 'stars') p.spots = 'Star spots';
  return p;
}

export function punnett(k, a, b) {
  return [...a[k]].flatMap((x) => [...b[k]].map((y) => [x, y].sort().join('')));
}

export function odds(k, a, b) {
  return punnett(k, a, b).filter((pair) => pair.includes(TRAITS[k].dom)).length * 25;
}

function sample(pair, rand) {
  return pair[rand() < 0.5 ? 0 : 1];
}

export function breed(a, b, rand = Math.random) {
  const genotype = {},
    inherited = {};
  for (const k of TRAIT_KEYS) {
    inherited[k] = [sample(a[k], rand), sample(b[k], rand)];
    // Keep the parent order in inherited even when the displayed pair is sorted.
    genotype[k] = [...inherited[k]].sort().join('');
  }
  const mutation = rand() < 0.12 ? BONUSES[Math.floor(rand() * BONUSES.length)] : null;
  return { genotype, inherited, mutation };
}
