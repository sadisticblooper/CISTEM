// Dragon Genetics Lab — pure genetics logic (no DOM, unit-testable with `node --test`).
// Each trait has two gene copies: a capital "shouty" dominant allele and a
// quiet lowercase recessive allele. A baby gets one copy from each parent.

export const TRAITS = {
  color:   { label: 'Body colour', icon: '🎨', dom: 'B', rec: 'b', domName: 'Blue',   recName: 'Green' },
  horns:   { label: 'Horns',       icon: '🦄', dom: 'H', rec: 'h', domName: 'Horns',  recName: 'No horns' },
  spots:   { label: 'Spots',       icon: '🔵', dom: 'S', rec: 's', domName: 'Spots',  recName: 'Plain' },
  wings:   { label: 'Wings',       icon: '🦋', dom: 'W', rec: 'w', domName: 'Wings',  recName: 'No wings' },
  tail:    { label: 'Tail spikes', icon: '🦖', dom: 'T', rec: 't', domName: 'Spiky',  recName: 'Smooth' },
  breath:  { label: 'Breath',      icon: '💨', dom: 'F', rec: 'f', domName: 'Fire',   recName: 'Bubbles' },
  size:    { label: 'Size',        icon: '📏', dom: 'L', rec: 'l', domName: 'Big',    recName: 'Small' },
};
export const TRAIT_KEYS = Object.keys(TRAITS);

export const MUTATIONS = [
  { id: 'gold',   label: 'Golden scales', icon: '✨', badge: 'Golden Dragon' },
  { id: 'eyes',   label: 'Three eyes',    icon: '👁️', badge: 'Three-Eyed Wonder' },
  { id: 'stars',  label: 'Star spots',    icon: '⭐', badge: 'Star-Spot Dragon' },
  { id: 'crown',  label: 'Tiny crown',    icon: '👑', badge: 'Royal Baby' },
];

/** Random genotype for one trait, biased so carriers (Bb) are common — carriers make the game interesting. */
export function randomGenotypeFor(traitKey, rand = Math.random) {
  const { dom, rec } = TRAITS[traitKey];
  const r = rand();
  if (r < 0.3) return dom + dom;        // homozygous dominant
  if (r < 0.75) return dom + rec;       // carrier — looks dominant, hides recessive
  return rec + rec;                     // homozygous recessive
}

export function randomGenotype(rand = Math.random) {
  const g = {};
  for (const k of TRAIT_KEYS) g[k] = randomGenotypeFor(k, rand);
  return g;
}

/**
 * Phenotype (what you SEE) from genotype (what's written in the DNA).
 * Dominant allele present => dominant trait shows. A mutation can override colour/eyes/spots.
 */
export function phenotypeOf(genotype, mutation = null) {
  const p = {};
  for (const k of TRAIT_KEYS) {
    const { dom, domName, recName } = TRAITS[k];
    p[k] = genotype[k].includes(dom) ? domName : recName;
  }
  p.dominant = {};
  for (const k of TRAIT_KEYS) p.dominant[k] = genotype[k].includes(TRAITS[k].dom);
  if (mutation?.id === 'gold') p.color = 'Gold';
  if (mutation?.id === 'stars') p.spots = 'Star spots';
  return p;
}

/** The four Punnett-square cells when parent A (a1a2) meets parent B (b1b2). */
export function punnett(traitKey, genoA, genoB) {
  const cells = [];
  for (const a of genoA[traitKey]) for (const b of genoB[traitKey]) cells.push([a, b].sort().join(''));
  return cells;
}

/**
 * Breed two dragons. Each baby allele comes from a grape... er, parent, 50/50.
 * Small chance of a sparkly mutation. Returns { genotype, mutation, inherited, punnett }.
 */
export function breed(genoA, genoB, rand = Math.random) {
  const genotype = {}, inherited = {}, squares = {};
  for (const k of TRAIT_KEYS) {
    const a = genoA[k][Math.floor(rand() * 2)];
    const b = genoB[k][Math.floor(rand() * 2)];
    inherited[k] = [a, b];
    genotype[k] = [a, b].sort((x, y) => (x === x.toUpperCase() ? -1 : 1) - (y === y.toUpperCase() ? -1 : 1)).join('');
    // keep dominant allele first for display: "Bb" not "bB"
    const dom = TRAITS[k].dom;
    genotype[k] = genotype[k].includes(dom) ? dom + genotype[k].replace(dom, '') : genotype[k];
    squares[k] = punnett(k, genoA, genoB);
  }
  let mutation = null;
  if (rand() < 0.12) mutation = MUTATIONS[Math.floor(rand() * MUTATIONS.length)];
  return { genotype, mutation, inherited, punnett: squares };
}

/** Kid-friendly one-liner explaining a trait outcome in plain words (no symbol knowledge assumed). */
export function explainTrait(traitKey, parentAName, parentBName, babyGenotype) {
  const t = TRAITS[traitKey];
  const hasDom = babyGenotype.includes(t.dom);
  const hasRec = babyGenotype.includes(t.rec);
  if (hasDom && hasRec) {
    return `${t.label}: the baby got ${babyGenotype}. The capital ${t.dom} is a STRONG gene, so the ${t.domName.toLowerCase()} trait shows. The small ${t.rec} is a QUIET gene — it hides inside, but the baby can pass it on.`;
  }
  if (hasDom) {
    return `${t.label}: the baby got ${babyGenotype} — two strong genes — so the ${t.domName.toLowerCase()} trait definitely shows.`;
  }
  return `${t.label}: the baby got ${babyGenotype} — two quiet genes. Quiet genes only show when there are two of them, so the ${t.recName.toLowerCase()} trait appears. Surprise!`;
}
