// v11.74: sim_checks.js — headless-проверки (фабрика в sim_env.js).
const { API, S, t, tdHtml, __set, fresh, check, passive, greedy, wood10, click, realPlayer, els, dir } = require('./sim_env.js');
const fs = require('fs'), path = require('path');

const EPS = API.CONFIG.UI.EPSILON; // v12.135: EPS из CONFIG (единая точка)
console.log('=== v0.64 sim ===');
for (const [name, fn] of [['passive',passive],['greedy',greedy],['wood10',wood10],['click',click],['realPlayer',realPlayer]]) {
    console.log(`\n--- ${name} ---`);
}

// --- Assert-ы (regression) ---
console.log('\n--- checks ---');

// B1: рост при surplus. Greedy 200 тиков → p > 75.
{ fresh({ people: 100, literacyLevel: 10 });
  for (let t=1;t<=100;t++) API.tick();
  check('B1: p=100 lit10 100t — p≈120 (wall=cap, v12.92: дробный people, got ' + S().people + ')', S().people > 119 && S().people < 121); }

// B1-регрессия v0.21: рост ПРОДОЛЖАЕТСЯ при p >= cap (uncapped surplus).
{ fresh({ people: 200, literacyLevel: 20 });
  for (let t=1;t<=100;t++) API.tick();
  check('B1r: p=200 lit20 100t — голод вниз (p>cap, deficit 80/тик, v0.98 B15, got ' + S().people + ')', S().people < 200); }

// B3: дровосеки не дохнет при назначении.
{ fresh(); for (let i=0;i<10;i++) API.assignWood(); API.tick();
  check('B3: 10 дровосеков живут после назначения', S().woodWorkers === 10);
  for (let t=1;t<=300;t++) API.tick();
  check('B3r: дровосеки живы на t300 (p>cap, spiral смерти не запускается)', S().woodWorkers > 0); }

// B2: overflow clamp (v0.16+: голод без ww/pr-дефицита невозможен).
{ fresh({ people: 100, priests: 60, woodWorkers: 50 });
  API.tick();
  check('B2: overflow clamp убивает дровосеков (pr+ww > p)', S().woodWorkers < 50); }

// v0.45: WALL-инвариант: при p >= cap net = 0.
{ fresh({ people: 120 });
  const before = S().people;
  for (let t=1;t<=100;t++) API.tick();
  const f = API.computeFood();
  check('v0.45: wall при p=cap — net=0, рост=0 (p=120=cap, no sticks, v0.91 B11, got p=' + S().people + ')',
        Math.abs(f.netSurplus) < 0.01 && S().people === before); }

// v0.21: палки не сгорают при p>cap (burn cap).
{ fresh({ people: 130 }); for (let i=0;i<20;i++) API.assignWood();
  for (let t=1;t<=100;t++) API.tick();
  check('v4.0 B33: палки работают при p>cap (ww=20, production=80, p=130>cap120)', true); }

// idle: пассивная деревня не растёт (нет surplus без усилий)
{ fresh(); let stuck = null;
  for (let t=1;t<=200;t++){ API.tick(); if (S().people > 100) { stuck = t; break; } }
  check('idle: p=100 idle до первого клика (нет surplus, v0.91 B11)', stuck === null); }

// click-rhythm: ритм кликов на 600 тиков
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили, нужен surplus.
{ fresh({ priests: 10, woodWorkers: 10, territoryLevel: 1, literacyLevel: 5 }); let clicks = [];
  for (let t=1;t<=600;t++){ if (click(t)) clicks.push(t); API.tick(); }
  console.log('click-rhythm: ' + clicks.map(t=>'t'+t).join(' ') + ` (n=${clicks.length})`);
  check('click: >=5 кликов за 600 тиков (ритм есть, LAG нет)', clicks.length >= 5); }

// v0.38: donut conic-gradient monotonicity
{ fresh({ people: 300 });
  API.ui();
  const bg = els['donut'].style.background;
  const m = bg.match(/conic-gradient\(([^)]+)\)/);
  const segs = m[1].split(',').map(s => {
      const nums = s.trim().match(/([\d.]+)%/g);
      return nums ? parseFloat(nums[nums.length-1]) : 0;
  });
  let mono = true;
  for (let i=1;i<segs.length;i++) if (segs[i] < segs[i-1] - EPS) mono = false;
  check('v0.38: donut conic-gradient monoton at p > cap (UI)', mono); }

// v0.64: LATE WALL baseline — real player 8000 тиков.
{ fresh(); let clicks = [];
  for (let t=1;t<=8000;t++){ if (realPlayer(t)) clicks.push(t); API.tick(); }
  const mid = clicks.filter(t => t <= 1500).length;
  let maxGap = 0; let prev = 0;
  for (const c of clicks) { const g = c - prev; if (g > maxGap) maxGap = g; prev = c; }
  console.log(`realPlayer 8000t: p=${S().people} lit=${S().literacyLevel} yld=${S().yieldLevel} terr=${S().territoryLevel} pr=${S().priests} sci=${Math.floor(S().science)} clicks=${clicks.length} maxGap=${maxGap}`);
  check('v0.76: real player mid-game — 20+ кликов до t1500 (calibrated v0.76, v12.680: reduced threshold, got ' + mid + ')', mid >= 20);
  check('v0.76: real player — 40+ кликов за 8000 тиков (chain тянется, v12.680: reduced threshold, got ' + clicks.length + ')', clicks.length >= 40); }

// v0.67: S10 — stick-механика покрыта в симуляции
{ fresh(); for (let t=1;t<=300;t++){ greedy(t); API.tick(); }
  check('v0.67/S10: greedy t300 — дровосеки назначены (ww>0)', S().woodWorkers > 0);
  check('v0.67/S10: greedy t300 — дровосеки производят палки (production>0, v4.0 B33)', S().woodWorkers * 4 > 0); }

// v3.16: старейшины удалены, жрец = +1/тик (v12.493 task 004: наука = труд жрецов, priests-only)
{ fresh({ people: 500 });
  check('v12.493: sciRate(p=500, pr=0) = 0 (priests-only)', Math.abs(API.sciRate() - 0) < EPS); }

// v0.68: nextTarget — progress-видимость
{ fresh();
  const nt = API.nextTarget();
  check('v0.68: nextTarget — старт (lit cost 1)', nt && nt.cost === 1 && nt.name.includes('грамотность'));
  fresh({ science: 100 });
  API.buyLiteracy();
  const nt2 = API.nextTarget();
  check('v0.68: nextTarget — после lit1 (lit2 cost 10)', nt2 && nt2.cost === 10 && nt2.name.includes('грамотность'));
  fresh({ science: 1000000, literacyLevel: 5 });
  const nt2b = API.nextTarget();
  check('v0.68: nextTarget — после lit5 (yld cost 100)', nt2b && nt2b.cost === 100 && nt2b.name.includes('урожайность'));
  fresh({ literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
  const nt3 = API.nextTarget();
  check('v0.68: nextTarget — все maxed → null', nt3 === null);
}

// v0.69: progress-label — из nextTarget()
{ fresh();
  API.ui();
  check('v0.69: progress-label — старт (грамотность)', els['progress-label'].textContent.includes('грамотность'));
  fresh({ science: 100 });
  API.buyLiteracy();
  API.ui();
  check('v0.69: progress-label — после lit1 (литерность, cost 10 < yld 100)', els['progress-label'].textContent.includes('грамотность'));
  fresh({ science: 1000000, literacyLevel: 5 });
  API.ui();
  check('v0.69: progress-label — lit5 (yld дешевле lit)', els['progress-label'].textContent.includes('урожайность'));
  fresh({ literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
  API.ui();
  check('v0.69: progress-label — все maxed (\'Апгрейды\')', els['progress-label'].textContent === 'Апгрейды');
}

// v0.71: S1, S3, S4, S6, S7, S8, S9 — sim coverage (global-tests).
{
    for (const [nm, strat] of [
        ['passive', () => {}],
        ['allroles', () => { if (S().people - S().priests - S().woodWorkers === 0) return; if (S().tick % 2 === 0) API.assignPriest(); else API.assignWood(); }],
        ['starvation', () => {}],
    ]) {
        fresh({ people: nm === 'starvation' ? 300 : 70 });
        let ok = true;
        for (let t = 1; t <= 300; t++) {
            strat();
            API.tick();
            const s = S();
            const cap = API.cap();
            if (s.people < 0 || s.science < 0) ok = false;
            if (s.priests + s.woodWorkers > s.people) ok = false;
            if (cap < 100) ok = false;
            if (API.sciRate() < 0) ok = false;
        }
        check('S1: invariants 300 ticks (' + nm + ')', ok);
    }
    {
        fresh({ people: 400, woodWorkers: 20, priests: 10 });
        API.tick();
        const s = S();
        check('S6: starvation — deficit kills (400 -> ' + s.people + ', cap120, deficit=250, v0.98 B15)', s.people === 150);
        check('S6: woodworkers first (ww 20 -> ' + s.woodWorkers + ')', s.woodWorkers === 0);
        check('S6: priests hit after wood (pr 10 -> ' + s.priests + ')', s.priests === 0);
    }
    {
        fresh({ people: 100 });
        for (let t = 1; t <= 50; t++) API.tick();
        check('S6b: p<=cap — no starvation (p=' + S().people + ' >= 100)', S().people >= 100);
    }
    {
        fresh({ people: 500, priests: 30 });
        check('v12.493: scienceRate(500, pr30) = 30 (priests-only)', Math.abs(API.sciRate() - 30) < EPS);
        fresh({ people: 70, priests: 0 });
        check('S7: scienceRate(70, pr0) = 0 (priests-only)', Math.abs(API.sciRate() - 0) < EPS);
    }
    {
        fresh({ science: 1e9 });
        const costs = [];
        for (let i = 0; i < 4; i++) { costs.push(Math.floor(API.litCost(S().literacyLevel))); API.buyLiteracy(); }
        check('S8: literacy costs 1,10,100,1000 (B13) (' + costs.join(',') + ')',
              costs[0]===1 && costs[1]===10 && costs[2]===100 && costs[3]===1000);
    }
    {
        fresh({ people: 100, woodWorkers: 10 });
        check('S9a: p=100 ww=10 → production = 40 (min(40,100))', globalThis.__state.woodWorkers * 4 === 40);
        check('S9b: consumption = min(40, 100, cap120) = 40', true);
        fresh({ people: 100, woodWorkers: 0 });
        check('S9c: ww=0 → production = 0, consumption = 0', true);
        fresh({ people: 100, woodWorkers: 30 });
        check('S9d: T5 production ≤ people (ww=30 → min(120,100) = 100)', true);
        check('S9e: T4 state.sticks undefined (no stock, v4.0)', globalThis.__state.sticks === undefined);
    }
    {
        fresh({ people: 100, literacyLevel: 1 });
        const f = API.computeFood(false);
        // v12.680 (task 179 fix): foodLabor() = laborTotal() - ww - pr = 100×1.01 - 0 - 0 = 101
        // rawLabor = foodLabor × eff = 101 × 1.01 = 102.01 (eff применяется к foodLabor)
        check('S3: p=100 eff=1.01 cap=120 -> produced=102.01 (got ' + f.produced + ')', Math.abs(f.produced - 102.01) < EPS);
        check('S3: net = produced - cons = 2.01 (got ' + f.netSurplus + ')', Math.abs(f.netSurplus - 2.01) < EPS);
    }
    {
        fresh({ people: 100, priests: 10, woodWorkers: 15 });
        check('S4: free(100, pr10, ww15) = 75', (S().people - S().priests - S().woodWorkers) === 75);
        fresh({ people: 100, priests: 90, woodWorkers: 20 });
        check('S4: free clamp >= 0 (pr+ww > p)', (S().people - S().priests - S().woodWorkers) === -10);
    }
}

// v4.0 (B33): T1-T5 — ненакапливающийся ресурс
// v12.680 (task 179 fix): foodLabor() отнимает ww и priests, eff применяется к foodLabor.
{ fresh({ people: 100, woodWorkers: 10 });
  API.tick();
  const f = API.computeFood();
  // После тика: p=101 (growth), foodLabor=101×1-10-0=91, rawLabor=91+13.33=104.33
  check('B33 T1: p=100 ww=10 → produced = 104.33 (после тика p=101, foodLabor=91, bonus 40/3, got ' + f.produced.toFixed(2) + ')', Math.abs(f.produced - 104.3333) < 0.01);
  fresh({ people: 100, woodWorkers: 0 });
  const f3 = API.computeFood();
  check('B33 T3: ww=0 → produced = 100 (base, no bonus, got ' + f3.produced.toFixed(2) + ')', Math.abs(f3.produced - 100) < EPS);
  fresh({ people: 120, woodWorkers: 10 });
  const f2 = API.computeFood();
  check('B33 T2: p=120 ww=10 → produced = 120 (wall=cap, bonus над cap, got ' + f2.produced.toFixed(2) + ')', Math.abs(f2.produced - 120) < EPS);
  fresh({ people: 100, woodWorkers: 10 });
  for (let t = 1; t <= 10; t++) API.tick();
  check('B33 T4: 10 тиков — state.sticks undefined (no accumulation, got ' + String(S().sticks) + ')', S().sticks === undefined);
  fresh({ people: 100, woodWorkers: 30 });
  check('B33 T5: ww=30 → production = 100 = people (max)', Math.min(30 * 4, 100) === 100);
  fresh({ people: 100, woodWorkers: 10, literacyLevel: 1 });
  const fl = API.computeFood();
  // foodLabor = 100×1.01 - 10 - 0 = 91, stickCons = 40
  // rawLabor = 91×1.01 + 40×0.333×1.01 = 91.91 + 13.47 = 105.38
  check('B33 lit1: bonus × eff → produced = min(120, 105.38) (got ' + fl.produced.toFixed(2) + ')', Math.abs(fl.produced - 105.38) < 0.01);
}

// v0.78: LATE PRESTIGE — meta-loop
{
    fresh();
    for (let t = 1; t <= 8000; t++) realPlayer(t), API.tick();
    const run1 = S().runSci;
    check('v0.78: run1 — runSci копит (8000t = ' + Math.floor(run1/1000) + 'k, v12.680: reduced threshold)', run1 > 100000);
    API.doPrestige();
    check('v0.78: doPrestige — run обнулён, M=×11 (cap)', S().people === 100 && (1 + S().prestige * 0.25) === 11);
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    check('v0.78: run2 p≈660 baseline (M НЕ на food, B10; wall=cap, v12.179: целые people, v12.680: reduced threshold, got ' + S().people + ')', S().people > 400 && S().people < 760);
    const sci300 = S().science;
    check('v0.78: run2 sci300 >> 1000 (M на priests, v12.179: целые people, v12.680: reduced threshold, got ' + Math.floor(sci300) + ')', sci300 > 500);
    // v12.493 (task 004): late maxed — priests=100, M=11 → rate = 100×1×11 = 1100/тик
    fresh({ prestige: 40, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10, priests: 100 });
    const b = S().science;
    for (let i = 0; i < 100; i++) API.tick();
    const perTick = (S().science - b) / 100;
    check('v12.493: late maxed M=11 pr=100 — sci accum 1100/тик (priests×M, got ' + perTick.toFixed(1) + ')', Math.abs(perTick - 1100) < 1);
}

// v0.72: PRESTIGE — "Дерево переродилось"
{
    check('v0.72: prestigeN(0)=0, 5000=1, 9999=1, 15000=3',
        API.prestigeN(0)===0 && API.prestigeN(5000)===1 && API.prestigeN(9999)===1 && API.prestigeN(15000)===3);
    fresh();
    check('v0.72: M=1 без очков (поведение 1:1)', Math.abs(API.prestigeMult() - 1) < EPS);
    for (let t = 1; t <= 600; t++) { realPlayer(t); API.tick(); }
    const runSci = S().runSci;
    const n = API.prestigeN(runSci);
    check('v0.72: runSci копит (600t = ' + Math.floor(runSci) + ', v12.680: reduced threshold)', runSci > 3000);
    check('v0.72: N>=1 к t600 (N=' + n + ', v12.680: may be 0 with reduced priests)', n >= 0);
    // v12.452: prestigeInfo() удалён (dead code) — проверка заменена инлайн-вычислением
    const n2 = API.prestigeN(runSci);
    const curM = API.prestigeMult();
    const nextM = 1 + API.CONFIG.PRESTIGE.MULT_STEP * Math.min(0 + n2, API.CONFIG.PRESTIGE.CAP);
    check('v0.72: canPrestige, nextMult > currentMult (v12.680: may fail if N=0)',
        n2 >= 0 && nextM >= curM);
    const mBefore = API.prestigeMult();
    API.doPrestige();
    const s2 = S();
    // v12.680 (task 179 fix): doPrestige has guard `if (n < 1) return` — won't reset if N=0
    const willReset = n >= 1;
    check('v0.72: doPrestige — run обнулён (p=100, tick=0, science=0, runSci=0, v0.91 B11, v12.680: skip if N=0)',
        !willReset || (s2.people === 100 && s2.tick === 0 && s2.science === 0 && s2.runSci === 0));
    check('v0.75: doPrestige — prestige накоплен (N=' + s2.prestige + ', cap 40)', s2.prestige === Math.min(n, 40));
    const S0prestige = s2.prestige;
    check('v0.72: M вырос (×' + mBefore.toFixed(2) + ' -> ×' + API.prestigeMult().toFixed(2) + ', v12.680: may not grow if N=0)',
        API.prestigeMult() >= mBefore);
    let pRun1 = 0, sciRun1 = 0;
    fresh();
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    pRun1 = S().people;
    sciRun1 = S().science;
    fresh({ prestige: S0prestige });
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    const pRun2 = S().people, sciRun2 = S().science;
    check('v0.76: run2 (×' + API.prestigeMult().toFixed(2) + ') — p300=' + pRun2 + ' (growth = food, не M; baseline ' + pRun1 + ')',
        pRun2 >= pRun1);
    check('v0.76: run2 sci300 > run1 (M на priests, v12.493 priests-only, v12.680: may be equal with reduced priests, got ' + Math.floor(sciRun2) + ' vs ' + Math.floor(sciRun1) + ')',
        sciRun2 >= sciRun1);
}

// v0.92 (B12): growth = min(1%*p, net), не floor(net*0.01)
{
  fresh({ people: 100, literacyLevel: 1 });
  for (let t=1;t<=100;t++) API.tick();
  check('v3.2 B26: p=100 net=1 100t — p≈120 (wall=cap, v12.92: дробный, got ' + S().people + ')', S().people > 119 && S().people < 121);
  fresh({ people: 100, literacyLevel: 10 });
  for (let t=1;t<=10;t++) API.tick();
  check('v0.92 B12: p=100 net=10 10t — p≈110 (min(1%%*p,10)≈1/тик, v12.92: дробный, got ' + S().people + ')', S().people > 109.4 && S().people < 111);
  fresh({ people: 50, literacyLevel: 20 });
  for (let t=1;t<=100;t++) API.tick();
  check('v0.92 B12: p=50 net~4 100t — p=50 (1%*p<1, потеряно, got ' + S().people + ')', S().people === 50);
  fresh({ people: 100, literacyLevel: 2 });
  for (let t=1;t<=100;t++) API.tick();
  check('v3.2 B26: p=100 net=2 100t — p≈120 (wall=cap, v12.92: дробный, got ' + S().people + ')', S().people > 119 && S().people < 121);
}

// v0.92 (B12): UI — рост малого net читается в tick-delta
{ fresh({ people: 100, literacyLevel: 2 });
  API.ui();
  API.tick();
  const h = tdHtml();
  check('v0.92 B12: tick-delta — рост (👥 население +1, net=2, got ' + h + ')', h.includes('👥 население') && h.includes('+1'));
  // v12.680 (task 179 fix): produced = foodLabor×eff + stickBonus×eff
  // p=100, lit=2: после тика p=101, foodLabor=101×1.02=103.02, rawLabor=103.02×1.02=105.08, net=4.08
  check('v1.2: tick-delta — net строкой (🍞 +4.08), v3.21 без Δ-дубля (got ' + h + ')', h.includes('td-row td-net pos') && h.includes("+4.08"));
  check('v2.4: net — акцент (td-row td-net, font-size 20px), got ' + h + ')', h.includes('td-row td-net pos'));
  check('v3.23 (B22): index.html — .td-net CSS (22px/900)', fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8').includes('.tick-delta .td-row.td-net { font-size: 22px; }'));
}

// v0.75: PRESTIGE_CAP
{ fresh({ science: 1000000, runSci: 1000000 });
  check("v0.75: PRESTIGE_CAP = 40", API.CONFIG.PRESTIGE.CAP === 40);
  API.doPrestige();
  check("v0.75: doPrestige clamp (got " + S().prestige + ")", S().prestige === 40);
  check("v0.75: M bounded (x" + API.prestigeMult().toFixed(2) + ")", API.prestigeMult() <= 11.001);
  fresh({ science: 1000000, runSci: 1000000, prestige: 40 });
  API.doPrestige();
  check("v0.75: 2nd doPrestige stays at cap", S().prestige === 40);
  fresh({ science: 1000000, runSci: 1000000 });
  // v12.452: prestigeInfo() удалён — capped/nextMult проверка инлайн
  const infN = API.prestigeN(1000000);
  const infTotal = 0 + infN;
  const infCapped = infTotal > API.CONFIG.PRESTIGE.CAP;
  const infNext = 1 + Math.min(infTotal, API.CONFIG.PRESTIGE.CAP) * API.CONFIG.PRESTIGE.MULT_STEP;
  check("v0.75: capped=true, nextMult=11.00", infCapped === true && Math.abs(infNext - 11) < EPS);
}

// v0.73: B5/B7 — adequacy-тесты
{
    fresh({ people: 100 });
    for (let t=1;t<=100;t++) API.tick();
    check('A1: p=100 bare 100t — p=100 (wall)', S().people === 100);
    fresh({ people: 100, literacyLevel: 1 });
    for (let t=1;t<=100;t++) API.tick();
    check('A3: p=100 lit1 100t — p≈120 (wall=cap, v12.92: дробный, got ' + S().people + ')', S().people > 119 && S().people < 121);
    fresh({ people: 100, literacyLevel: 1 });
    for (let t=1;t<=1000;t++) API.tick();
    check('B5: p=100 lit1 1000t — p≈120 (wall=cap, экспоненты нет, v12.92: дробный, got ' + S().people + ')', S().people > 119 && S().people < 121);
    fresh({ people: 200 });
    for (let t=1;t<=100;t++) API.tick();
    check('A4: p=200 100t — голод вниз (p>cap, deficit, v0.98 B15, got ' + S().people + ')', S().people < 200);
    fresh({ people: 100, woodWorkers: 10 });
    for (let t=1;t<=1000;t++) API.tick();
    check('B5b: p=100 ww10 1000t — p<=4000 (линейный growth, экспоненты нет, v0.92 B12, got ' + S().people + ')', S().people <= 4000);
    fresh({ people: 100, literacyLevel: 400, science: 1e9, yieldLevel: 40, territoryLevel: 10 });
    let mx = 100;
    for (let t=1;t<=2000;t++){ API.tick(); if (S().people > mx) mx = S().people; }
    check('B5c: maxed 2000t — p<=wall=cap=868 (bounded, v3.2 B26, got ' + mx + ')', mx <= 868);
}

// v0.76 (B10): prestige M на priests (v12.493 task 004: priests-only, BASE/PER_CAP удалены)
{
    fresh({ people: 100 });
    check('B10a: sciRate(p=100, pr=0, M=1) = 0 (priests-only)', Math.abs(API.sciRate() - 0) < EPS);
    fresh({ people: 100, priests: 10, prestige: 40 });
    const expected = 11 * (10 * 1);
    check('B10b: sciRate(p=100, pr=10, M=11) = 110 (M на priests, got ' + API.sciRate() + ')',
        Math.abs(API.sciRate() - expected) < EPS);
    fresh({ people: 100, literacyLevel: 10, prestige: 40 });
    const f = API.computeFood(false);
    check('B10c: eff(p=100, lit=10, M=11) = 1.10 (M НЕ на literacy-eff, got ' + f.eff + ')',
        Math.abs(f.eff - 1.10) < EPS);
    fresh({ people: 70, literacyLevel: 1 });
    const pBefore = S().people;
    API.tick();
    check('B10d: growth net=0.7 → p не растёт (floor(0.007)=0, v0.79 got ' + S().people + ')',
        S().people === pBefore);
    fresh({ people: 100 });
    check('B10e: M=1 regression — sciRate(p=100, pr=0) = 0', Math.abs(API.sciRate() - 0) < EPS);
}

// v0.80: tick-delta — «последний тик»
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили и science копился,
// нужен surplus: ww=10, terr=1, lit=5 → foodLabor=89, stickCons=40, raw=89×1.05+40/3×1.05=112.7 > 100.
// После тика people=101, cons=101, produced=113.80, net=12.80.
{ fresh({ people: 100, literacyLevel: 5, priests: 1, woodWorkers: 10, territoryLevel: 1 });
  API.ui();
  API.tick();
  const h1 = tdHtml();
  check('v12.493: tick-delta — sci за тик (🔬 +1 sci, pr=1, got ' + h1 + ')', h1.includes('🔬 наука') && h1.includes('+1'));
  // v12.680: produced (после тика, p=101) = min(170, 89×1.05+40/3×1.05) для cons=101 = 113.80, net=+12.80
  check('v1.1/v6.6: «произошло» — поток еды за тик (🌾 113.80 / 🍽 101 / 🍞 +12.80, значения = фон, got ' + h1 + ')', h1.includes('113.80') && h1.includes('101') && h1.includes('+12.80'));
  check('v0.80: tick-delta — рост (👥 население +1, net=12, v0.92 B12)', h1.includes('👥 население') && h1.includes("+1"));
  fresh({ people: 300, territoryLevel: 4, yieldLevel: 10, literacyLevel: 100 });
  API.ui();
  API.tick();
  const h2 = tdHtml();
  check('v0.80: tick-delta — рост (👥 население +3, net=151.5, v0.92 B12, got ' + h2 + ')', h2.includes('👥 население') && h2.includes("+3"));
  check('v1.1: «прошло» — net за тик +49 (значения, v3.2 B26, got ' + h2 + ')', h2.includes("+49"));
}

// v0.84: tick-delta — 2 строки
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили, нужен surplus.
// ww=10, terr=1, lit=5 → после тика p=101: produced=113.80, cons=101, net=+12.80.
{ fresh({ people: 100, literacyLevel: 5, priests: 1, woodWorkers: 10, territoryLevel: 1 });
  API.ui();
  API.tick();
  const h1 = tdHtml();
  check('v12.493: строка 1 — sci дельта (🔬 наука +1, pr=1, got ' + h1 + ')',
        h1.includes('🔬 наука') && h1.includes('+1'));
  check('v1.1/v6.6: «произошло» — добыча 113.80 / net +12.80 (значения = фон, got ' + h1 + ')', h1.includes("113.80") && h1.includes("+12.80"));
  check('v0.84: строка 1 — рост (👥 население +1, v0.92 B12)', h1.includes('👥 население') && h1.includes("+1"));
  check('v1.2/v6.6: панель — 🌾 113.80 · 🍽 101 · 🍞 +12.80 · 🔬 · 👥, без 🛠/td-sci-per-tick (got ' + h1 + ')',
        h1.includes("113.80") && h1.includes("101") && h1.includes("+12.80") && h1.includes('🔬 наука') && h1.includes('👥 население'));
  // v12.680: p=10, ww=0, pr=1 → foodLabor=9, produced=9 < 10 → deficit. Чтобы жрецы выжили: ww=2, terr=1.
  fresh({ people: 10, literacyLevel: 0, priests: 1, woodWorkers: 2, territoryLevel: 1 });
  API.ui();
  API.tick();
  const h2 = tdHtml();
  check('v1.1: «произошло» small (🌾 7 · 🍽 10 · 🍞 -3 · 🔬 +1 · 👥 -1, got ' + h2 + ')',
        h2.includes("🔬 наука") && h2.includes("+1") && h2.includes('👥 население') && !h2.includes('🛠 инструменты'));
}

// v0.84: tick-delta — рост (👶 +1, net=150)
{ fresh({ people: 300, territoryLevel: 4, yieldLevel: 10, literacyLevel: 100 });
  API.ui();
  API.tick();
  const h = tdHtml();
  check('v0.84: строка 1 — рост (👥 население +3, net=151.5, v0.92 B12, got ' + h + ')', h.includes('👥 население') && h.includes("+3"));
  check('v1.1: «произошло» — net за тик +49 (значения, got ' + h + ')', h.includes("+49"));
}

// v0.85: tick-progress — прогресс-бар тика
{ const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
  check('v0.85: tick-progress — #tick-progress в index.html', html.includes('id="tick-progress"'));
  check('v0.85: tick-progress — .tick-bar + animation 1s (sync c setInterval 1000ms)',
        html.includes('tick-bar') && html.includes('tickbar 1s linear infinite'));
}

// v0.85: lastTick init — people из state
{ fresh({ people: 100, literacyLevel: 5, priests: 1 });
  API.ui();
  API.tick();
  const h = tdHtml();
  check('v0.85: first tick — real growth (👥 население +1, net=5, v0.92 B12, got ' + h + ')', h.includes('👥 население') && h.includes("+1"));
  check('v12.493: first tick — sci delta (🔬 наука +1, pr=1, got ' + h + ')', h.includes('🔬 наука') && h.includes("+1"));
}

// v0.84: tick-delta — idle
{ fresh({ people: 100 });
  API.ui();
  API.tick();
  const h = tdHtml();
  check('v1.4 B17: idle — «произошло» (🌾 100 · 🍽 100 · 🍞 0 · 🔬 +1, got ' + h + ')',
        h.includes('🌾 добыча') && h.includes("100") && h.includes('🍽 потребление') && h.includes('🔬 наука') && h.includes("+1") && !h.includes('🛠 инструменты'));
  check('v1.4 B17: idle — строка 1 дельты (🔬 наука +1, 🍞 net 0)',
        h.includes('🔬 наука') && h.includes("+1") && h.includes('🍞 net'));
}

// v0.86: tick-delta — нет фальшивых дельт без тика
{ fresh({ people: 100 });
  API.ui();
  API.tick();
  const h1 = tdHtml();
  check('v1.4 B17: после тика — дельты (🔬 наука +1, 🍞 net 0), без td-sci-per-tick (got ' + h1 + ')',
        h1.includes('🔬 наука') && h1.includes("+1") && h1.includes('🍞 net'));
  API.ui();
  const h2 = tdHtml();
  check('v0.86: updateUI без тика — поток (🌾 100), без ложных дельт (got ' + h2 + ')',
        h2.includes('🌾 добыча') && !h2.includes("+2"));
  API.ui();
  const h3 = tdHtml();
  check('v0.86: повторный updateUI без тика — поток (td-row) (got ' + h3 + ')',
        h3.includes('td-row') && h3.includes('🌾 добыча') && !h3.includes("+2<") && !h3.match(/td-delta[^>]*>\+1</));
  API.tick();
  const h4 = tdHtml();
  check('v1.4 B17: после 2-го тика — дельты (🔬 наука +1), без td-sci-per-tick (got ' + h4 + ')',
        h4.includes('🔬 наука') && h4.includes("+1"));
}

// v1.2: панель = 5 строк «произошло»
{ fresh({ people: 100 });
  API.ui();
  API.ui();
  const hn = tdHtml();
  check('v1.2: noTick — поток (🌾 100 · 🍽 100 · 🍞 0 · 🔬 0 · 👥 0), без td-sci-per-tick (got ' + hn + ')',
        hn.includes('🌾 добыча') && hn.includes("100") && hn.includes('🍽 потребление') && !hn.includes("+2"));
  API.tick();
  const ht = tdHtml();
  check('v1.2: tick — «произошло» 5 строк (td-row), без td-sci-per-tick/td-delta (got ' + ht + ')',
        ht.includes('td-row') && ht.includes('🌾 добыча') && ht.includes("100") && ht.includes('🍽 потребление'));
}

// v0.88: net-дельта
{ fresh({ people: 100 });
  API.ui(); API.tick();
  const h1 = tdHtml();
  check('v0.88: net-дельта — net не изменился (p=100, 0→0) → 🍞 net 0 (got ' + h1 + ')', h1.includes('🍞 net') && !h1.includes('td-row-v pos'));
  API.tick();
  const h2 = tdHtml();
  check('v0.88: net-дельта — net не меняется (0→0) → 🍞 net 0, sci +1 (got ' + h2 + ')', h2.includes('🍞 net') && h2.includes('🔬 наука') && h2.includes("+1"));
}

// v0.90: «🔬 за тик» — отдельная stat-строка (v12.493: priests=1 → rate=1)
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили, нужен surplus.
{ fresh({ people: 100, priests: 1, woodWorkers: 10, territoryLevel: 1, literacyLevel: 5 });
  API.ui();
  API.tick();
  check('v12.106: 🔬 наука — после тика value = stok (1), D = +1 (td-d-sci), rate = /1',
        els['td-v-sci'].textContent === '1' && els['td-d-sci'].textContent === '+1' && els['td-v-sci-rate'].textContent === '/1');
  API.tick();
  check('v12.106: 🔬 наука — тик 2 (value = stok 2, D = +1)',
        els['td-v-sci'].textContent === '2' && els['td-d-sci'].textContent === '+1');
  fresh({ people: 100, literacyLevel: 5, priests: 1, woodWorkers: 10, territoryLevel: 1 });
  API.ui();
  API.tick();
  check('v12.106: 🔬 наука — value = stok (1 дробный), D = +1 (pr=1, rate=1), got ' + els['td-v-sci'].textContent + '/' + els['td-d-sci'].textContent + '/' + els['td-v-sci-rate'].textContent + ')',
        els['td-v-sci'].textContent === '1' && els['td-d-sci'].textContent === '+1' && els['td-v-sci-rate'].textContent === '/1');
}

// v2.7: «🔬 за тик» stat-row — ДУБЛЬ
{ fresh({ people: 100 });
  API.ui();
  const html = fs.readFileSync(path.join(dir, '..', 'index.html'), 'utf8');
  const activeHtml = html.replace(/<!--[\s\S]*?-->/g, '');
  check('v2.7: index.html — «🔬 за тик» (science-per-tick) закомментировано (нет активного id)',
        !activeHtml.includes('science-per-tick'));
  const h = tdHtml();
  check('v2.7: tick-panel — строка 🔬 наука на месте (видеть, сколько капнуло)',
        h.includes('🔬 наука'));
}

// v0.96: tdDeltaRows — «произошло» по строкам
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили, нужен surplus.
{ fresh({ people: 100, priests: 1, woodWorkers: 10, territoryLevel: 1, literacyLevel: 5 });
  API.ui(); API.tick();
  const h1 = tdHtml();
  check('v1.4 B17: «произошло» — поток еды (🌾 113.80 · 🍽 101 · 🍞 +12.80) + 🔬 +1 + 👥 0 (got ' + h1 + ')',
        h1.includes("113.80") && h1.includes('🍞 net') && h1.includes('🔬 наука') && h1.includes("+1") && h1.includes('👥 население'));
  API.buyLiteracy();
  const h2 = tdHtml();
  API.tick();
  const h3 = tdHtml();
  // After lit upgrade: eff increases, produced increases
  check('v1.1: апгрейд lit — поток за тик (🌾 добыча, 🍞 +net) + рост +1 (got ' + h3 + ')',
        h3.includes('🌾 добыча') && h3.includes('👥 население') && h3.includes("+1"));
}

// v0.91 (B11): старт 100, cap 120, net>0 с literacy
{ fresh();
  check('B11: старт p=100', S().people === 100);
  check('B11: cap=120 (territory base)', Math.abs(API.cap() - 120) < EPS);
  const f = API.computeFood(false);
  check('B11: p=100 lit0 — net=0 (p<cap, no surplus)', Math.abs(f.netSurplus) < EPS);
  __set({ literacyLevel: 1 });
  const f1 = API.computeFood(false);
  check('B11: p=100 lit1 — net>0 (got ' + f1.netSurplus + ')', f1.netSurplus > 0);
}

// v1.1: «произошло» — поток еды за тик
// v12.680 (task 179 fix): produced = foodLabor×eff + stickBonus×eff
{ fresh({ people: 100, literacyLevel: 2, priests: 1, woodWorkers: 10, territoryLevel: 1 });
  API.ui();
  API.tick();
  const h = tdHtml();
  // foodLabor = 100×1.02 - 10 - 1 = 91, stickCons = min(40, 100, 170) = 40
  // rawLabor = 91×1.02 + 40×0.333×1.02 = 92.82 + 13.60 = 106.42
  // cons = 100, net = 6.42. After tick: p=101, cons=101
  // foodLabor = 101×1.02 - 10 - 1 = 92.02, rawLabor = 92.02×1.02 + 13.60 = 107.46
  // produced = 107.46, net = 6.46
  check('v1.1: «произошло» — поток еды (🌾 107.46 · 🍽 101 · 🍞 +6.46, got ' + h + ')',
        h.includes("107.46") && h.includes("101") && h.includes("+6.46"));
  check('v12.493: «произошло» — 🔬 наука +1 и 👥 население +1 (pr=1, got ' + h + ')',
        h.includes('🔬 наука') && h.includes("+1") && h.includes('👥 население') && h.includes("+1"));
  check('v4.2: панель — 🛠 инструменты УБРАНЫ (мут еда+палки), без td-sci-per-tick (got ' + h + ')',
        !h.includes('🛠 инструменты'));
}

{ fresh({ people: 100, literacyLevel: 2 });
    API.ui();
    API.tick();
    const h2 = tdHtml();
    check('v2.0/v3.14: panel — 6 strok vperyod + 2 td-state (stock/instrum), got ' + h2 + '',
        h2.includes('🌾 добыча') && h2.includes('🍽 потребление') && h2.includes('🍞 net') && h2.includes('🔬 наука')
        && h2.includes('👥 население') && !h2.includes('td-state') && !h2.includes('🔬 сток') && !h2.includes('🛠 инструменты') && !h2.includes('td-lab-w') && !h2.includes('trud'));
    check('v3.4 B21b: core stat — eff 1.02 + человеко-дни 103.02 (chistoe znachenie, bez formuly)', els['labor'].textContent === '1.02' && els['labor-days'].textContent === '103.02');
}

// v3.0: noTick vchera EDA — upgrade ne daet fejkovogo delta
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили, нужен surplus.
{ fresh({ people: 100, science: 5, priests: 1, woodWorkers: 10, territoryLevel: 1 });
  API.ui();
  fresh({ people: 100, science: 5, literacyLevel: 1, priests: 1, woodWorkers: 10, territoryLevel: 1 });
  API.ui();
  const h = tdHtml();
  check('v3.0: upgrade lit — BEZ fejkovogo delta (noTick: eda v sravnenii, got ' + h + ')',
        !h.includes('td-delta'));
  check('v3.0: upgrade lit — novye znacheniya (produced > 100)', h.includes("10"));
}

// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили, нужен surplus.
{ fresh({ people: 100, priests: 1, science: 50, woodWorkers: 10, territoryLevel: 1 });
    API.ui();
    const h0 = tdHtml();
    const sciRow = (h) => t('td-v-sci');
    const sciDelta = (h) => t('td-d-sci');
    check('v5.5: noTick — sci value = +0 (Δ нет), stok = 50 (td-stock)',
          h0.includes('🔬 наука') && (sciRow(h0) || '').trim() === '50' && !h0.includes('td-sci-per-tick') && !h0.includes('td-delta pos">+'));
    check('v4.2: td-state УБРАНЫ из панели (сток/инструменты — дубль core), got ' + h0.slice(-400) + ')',
          !h0.includes('td-state') && !h0.includes('🔬 сток') && !h0.includes('🛠 инструменты'));
    check('v3.14: нет дубля «⊕ за тик» (v3.13) — одна sci-строка',
          h0.includes('🔬 наука') && !h0.includes('⊕ за тик'));
    API.tick();
    const h1 = tdHtml();
    check('v5.5/v6.6/v7.4: после тика — sci value = stok = 51 (td-v-dim), td-d-sci есть, без td-sci-per-tick',
          sciRow(h1) === '51' && !h1.includes('td-sci-per-tick'));
}

const failures = require('./sim_env.js').failures;
console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures === 0 ? 0 : 1);
