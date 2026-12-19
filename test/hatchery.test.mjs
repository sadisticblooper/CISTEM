import test from 'node:test';
import assert from 'node:assert/strict';
import { starters, prepare, correct, hatch, loadBook, canPair, prediction } from '../hatchery.js';

test('a blue prediction unlocks a possible green baby, never a reroll for a wrong answer', () => {
  const dragons = [...starters];
  const egg = prepare(dragons[1], dragons[8]);
  assert.equal(egg.genotype, undefined);
  const untouched = () => assert.fail('random draw before seven correct predictions');
  assert.equal(hatch(egg, dragons, untouched), null);
  egg.answers = {
    color: 'Green',
    horns: 'Horns',
    spots: 'Equal chance',
    wings: 'No wings',
    tail: 'Spiky',
    breath: 'Fire',
    size: 'Equal chance',
  };
  assert.equal(correct(egg, 'color'), false);
  assert.equal(hatch(egg, dragons, untouched), null);
  egg.answers.color = 'Blue';
  const baby = hatch(egg, dragons, () => 0.99);
  assert.equal(baby.genotype.color, 'bb');
  assert.equal(hatch(egg, dragons, untouched), null);
  assert.equal(dragons.length, 13);
  const saved = loadBook({ getItem: () => JSON.stringify({ dragons }) }).dragons;
  assert.equal(canPair(saved[12], saved[1]), false);
  assert.equal(prediction(saved[12], saved[0], 'color'), 'Equal chance');
  assert.equal(hatch(prepare(saved[12], saved[0]), saved, untouched), null);
});

test('all colour crosses give correct odds regardless of parent order', () => {
  const parents = ['BB', 'Bb', 'bb'].map((color) => ({ genotype: { color } }));
  const expected = [
    ['Blue', 'Blue', 'Blue'],
    ['Blue', 'Blue', 'Equal chance'],
    ['Blue', 'Equal chance', 'Green'],
  ];
  parents.forEach((a, i) =>
    parents.forEach((b, j) => assert.equal(prediction(a, b, 'color'), expected[i][j])),
  );
});
