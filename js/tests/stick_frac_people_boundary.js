// v12.139: stick.js boundary — ДРОБНЫЕ people (applyGrowth v12.92) в people-limited branch.
// Глобал «Проблемы: cap, палки». stickProduction = min(ww×4, p): people-limited (ww×4 > p)
// с ЦЕЛЫМ p покрыто E1-E10 (equipment_boundary). ДРОБНЫЙ p — gap.
// Факт (код не тронут): production = p (дробный, не floor/round), consumption дробный,
// bonus дробный, net дробный (surplus). F1-F12.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, foodCapSlots, computeFood, getLaborEff, tick: gameTick }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const EPS = API.EPS(); // v12.131: EPS из CONFIG (единая точка)
const approx = (a, b) => Math.abs(a - b) < EPS;
const st = (people, ww, extra = {}) => API.setState({ ...API.DEFAULT(), people, woodWorkers: ww, priests: 0, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0, science: 0, ...extra });

// F1: people-limited branch — дробный p (ww×4 > p): production = p (дробный)
{
    st(25.3, 7); // 7×4=28 > 25.3 → people-limited
    check('F1a: p=25.3 ww=7 → production=25.3 (people-limited, дробный)', approx(API.stickProduction(), 25.3));
    // floor(25.3)=25, round=25 — НЕ floor/round, ровно p
    check('F1b: production ≠ floor(p)=25', API.stickProduction() !== 25);
    check('F1c: production ≠ round(p)=25', API.stickProduction() !== 25);
}

// F2: p=25 (целый) → production=25 (boundary: дробная часть 0)
{
    st(25, 7); // 7×4=28 > 25 → people-limited
    check('F2a: p=25 ww=7 → production=25 (целый, people-limited)', API.stickProduction() === 25);
}

// F3: p=27.9 ww=7 → production=27.9 (ww×4=28 > 27.9, people-limited, дробный)
{
    st(27.9, 7);
    check('F3a: p=27.9 ww=7 → production=27.9 (people-limited, дробный)', approx(API.stickProduction(), 27.9));
}

// F4: p=28 ww=7 → production=28 (ровно: ww×4 = p, обе ветки дают 28)
{
    st(28, 7);
    check('F4a: p=28 ww=7 → production=28 (ровно wall: ww×4=p)', API.stickProduction() === 28);
}

// F5: p=28.1 ww=7 → production=28 (ww×4=28 < 28.1, ww-limited, НЕ people-limited)
{
    st(28.1, 7);
    check('F5a: p=28.1 ww=7 → production=28 (ww-limited, не people-limited)', API.stickProduction() === 28);
}

// F6: consumption — дробный (people-limited: cons = min(prod, p, cap) = p)
{
    st(25.3, 7);
    check('F6a: p=25.3 ww=7 → consumption=25.3 (people-limited, дробный)', approx(API.stickConsumption(), 25.3));
    check('F6b: cap=120 > p=25.3 (cap не ограничивает)', API.foodCapSlots() === 120);
}

// F7: bonus — дробный (consumed × 1/3 × eff, eff=1)
{
    st(25.3, 7);
    check('F7a: p=25.3 → bonus=25.3/3 (дробный)', approx(API.stickBonusLabor(), 25.3 / 3));
    // ≠ floor(25.3)/3 = 25/3 (bonus не floor-ует)
    check('F7b: bonus ≠ floor(p)/3=25/3', !approx(API.stickBonusLabor(), 25 / 3));
}

// F8: computeFood net — дробный (produced = p + bonus, cons = p → net = bonus)
// v12.680 (task 179): foodLabor() fix — only food workers produce. p=25.3, ww=7 → foodLabor=18.3.
// produced = min(cap, foodLabor×eff + stickCons/3×eff) = min(120, 18.3 + 25.3/3) = 26.73
// net = 26.73 - 25.3 = 1.43
{
    st(25.3, 7);
    const f = API.computeFood();
    check('F8a: p=25.3 → produced=26.73 (foodLabor+bonus, дробный)', approx(f.produced, 26.733333333333334));
    check('F8b: net=1.43 (дробный surplus)', approx(f.netSurplus, 1.4333333333333336));
}

// F9: дробный p + lit (eff>1): bonus = consumed × 1/3 × eff
{
    st(25.3, 7, { literacyLevel: 10 }); // eff = 1 + 10×0.01 = 1.1
    check('F9a: p=25.3 lit=10 → eff=1.1', approx(API.getLaborEff(), 1.1));
    check('F9b: bonus=25.3/3×1.1 (дробный × eff)', approx(API.stickBonusLabor(), 25.3 / 3 * 1.1));
}

// F10: monotonicity — дробный p rising → production rising (people-limited)
{
    st(25.0, 7); const p0 = API.stickProduction();
    st(25.3, 7); const p1 = API.stickProduction();
    st(25.9, 7); const p2 = API.stickProduction();
    check('F10a: monotonicity 25.0 < 25.3 < 25.9 → prod rising', p0 < p1 && p1 < p2);
    check('F10b: prod(25.9)=25.9 (people-limited)', approx(p2, 25.9));
}

// F11: gameTick — growth-gate (applyGrowth: growth < 1 → нет роста).
// p=25.3, ww=7: net=bonus=8.43, growth=min(1%×25.3, 8.43)=0.253 < 1 → no growth → p стабилен.
// Факт (код не тронут): dробный p < 100 → growth < 1 → wall (нет роста, даже с stick-bonus).
{
    st(25.3, 7);
    for (let i = 0; i < 20; i++) API.tick();
    check('F11a: 20 тиков → p=25.3 (growth=0.253 < 1 → no growth, stable)', approx(API.state().people, 25.3));
    check('F11b: p finite (нет NaN/Infinity)', isFinite(API.state().people));
    check('F11c: production ≤ p (invariant после ticks)', API.stickProduction() <= API.state().people + EPS);
}

// F12: invariance — cons ≤ prod (дробный, EPS)
{
    for (const p of [10.1, 25.3, 27.9, 28.1, 50.7]) {
        st(p, 7);
        if (API.stickConsumption() > API.stickProduction() + EPS) {
            check('F12a: cons ≤ prod (p=' + p + ')', false);
            break;
        }
    }
    st(25.3, 7);
    check('F12b: cons ≤ prod (все 5 дробных p)', API.stickConsumption() <= API.stickProduction() + EPS);
}

console.log('---');
console.log('stick_frac_people_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL') + ' (12 blocks, 18 checks)');
process.exit(failures ? 1 : 0);
