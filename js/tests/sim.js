// Sim v0.16: headless, eval всех js/*.js в одном scope
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const document = { getElementById(){ return { textContent:'', style:{}, disabled:false }; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, cap: foodCapSlots, buyYield, buyLiteracy, expand: expandTerritory, assignPriest, assignWood };');
const API = factory(localStorage, document);
const S = () => API.state();

function fresh(over={}) { API.setState({ ...API.DEFAULT(), ...over }); }

function sim(strategy, ticks) {
    fresh();
    let rows = [];
    for (let t = 1; t <= ticks; t++) {
        strategy(t);
        API.tick();
        const s = S();
        if ([50,100,200,300,600,1200].includes(t))
            rows.push(`t${t}: p=${s.people} cap=${Math.round(API.cap())} lit=${s.literacyLevel} terr=${s.territoryLevel} yld=${s.yieldLevel} ww=${s.woodWorkers} pr=${s.priests} sci=${Math.floor(s.science)} sticks=${Math.floor(s.sticks)}`);
    }
    return rows;
}

// Стратегии
const passive = () => {};
const greedy = (t) => {
    const s = S();
    // жрецы: держать 10% (назначение раз в 10 тиков)
    if (t % 10 === 0) { const target = Math.floor(s.people*0.1); while (s.priests < target && S().people - S().priests - S().woodWorkers > 0) API.assignPriest(); }
    // дровосеки: 15%
    if (t % 10 === 0) { const target = Math.floor(s.people*0.15); while (S().woodWorkers < target && S().people - S().priests - S().woodWorkers > 0) API.assignWood(); }
    const s2 = S();
    // покупать: literacy пока дёшево, yield, territory (порядок: lit < 10, yield, territory)
    while (s2.literacyLevel < 10 && s2.science >= s2.literacyCost) API.buyLiteracy();
    while (S().yieldLevel < 10 && S().science >= 100*Math.pow(2,S().yieldLevel)) API.buyYield();
    while (S().territoryLevel < 5 && S().science >= 500*Math.pow(2,S().territoryLevel)) API.expand();
};
const wood10 = (t) => { if (t === 1) { for (let i=0;i<10;i++) API.assignWood(); } };
const litOnly = (t) => { if (t === 1) API.buyLiteracy(); };
const full = (t) => {
    // 20% жрецы, 30% дровосеки, всё наука в yield/territory
    if (t % 5 === 0) {
        let target = Math.floor(S().people*0.2);
        while (S().priests < target && S().people - S().priests - S().woodWorkers > 0) API.assignPriest();
        target = Math.floor(S().people*0.3);
        while (S().woodWorkers < target && S().people - S().priests - S().woodWorkers > 0) API.assignWood();
    }
    while (S().science >= 100*Math.pow(2,S().yieldLevel)) API.buyYield();
    while (S().science >= 500*Math.pow(2,S().territoryLevel)) API.expand();
};

console.log('=== v0.16 sim (committed code) ===');
for (const [name, fn] of [['passive',passive],['greedy',greedy],['wood10',wood10],['litOnly',litOnly],['full',full]]) {
    console.log(`\n--- ${name} ---`);
    for (const r of sim(fn, 1200)) console.log(r);
}

// idle wall: где останавливается без действий
fresh();
let stuckAt = null;
for (let t=1;t<=300;t++){ API.tick(); const p=S().people; if (t>=30 && p===70) { stuckAt=t; break; } }
console.log('\nidle: остановка на 70 с тика', stuckAt ?? 'не остановилась за 300t');
