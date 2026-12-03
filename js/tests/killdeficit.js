// test-killdeficit: killDeficit — распределение голода по ролям (v11.81).
// Headless, eval js в одном scope (паттерн math.js).
// Регрессия: порядок kill (дровосеки → жрецы → еда), инварианты после kill.
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const __rows = {};
const document = {
    getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; },
    querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; }
};
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, killDeficit, distributeKill, computeFood, log: () => log };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- killDeficit: deficit = 0 → ранний выход, никто не умирает ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
    // p=100, cap=120, eff=1, ww=10: stick prod=min(40,100)=40, cons=40, bonus=13.33
    // produced=min(120, 113.33)=113.33, consumption=100, deficit=max(0, 100-floor(113.33))=0
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: deficit=0 → никто не умирает (p/ww/pr = 100/10/5)',
        s.people === 100 && s.woodWorkers === 10 && s.priests === 5);
}

// --- killDeficit: kill < woodWorkers → только дровосеки ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 10, literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    // p=100, ww=30, pr=10, cap=120, eff=1
    // stick: prod=min(120,100)=100, cons=min(100,100,120)=100, bonus=100×1/3=33.33
    // produced=min(120, 133.33)=120, consumption=100, deficit=max(0, 100-120)=0
    // Нужно: produced < consumption. Уменьшим cap через territoryLevel=0, yieldLevel=0 (cap=120).
    // p=100 → cons=100, produced=120 → deficit=0. Не подходит.
    // p=200 > cap=120: produced=120, cons=200, deficit=80. ww=30 → kill 30, remaining=50, pr=10 → kill 10, killFood=40.
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 10, territoryLevel: 0, yieldLevel: 0 });
    // p=200, cap=120: stick prod=min(ww*4, p)=min(120,200)=120, cons=min(120,200,120)=120, bonus=40
    // produced=min(120, 200+40)=120, consumption=200, deficit=max(0, 200-120)=80
    API.killDeficit(API.computeFood());
    const s = API.state();
    // kill=80: killWood=min(30,80)=30, remaining=50, killPriests=min(10,50)=10, killFood=40
    // p=200-40=160, ww=0, pr=0
    check('killDeficit: kill=80 > ww+pr → все роли + люди (p=160, ww=0, pr=0)',
        s.people === 160 && s.woodWorkers === 0 && s.priests === 0);
}

// --- killDeficit: kill < woodWorkers → только дровосеки ---
{
    // p=130, ww=50, pr=0, cap=120: produced=120, cons=130, deficit=10
    // kill=10: killWood=min(50,10)=10, remaining=0, killPriests=0, killFood=0
    API.setState({ ...API.DEFAULT(), people: 130, woodWorkers: 50, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: kill=10 < ww=50 → только дровосеки (p=130, ww=40, pr=0)',
        s.people === 130 && s.woodWorkers === 40 && s.priests === 0);
}

// --- killDeficit: kill > ww, kill < ww+priests → дровосеки + жрецы ---
{
    // p=150, ww=20, pr=30, cap=120: produced=120, cons=150, deficit=30
    // kill=30: killWood=min(20,30)=20, remaining=10, killPriests=min(30,10)=10, killFood=0
    API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 20, priests: 30, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: kill=30, ww=20 pr=30 → ww=0, pr=20, p=150',
        s.people === 150 && s.woodWorkers === 0 && s.priests === 20);
}

// --- Инварианты после killDeficit ---
{
    API.setState({ ...API.DEFAULT(), people: 250, woodWorkers: 50, priests: 50, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('инварианты: people >= 0', s.people >= 0);
    check('инварианты: woodWorkers >= 0', s.woodWorkers >= 0);
    check('инварианты: priests >= 0', s.priests >= 0);
    check('инварианты: ww + pr <= people', s.woodWorkers + s.priests <= s.people);
}

// --- killDeficit: deficit > people → все умирают, не в -1 ---
{
    // p=50, ww=10, pr=10, cap=120: produced=min(120, 50+13.33)=63.33, cons=50, deficit=max(0,50-63)=0
    // Нужно: p > cap. p=200, cap=120: produced=120, cons=200, deficit=80 < p=200.
    // p=80, cap=120: produced=min(120, 80+13.33)=93.33, cons=80, deficit=0.
    // p=119, ww=0, pr=0, cap=120: produced=119, cons=119, deficit=0.
    // p=121, ww=0, pr=0, cap=120: produced=120, cons=121, deficit=1.
    // kill=1: killWood=0, remaining=1, killPriests=0, killFood=1. p=120.
    API.setState({ ...API.DEFAULT(), people: 121, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: p=121, deficit=1 → p=120 (не в -1)', s.people === 120);
}


// --- v12.2: log — «Голод» без «перенаселение» (v0.79: perenasselenie-smert' ubrana) ---
{
    API.setState({ ...API.DEFAULT(), people: 130, woodWorkers: 50, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const lastLog = API.log()[0] || '';
    check('killDeficit log: содержит «Голод» и kill-число',
        lastLog.includes('Голод') && lastLog.includes('-10'));
    check('killDeficit log: НЕ содержит «перенаселение» (v0.79)',
        !lastLog.includes('перенаселение'));
}

// --- v12.6 (bug-killdeficit-log-mismatch): kill ограничен доступными (people - ww - priests) ---
{
    // p=50, ww=30, pr=20, cap=120: produced=min(120, 50+13.33)=63.33, cons=50, deficit=0.
    // Нужно deficit > 0: p > cap. p=200, ww=100, pr=100 (ww+pr=200 = p, available=0).
    // produced=min(120, 200+40)=120, cons=200, deficit=80. available=200-100-100=0 → kill=0 → no-op.
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 100, priests: 100, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('v12.6 K1: available=0 (ww+pr=p) → никто не умирает (p=200, ww=100, pr=100)',
        s.people === 200 && s.woodWorkers === 100 && s.priests === 100);
}

// --- v12.6: kill > available → kill ограничен, people не уходит < 0 ---
{
    // p=130, ww=50, pr=40 (available=40), cap=120: produced=120, cons=130, deficit=10.
    // kill=min(10, 40)=10: wood=min(50,10)=10, rem=0, priests=0, people=0. p=130, ww=40, pr=40.
    // Edge: deficit=80, available=40 → kill=40 (не 80). ww=50,pr=40,p=130: available=40.
    // produced=120, cons=130, deficit=10. kill=10. OK.
    // Для kill > available: p=200, ww=100, pr=90 (available=10), cap=120.
    // produced=min(120, 200+40)=120, cons=200, deficit=80. kill=min(80,10)=10.
    // wood=min(100,10)=10, rem=0, priests=0, people=0. p=200, ww=90, pr=90.
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 100, priests: 90, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('v12.6 K2: kill=80 > available=10 → kill=10 (p=200, ww=90, pr=90, people>=0)',
        s.people === 200 && s.woodWorkers === 90 && s.priests === 90 && s.people >= 0);
}

// --- v12.6: log пишет реально убито (sum dist), не kill ---
{
    // p=200, ww=30, pr=10 (available=160), cap=120: produced=120, cons=200, deficit=80.
    // kill=min(80,160)=80: wood=30, rem=50, priests=10, people=40. sum=80=kill. p=160.
    // log: «-80 (дровосеки 30, жрецы 10, еда 40)».
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 10, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    const lastLog = API.log()[0] || '';
    check('v12.6 K3: log = реально убито (sum=80=kill) — «-80» в log',
        s.people === 160 && lastLog.includes('Голод') && lastLog.includes('-80'));
}
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);

// --- v11.82: distributeKill — unit (оркестратор killDeficit, порядок 1:1) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
    const d = API.distributeKill(10);
    check('distributeKill: kill=10 < ww=30 → {wood:10,priests:0,people:0}, p=100',
          d.wood === 10 && d.priests === 0 && d.people === 0 && API.state().woodWorkers === 20 && API.state().people === 100);
}
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
    const d = API.distributeKill(45);
    check('distributeKill: kill=45 = ww+pr → {wood:30,priests:15,people:0}, p=100',
          d.wood === 30 && d.priests === 15 && d.people === 0 && API.state().woodWorkers === 0 && API.state().priests === 5 && API.state().people === 100);
}
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
    const d = API.distributeKill(80);
    check('distributeKill: kill=80 > ww+pr → {wood:30,priests:20,people:30}, p=70',
          d.wood === 30 && d.priests === 20 && d.people === 30 && API.state().woodWorkers === 0 && API.state().priests === 0 && API.state().people === 70);
}

