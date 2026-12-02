// test-game-core: game.js — throw-пути/guards: game.js 0 throw (математика — guards-через-early-return).
// Тесты на фактическое поведение: early-returns, floor, clamp-инварианты, оркестратор-порядок.
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(){ return { className:'' }; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, gameTick, tickFood, tickScience, clampRoles, foodWorkers, growthPerTick, killDeficit, applyGrowth, DEFAULT: () => DEFAULT_STATE };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const S = () => API.state();
const food = (produced, consumption) => ({ produced, consumption, netSurplus: produced - consumption, cap: 1e9, eff: 1 });

// killDeficit: early-return при deficit <= 0 (guard — не throw, поведение: state не меняется)
{ API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 10, priests: 5, science: 7 });
  API.killDeficit(food(100, 50));
  check('killDeficit: deficit<=0 early-return — state не тронут', S().people === 50 && S().woodWorkers === 10 && S().priests === 5); }

// killDeficit: floor(produced) — дробная добыча округляется вниз
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 5, priests: 5 });
  API.killDeficit(food(99.9, 100)); // floor(99.9)=99, deficit=1
  check('killDeficit: floor(99.9)=99 → deficit 1 (ww 5→4)', S().woodWorkers === 4 && S().priests === 5); }

// killDeficit: kill = min(deficit, people) — перенаселение, p не уходит в минус
{ API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 0, priests: 0 });
  API.killDeficit(food(0, 100)); // deficit 100, kill = 30
  check('killDeficit: kill ≤ people — p 30→0 (не -70)', S().people === 0); }

// killDeficit: порядок дровосеки → жрецы → люди (ww первыми)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 3, priests: 5 });
  API.killDeficit(food(85, 100)); // deficit 15: ww 3→0, pr 5→0, p -7
  check('killDeficit: порядок ww→priests→people (ww 0, pr 0, p 93)', S().woodWorkers === 0 && S().priests === 0 && S().people === 93); }

// applyGrowth: early-return при netSurplus <= 0
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(100, 100));
  check('applyGrowth: net=0 early-return — p не растёт', S().people === 100); }

// applyGrowth: growth < 1 early-return (floor)
{ API.setState({ ...API.DEFAULT(), people: 50 });
  API.applyGrowth(food(50.5, 50)); // net 0.5, growth 0.5 < 1
  check('applyGrowth: growth<1 early-return — p не растёт', S().people === 50); }

// growthPerTick: net < 0 → 0 (Math.max(0,...))
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('growthPerTick: net<0 → 0', API.growthPerTick(-50) === 0); }
// growthPerTick: net > 1%×p → clamp к 1%×p
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('growthPerTick: clamp к 1%×p (net 100 → 1)', API.growthPerTick(100) === 1); }
// growthPerTick: net < 1%×p → net
{ API.setState({ ...API.DEFAULT(), people: 1000 });
  check('growthPerTick: net < 1%×p (1000, net 5 → 5)', API.growthPerTick(5) === 5); }

// foodWorkers: max(0, ...) — не уходит в минус
{ API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 8, priests: 5 });
  check('foodWorkers: max(0) — p 10, ww 8, pr 5 → 0 (не -3)', API.foodWorkers() === 0); }
// foodWorkers: нормальный случай
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 10 });
  check('foodWorkers: 100-20-10 = 70', API.foodWorkers() === 70); }

// clampRoles: no-op при sum ≤ people
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 30 });
  API.clampRoles();
  check('clampRoles: sum ≤ people — no-op', S().woodWorkers === 60 && S().priests === 30); }

// clampRoles: sum > people → scale, sum ≤ people, ww ≤ people
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 70, priests: 40 });
  API.clampRoles();
  check('clampRoles: sum 110>100 → scale (ww 63, pr 37, sum 100)', S().woodWorkers === 63 && S().priests === 37 && S().woodWorkers + S().priests === 100); }

// tickScience: science + runSci растут на scienceRate
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 0, runSci: 0 });
  API.tickScience();
  const s = S();
  check('tickScience: science += rate (1%×100 = 1)', s.science === 1);
  check('tickScience: runSci += rate', s.runSci === 1); }

// gameTick: tick++ + порядок (food → science → clamp → save/UI)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
  const t0 = S().tick;
  API.gameTick();
  check('gameTick: tick++', S().tick === t0 + 1); }

// gameTick: рост работает в пайплайне (net > 0 → p растёт)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5, science: 0 });
  const p0 = S().people;
  API.gameTick();
  check('gameTick: p растёт при net>0', S().people > p0); }

console.log('---');
console.log('game_throw.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
