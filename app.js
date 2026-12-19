// Dragon Genetics Lab — breed dragons, predict traits, learn real genetics.
import { TRAITS, TRAIT_KEYS, breed, phenotypeOf, punnett } from './genetics.js';
import { PRESET_DRAGONS, NAME_BITS } from './roster.js';
import { dragon } from './art.js';

const $ = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


const state = {
  parentA: PRESET_DRAGONS[0],
  parentB: PRESET_DRAGONS[1],
  predictions: {},
  lastBaby: null,
  sound: true,
};
try { state.album = JSON.parse(localStorage.getItem('dragonAlbumV1') || '[]'); } catch (_) { state.album = []; }
function saveAlbum() { try { localStorage.setItem('dragonAlbumV1', JSON.stringify(state.album)); } catch (_) {} }

const randomName = () => NAME_BITS[Math.floor(Math.random() * NAME_BITS.length)];

function chime(win) {
  if (!state.sound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = chime._ac || (chime._ac = new AC());
    (win ? [523, 659, 784, 1047] : [392, 523]).forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const t = ac.currentTime + i * 0.12;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 0.4);
    });
  } catch (_) { /* sound is a bonus */ }
}

const modal = document.querySelector('dialog');
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;');
const tiles = pair => [...pair].map(c=>`<i class="${c===c.toUpperCase()?'dom':''}">${c}</i>`).join('');
function openPanel(html) {
  $('content').innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function compareTrait(k) {
  const {parentA:a,parentB:b}=state;
  const t=TRAITS[k];
  const n=punnett(k,a.genotype,b.genotype).filter(pair=>pair===t.rec+t.rec).length;
  const passes=d=>`${d.name} can give ${[...new Set(d.genotype[k])].join(' or ')}`;
  $('clueTitle').textContent=`${t.label} clues`;
  $('clueText').textContent=`${passes(a)}. ${passes(b)}. One ${t.dom} means ${t.domName.toLowerCase()}. Only ${t.rec}${t.rec} means ${t.recName.toLowerCase()} (${n} in 4 chances).`;
  for(const row of $('genes').children) row.setAttribute('aria-pressed',row.dataset.key===k);
}
function renderStats(a,b) {
  const stat=(d,k)=>`<span class="stat"><b>${phenotypeOf(d.genotype)[k]}</b><span>${tiles(d.genotype[k])}</span></span>`;
  $('genes').innerHTML=TRAIT_KEYS.map(k=>`<button data-key="${k}" aria-label="${TRAITS[k].label}: ${a.name}, ${phenotypeOf(a.genotype)[k]}, ${a.genotype[k]}; ${b.name}, ${phenotypeOf(b.genotype)[k]}, ${b.genotype[k]}. Show clues">${stat(a,k)}<strong>${TRAITS[k].label}</strong>${stat(b,k)}</button>`).join('');
  for(const row of $('genes').children) row.onclick=()=>compareTrait(row.dataset.key);
  compareTrait('color');
}
function render() {
  const {parentA:a,parentB:b} = state;
  $('question').textContent=a.genotype.color==='Bb' && b.genotype.color==='Bb'
    ? 'Can two blue dragons hatch a green baby?' : 'What might a baby inherit from these two?';
  for (const [id,d,slot] of [['left',a,'parentA'],['right',b,'parentB']]) {
    $(id).innerHTML = `<button class="pick" aria-label="Change parent ${d.name}">${dragon(d)}<strong>${d.name} <span>⌄</span></strong><small>${d.tag}</small></button>`;
    $(id).firstChild.onclick = () => choose(slot);
  }
  state.predictions = {};
  $('choices').innerHTML = TRAIT_KEYS.map(k=>{
    const t = TRAITS[k];
    const chance = punnett(k,a.genotype,b.genotype).filter(v=>v.includes(t.dom)).length*25;
    const options = [t.domName,t.recName];
    return `<fieldset><legend>${t.label}</legend>${options.map((v,i)=>`<label><input type="radio" name="${k}" value="${v}"><span>${v}<b>${i?100-chance:chance}%</b></span></label>`).join('')}</fieldset>`;
  }).join('');
  renderStats(a,b);
  updateProgress();
}
function choose(slot) {
  const other = slot==='parentA'?state.parentB:state.parentA;
  openPanel(`<h2>Choose a parent</h2><p>${other.name} is the other parent.</p><div class="grid">${PRESET_DRAGONS.map(d=>`<button ${other===d?'disabled':''}>${dragon(d)}<b>${d.name}</b><small>${d.tag}</small></button>`).join('')}</div>`);
  modal.querySelectorAll('.grid button').forEach((el,i)=>el.onclick=()=>{
    state[slot]=PRESET_DRAGONS[i]; render(); modal.close(); $(slot==='parentA'?'left':'right').firstChild.focus();
  });
}
function updateProgress() {
  const done = Object.keys(state.predictions).length;
  $('meter').value=done;
  $('progress').textContent = `${done} of ${TRAIT_KEYS.length} guesses made`;
  $('hatch').disabled = done !== TRAIT_KEYS.length;
}
$('choices').onchange = e => {
  state.predictions[e.target.name]=e.target.value;
  compareTrait(e.target.name);
  updateProgress();
};
$('shuffle').onclick = () => {
  const pool = PRESET_DRAGONS.slice();
  const draw = () => pool.splice(Math.floor(Math.random()*pool.length),1)[0];
  state.parentA=draw(); state.parentB=draw(); render();
};
$('guide').onclick = () => openPanel(`<h2>Reading dragon DNA</h2><p>A trait is something you can notice, like horns. Each letter stands for one version of a gene. A baby gets one from each parent.</p>
  <p>${tiles('HH')} Horns. Both copies say horns.</p><p>${tiles('Hh')} Horns. One capital H is enough. We call it <b>dominant</b>.</p><p>${tiles('hh')} No horns. This is <b>recessive</b>: it takes two little h’s.</p><p>Dominant doesn’t mean better or more likely to be passed on. Each copy has an equal chance.</p>
  ${TRAIT_KEYS.map(k=>{const t=TRAITS[k];return `<p><b>${t.label}</b> · ${tiles(t.dom)} ${t.domName} or ${tiles(t.rec)} ${t.recName}</p>`}).join('')}
  <p>These imaginary dragons follow simple rules. Real traits often depend on many genes and the environment. The crown and other surprise looks are just for fun.</p>`);

function square(k,baby) {
  const {parentA:a,parentB:b}=state, t=TRAITS[k];
  const [x,y]=baby.inherited[k];
  const visible=phenotypeOf(baby.genotype)[k];
  const head=[...b.genotype[k]], side=[...a.genotype[k]];
  return `<details ${k==='color'?'open':''}><summary>${t.label}: ${visible} · ${state.predictions[k]===visible?'You guessed it!':'You guessed '+state.predictions[k]}</summary>
    <p>${a.name} gave ${tiles(x)} and ${b.name} gave ${tiles(y)}. ${baby.genotype[k].includes(t.dom)?`One ${t.dom} is enough for ${t.domName.toLowerCase()}.`:`Two ${t.rec} copies mean ${t.recName.toLowerCase()}.`}</p>
    <table><caption>Punnett square · ${b.name} across, ${a.name} down</caption><tr><th></th>${head.map(c=>`<th>${c}</th>`).join('')}</tr>${side.map(r=>`<tr><th>${r}</th>${head.map(c=>{
      const pair=[r,c].sort().join('');
      return `<td class="${pair===baby.genotype[k]?'match':''}">${pair} · ${pair.includes(t.dom)?t.domName:t.recName}</td>`;
    }).join('')}</tr>`).join('')}</table><small>Each box has a 1 in 4 chance. Shaded boxes match the baby’s letters.</small></details>`;
}
function reveal() {
  const {parentA:a,parentB:b}=state;
  const baby=breed(a.genotype,b.genotype);
  const base=phenotypeOf(baby.genotype);
  const hits=TRAIT_KEYS.filter(k=>base[k]===state.predictions[k]).length;
  const siblings=state.album.filter(d=>d.parentA===a.name && d.parentB===b.name);
  const sibling=siblings[0];
  const differences=sibling?TRAIT_KEYS.filter(k=>base[k]!==phenotypeOf(sibling.genotype)[k]):[];
  openPanel(`<div class="result"><h2>Meet your hatchling!</h2><div class="reveal">${dragon(baby)}</div>
    ${sibling?`<p class="compare">Compared with ${escape(sibling.name)}: ${differences.length?'different '+differences.map(k=>TRAITS[k].label.toLowerCase()).join(', '):'the same seven traits'}.</p>`:''}
    ${baby.mutation?`<p>Bonus look: <b>${baby.mutation.label}</b>. This surprise doesn’t change the inherited letters or your score.</p>`:''}
    <form id="save"><label>Name your dragon<input maxlength="24" id="name" value="${randomName()}"></label><button type="button" id="rename">New name</button><button class="primary">Save to album</button></form>
    <p>${a.name} + ${b.name} · ${hits} of ${TRAIT_KEYS.length} guesses matched</p><button id="again">Hatch a sibling</button></div>
    <h3>Which letters did they get?</h3>${TRAIT_KEYS.map(k=>square(k,baby)).join('')}`);
  $('rename').onclick=()=>$('name').value=randomName();
  $('again').onclick=()=>{modal.close(); hatch()};
  $('save').onsubmit=e=>{
    e.preventDefault();
    state.album.unshift({name:$('name').value.trim()||randomName(),parentA:a.name,parentB:b.name,genotype:baby.genotype,mutation:baby.mutation});
    saveAlbum(); updateCount(); $('save').textContent=`${state.album[0].name} joined your family album!`;
  };
  chime(true);
}
function hatch(){
  const main=document.querySelector('main');
  if(main.inert)return;
  main.inert=true; main.classList.add('shaking'); $('status').textContent='Hatching…';
  $('status').scrollIntoView({block:'nearest'}); chime(false);
  setTimeout(()=>{
    main.inert=false; main.classList.remove('shaking'); $('status').textContent='Ready to hatch';
    $('hatch').focus({preventScroll:true}); reveal();
  },reducedMotion?0:850);
}
$('hatch').onclick=hatch;
function updateCount(){ $('count').textContent=state.album.length; }
$('album').onclick=()=>{
  openPanel(`<h2>Family album</h2>${state.album.length?`<div class="grid">${state.album.map(d=>`<article>${dragon(d)}<b>${escape(d.name)}</b><small>${escape(d.parentA)} + ${escape(d.parentB)}</small>${d.mutation?`<small>${escape(d.mutation.label)}</small>`:''}<small>${Object.values(phenotypeOf(d.genotype,d.mutation)).slice(0,7).join(' · ')}</small></article>`).join('')}</div><button id="clear">Clear album</button>`:'<p>Hatch and name a baby to save it here.</p>'}`);
  if($('clear')) $('clear').onclick=()=>{if(confirm('Remove all saved dragons?')){state.album=[];saveAlbum();updateCount();modal.close()}};
};
$('sound').onclick=()=>{
  state.sound=!state.sound; $('sound').textContent=state.sound?'Sound on':'Sound off'; $('sound').setAttribute('aria-pressed',state.sound);
};
render(); updateCount();

