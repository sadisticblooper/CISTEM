import { TRAITS, TRAIT_KEYS, visible, odds } from './genetics.js';
import { starters, canPair, prepare, correct, hatch, loadBook } from './hatchery.js';
import { dragon } from './art.js';

const $ = (id) => document.getElementById(id);
const modal = document.querySelector('dialog');
const escape = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const letters = (pair) =>
  [...pair].map((c) => `<i class="${c === c.toUpperCase() ? 'capital' : ''}">${escape(c)}</i>`).join('');
let book,
  canSave = true;
try {
  book = loadBook(localStorage);
} catch {
  book = { dragons: [...starters], sound: true };
  canSave = false;
}
const { dragons } = book;
let pair, egg, baby, audio;

function sync() {
  $('count').textContent = dragons.filter((d) => d.parents).length;
  $('sound-label').textContent = book.sound ? 'Sound on' : 'Sound off';
  $('sound').setAttribute('aria-pressed', book.sound);
  if (canSave) {
    try {
      localStorage.setItem('dragonDenV2', JSON.stringify(book));
    } catch {
      canSave = false;
    }
  }
  $('warning').hidden = canSave;
  $('warning').textContent =
    'Saving is unavailable. Your new dragons will stay until you close or reload this page.';
}

function chime() {
  if (!book.sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    [523, 659, 784, 1047].forEach((hz, n) => {
      const tone = audio.createOscillator(),
        gain = audio.createGain();
      const start = audio.currentTime + n * 0.09;
      tone.frequency.value = hz;
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      tone.connect(gain).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 0.36);
    });
  } catch {
    /* Audio may be unavailable in embedded browsers. */
  }
}

function show(title, body) {
  $('panelTitle').textContent = title;
  $('content').innerHTML = body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}

function parentStats(d, k) {
  return `<span><b>${visible(k, d.genotype[k])}</b><span>${letters(d.genotype[k])}</span></span>`;
}

function breakdown(k) {
  const t = TRAITS[k],
    [a, b] = pair;
  const count = odds(k, a.genotype, b.genotype) / 25;
  const ways = [...a.genotype[k]].flatMap((x) =>
    [...b.genotype[k]].map((y) => {
      const look = visible(k, x + y);
      return `<span class="${look === t.domName ? 'first' : ''}"><b>${x} + ${y}</b>${look}</span>`;
    }),
  );
  const source = (d) => {
    const [x, y] = d.genotype[k];
    return `${escape(d.name)} ${x === y ? `always gives ${x}` : `can give ${x} or ${y}`}`;
  };
  let reason;
  if (count === 4) {
    const giver = a.genotype[k] === t.dom + t.dom ? a : b;
    reason = `${escape(giver.name)} has ${t.dom}${t.dom}, so every baby gets at least one ${t.dom}. That’s enough for ${t.domName.toLowerCase()}.`;
  } else if (count === 0) {
    reason = `Neither parent has a capital ${t.dom}. The only possible pair is ${t.rec}${t.rec}, which gives ${t.recName.toLowerCase()}.`;
  } else if (count === 2) {
    reason = `${source(a)}. ${source(b)}. Half the pairs get a capital ${t.dom} and half get two little ${t.rec} letters. It’s a tie.`;
  } else {
    reason = `Both parents can give ${t.dom} or ${t.rec}. One ${t.dom} is enough for ${t.domName.toLowerCase()}. Only ${t.rec}${t.rec} gives ${t.recName.toLowerCase()}.`;
  }
  const tally = `${t.domName}: ${count} of 4 · ${t.recName}: ${4 - count} of 4`;
  return { count, tally, detail: `<p>${reason}</p><div class="ways">${ways.join('')}</div>` };
}

function explain(k, guess, right) {
  const { count, tally, detail } = breakdown(k);
  if (right) return `<details><summary>${tally} · Why?</summary>${detail}</details>`;
  const response =
    guess === 'Equal chance'
      ? 'A tie needs two ways each.'
      : count === 3
        ? `${guess} is possible, but less likely.`
        : count === 2
          ? `${guess} is just as likely as the other look.`
          : `“${guess}” can’t happen with these parents.`;
  return `<strong>${response}</strong>${detail}<b>${tally}</b><p>Try this row again.</p>`;
}

function start(a, b) {
  pair = [a, b];
  egg = prepare(a, b);
  baby = null;
  modal.close();
  $('egg').style.display = '';
  $('centre').textContent = '';
  pair.forEach((d, index) => {
    const box = $(index ? 'right' : 'left');
    box.innerHTML = `<button class="parent" aria-label="Change parent ${escape(d.name)}">${dragon(d)}<strong>${escape(d.name)} <span>⌄</span></strong></button>`;
    box.firstChild.onclick = () => choose(pair[1 - index], index);
  });
  $('genes').innerHTML = TRAIT_KEYS.map(
    (k) => `<div>${parentStats(a, k)}<strong>${TRAITS[k].label}</strong>${parentStats(b, k)}</div>`,
  ).join('');
  document.querySelector('.help').open = false;
  $('walkthrough').replaceChildren();
  $('choices').innerHTML = TRAIT_KEYS.map((k) => {
    const t = TRAITS[k];
    return `<div class="choice" id="row-${k}" role="group" aria-labelledby="title-${k}">
      <b id="title-${k}">${t.label}<small></small></b>
      ${[t.domName, t.recName, 'Equal chance'].map((v) => `<button data-key="${k}" aria-pressed="false">${v}</button>`).join('')}
      <span class="rule">One <b>${t.dom}</b> gives ${t.domName.toLowerCase()}. Two little <b>${t.rec}</b> letters give ${t.recName.toLowerCase()}.</span>
      <span class="feedback" role="status"></span></div>`;
  }).join('');
  progress();
  window.scrollTo(0, 0);
}

document.querySelector('.help').ontoggle = (e) => {
  if (!e.target.open) return;
  const [a, b] = pair;
  const { count, tally, detail } = breakdown('color');
  $('walkthrough').innerHTML =
    `<p><b>1. Look at the parents.</b> ${escape(a.name)} has ${letters(a.genotype.color)}. ${escape(b.name)} has ${letters(b.genotype.color)}.</p>
    <p><b>2. Make pairs.</b> Take one letter from ${escape(a.name)} and one from ${escape(b.name)}. Each box below has the same chance, even when letters repeat.</p>
    ${detail}<p><b>3. Count the looks.</b> ${tally}. ${count === 2 ? 'It’s a tie! Pick Equal chance.' : `Pick ${count > 2 ? 'Blue' : 'Green'} because it has more boxes.`}</p>
    <p>You’re predicting the odds. We won’t know the baby’s colour until it hatches.</p>`;
};

function progress() {
  const n = TRAIT_KEYS.filter((k) => correct(egg, k)).length;
  $('meter').value = n;
  $('progress').textContent = `${n} of 7 correct`;
  $('hatch').disabled = n !== 7;
  $('hatch').textContent = 'Hatch egg';
}

$('choices').onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn || egg.hatched) return;
  const k = btn.dataset.key;
  const row = $('row-' + k),
    options = [...row.querySelectorAll('button')];
  egg.answers[k] = btn.textContent;
  const right = correct(egg, k);
  for (const option of options) option.setAttribute('aria-pressed', option === btn);
  row.classList.toggle('right', right);
  row.classList.toggle('retry', !right);
  row.querySelector('small').textContent = right ? 'Correct!' : '';
  row.querySelector('.feedback').innerHTML = explain(k, egg.answers[k], right);
  progress();
};

function result(d) {
  const [a, b] = d.parents.map((id) => dragons[id]);
  const chance = (k) => {
    const pct = odds(k, a.genotype, b.genotype);
    return d.genotype[k].includes(TRAITS[k].dom) ? pct : 100 - pct;
  };
  const example = TRAIT_KEYS.reduce((best, k) => (chance(k) < chance(best) ? k : best));
  const pct = chance(example);
  show(
    `Meet ${d.name}!`,
    `<div class="result">${dragon(d)}
    <p>${canSave ? 'Saved in My dragons.' : 'In My dragons for this visit.'} Parents: ${escape(a.name)} and ${escape(b.name)}.</p>
    <p class="lesson"><b>${TRAITS[example].label}: ${visible(example, d.genotype[example])}.</b> ${pct / 25} out of 4 possible pairs give this look. ${pct < 50 ? 'Even the less likely look can hatch!' : pct === 50 ? 'Either look had the same chance.' : pct === 100 ? 'This look was certain.' : 'More likely doesn’t mean certain.'}</p>
    <form id="rename"><input aria-label="Dragon name" maxlength="24" value="${escape(d.name)}" required><button>Rename</button></form>
    <div class="actions"><button class="primary" id="breed">Breed again</button><button id="sibling">New egg with same parents</button></div></div>
    <details><summary>Where did the letters come from?</summary>${TRAIT_KEYS.map((k) => {
      const given = d.inherited?.[k];
      return `<p><b>${TRAITS[k].label}:</b> ${given ? `${escape(a.name)} gave ${letters(given[0])} and ${escape(b.name)} gave ${letters(given[1])}` : letters(d.genotype[k])} → ${visible(k, d.genotype[k])} (${chance(k)}% chance)</p>`;
    }).join('')}</details>`,
  );
  $('rename').onsubmit = (e) => {
    e.preventDefault();
    const name = $('rename').querySelector('input').value.trim();
    if (!name) return;
    d.name = name;
    $('panelTitle').textContent = `Meet ${name}!`;
    if (baby === d) $('centre').querySelector('b').textContent = name;
    if (pair.includes(d))
      $(pair[0] === d ? 'left' : 'right').querySelector('strong').textContent = name + ' ⌄';
    sync();
  };
  $('breed').onclick = () => choose(d, 1);
  $('sibling').onclick = () => start(a, b);
}

function cards(list) {
  return `<div class="cards">${list.map((d) => `<button data-id="${d.id}">${dragon(d)}<b>${escape(d.name)}</b><small>${d.parents ? 'Generation ' + d.gen : 'Parent'}</small></button>`).join('')}</div>`;
}

function choose(other, slot) {
  const options = dragons.filter((d) => canPair(other, d));
  if (!options.length) {
    show(
      'Choose a new family',
      '<p>All the dragons here are related to this one. Try a fresh pair.</p><button id="fresh">Start with Ember and Willow</button>',
    );
    $('fresh').onclick = () => start(dragons[0], dragons[1]);
    return;
  }
  show(
    `Choose a partner for ${other.name}`,
    `<p>These dragons come from different families.</p>${cards(options.reverse())}`,
  );
  $('content').querySelector('.cards').onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const picked = dragons[btn.dataset.id];
    if (!baby && picked === pair[slot] && other === pair[1 - slot]) return modal.close();
    slot === 0 ? start(picked, other) : start(other, picked);
  };
}

$('album').onclick = () => {
  const saved = dragons.filter((d) => d.parents).reverse();
  show(
    'My dragons',
    saved.length
      ? `<p>Tap a dragon to name it or breed again.</p>${cards(saved)}`
      : '<p>Get seven predictions right to hatch your first dragon. It will appear here automatically.</p>',
  );
  if (saved.length)
    $('content').querySelector('.cards').onclick = (e) => {
      const btn = e.target.closest('button');
      if (btn) result(dragons[btn.dataset.id]);
    };
};

const music = $('music');
music.volume = 0.55;
let interacted = false;
function syncMusic() {
  if (!book.sound || document.hidden) {
    music.pause();
  } else if (interacted && music.paused) {
    music.play().catch(() => {
      /* Retry on the next click. */
    });
  }
}
$('sound').onclick = () => {
  book.sound = !book.sound;
  sync();
};

document.addEventListener('click', () => {
  interacted = true;
  syncMusic();
});
document.addEventListener('visibilitychange', syncMusic);
$('hatch').onclick = () => {
  if (baby) return result(baby);
  const child = hatch(egg, dragons);
  if (!child) return;
  baby = child;
  sync();
  chime();
  $('hatch').textContent = 'Meet baby';
  $('egg').style.display = 'none';
  $('centre').innerHTML = `${dragon(baby)}<b>${escape(baby.name)}</b>`;
  document.querySelectorAll('#choices button').forEach((el) => (el.disabled = true));
  result(baby);
};
sync();

start(dragons[1], dragons[8]);

const plants = [...document.querySelectorAll('.flower-picks fieldset')];
for (const plant of plants) {
  plant.addEventListener('click', (event) => {
    const selected = event.target.closest('button');
    if (!selected) return;
    for (const option of plant.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', option === selected);
    }
    const copies = plants.map(
      (group) => group.querySelector('[aria-pressed="true"]')?.textContent ?? '?',
    );
    $('pea-pair').textContent = copies.join(' + ');
    if (copies.includes('?')) {
      $('pea-result').textContent = `Now pick a letter from Plant ${copies.indexOf('?') + 1}.`;
      return;
    }
    const purple = copies.includes('P');
    $('offspring').setAttribute('color', purple ? '#ac83df' : '#fff');
    $('offspring').setAttribute('opacity', '1');
    $('pea-result').textContent = !purple
      ? 'White! Both purple parents carried a hidden p. Only one of the four possible pairings gives pp. That’s a 1 in 4 chance.'
      : copies.includes('p')
        ? 'Purple! One P is enough. The little p is hidden, but this plant can pass it on. Try changing the capital P.'
        : 'Purple! Both plants gave P. Change just one letter to a little p. Will the colour change?';
  });
}
