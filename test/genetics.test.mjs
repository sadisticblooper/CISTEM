// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRAITS, TRAIT_KEYS, phenotypeOf, punnett, breed, randomGenotype } from '../genetics.js';

const ALL_DOM = Object.fromEntries(TRAIT_KEYS.map((k) => [k, TRAITS[k].dom + TRAITS[k].dom]));
const ALL_REC = Object.fromEntries(TRAIT_KEYS.map((k) => [k, TRAITS[k].rec + TRAITS[k].rec]));
const ALL_CARRIER = Object.fromEntries(TRAIT_KEYS.map((k) => [k, TRAITS[k].dom + TRAITS[k].rec]));

test('phenotype: dominant allele wins, recessive hides in carriers', () => {
  assert.equal(phenotypeOf(ALL_DOM).color, 'Blue');
  assert.equal(phenotypeOf(ALL_REC).color, 'Green');
  assert.equal(phenotypeOf(ALL_CARRIER).color, 'Blue'); // Bb looks blue but hides green
  assert.equal(phenotypeOf(ALL_CARRIER).horns, 'Horns');
});

test('punnett: carrier x carrier gives 3 dominant : 1 recessive', () => {
  const cells = punnett('color', { color: 'Bb' }, { color: 'Bb' });
  const blue = cells.filter((c) => c.includes('B')).length;
  assert.equal(cells.length, 4);
  assert.equal(blue, 3);
});

test('breed: homozygous dominant x homozygous recessive => all carrier babies, all dominant-looking', () => {
  const baby = breed(ALL_DOM, ALL_REC, () => 0.99); // rand forced high (no mutation at 0.99 roll for mutation check uses same rand... see below)
  for (const k of TRAIT_KEYS) {
    assert.ok(baby.genotype[k].includes(TRAITS[k].dom) && baby.genotype[k].includes(TRAITS[k].rec),
      `${k}: expected one dominant + one recessive allele, got ${baby.genotype[k]}`);
    assert.equal(phenotypeOf(baby.genotype)[k], TRAITS[k].domName);
  }
});

test('breed: every baby allele really came from a parent', () => {
  for (let trial = 0; trial < 200; trial++) {
    const A = randomGenotype(), B = randomGenotype();
    const baby = breed(A, B);
    for (const k of TRAIT_KEYS) {
      assert.ok(A[k].includes(baby.inherited[k][0]), `${k}: allele A must come from parent A`);
      assert.ok(B[k].includes(baby.inherited[k][1]), `${k}: allele B must come from parent B`);
      assert.match(baby.genotype[k], /^[A-Z][a-z]$|^[A-Z][A-Z]$|^[a-z][a-z]$/);
    }
  }
});

test('mutation overrides colour to Gold and is rare-ish', () => {
  const p = phenotypeOf(ALL_REC, { id: 'gold', label: 'Golden scales' });
  assert.equal(p.color, 'Gold');
  assert.equal(p.horns, 'No horns'); // other traits unaffected
  let mutations = 0;
  for (let i = 0; i < 400; i++) if (breed(ALL_CARRIER, ALL_CARRIER).mutation) mutations++;
  assert.ok(mutations > 8 && mutations < 110, `expected ~12% mutations, got ${mutations}/400`);
});
