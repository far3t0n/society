// test-killdeficit: killDeficit — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, killDeficit, distributeKill, computeFood, log: () => log }');
const document = API.document; const localStorage = API.localStorage;


let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- killDeficit: deficit = 0 → ранний выход, никто не умирает ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: deficit=0 → никто не умирает (p/ww/pr = 100/10/5)',
        s.people === 100 && s.woodWorkers === 10 && s.priests === 5);
}

// --- killDeficit: kill < woodWorkers → только дровосеки ---
{
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 10, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: kill=80 > ww+pr → все роли + люди (p=160, ww=0, pr=0)',
        s.people === 160 && s.woodWorkers === 0 && s.priests === 0);
}

// --- killDeficit: kill < woodWorkers → только дровосеки ---
{
    API.setState({ ...API.DEFAULT(), people: 130, woodWorkers: 50, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: kill=10 < ww=50 → только дровосеки (p=130, ww=40, pr=0)',
        s.people === 130 && s.woodWorkers === 40 && s.priests === 0);
}

// --- killDeficit: kill > ww, kill < ww+priests → дровосеки + жрецы ---
{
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
    API.setState({ ...API.DEFAULT(), people: 121, woodWorkers: 0, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('killDeficit: p=121, deficit=1 → p=120 (не в -1)', s.people === 120);
}

// --- v12.2: log — «Голод» без «перенаселение» ---
{
    API.setState({ ...API.DEFAULT(), people: 130, woodWorkers: 50, priests: 0, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const lastLog = API.log()[0] || '';
    check('killDeficit log: содержит «Голод» и kill-число',
        lastLog.includes('Голод') && lastLog.includes('-10'));
    check('killDeficit log: НЕ содержит «перенаселение» (v0.79)',
        !lastLog.includes('перенаселение'));
}

// --- v12.6: available=0 (ww+pr=p) → никто не умирает ---
{
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 100, priests: 100, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('v12.6 K1: available=0 (ww+pr=p) → никто не умирает (p=200, ww=100, pr=100)',
        s.people === 200 && s.woodWorkers === 100 && s.priests === 100);
}

// --- v12.6: kill > available → kill ограничен, people не уходит < 0 ---
{
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 100, priests: 90, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('v12.6 K2: kill=80 > available=10 → kill=10 (p=200, ww=90, pr=90, people>=0)',
        s.people === 200 && s.woodWorkers === 90 && s.priests === 90 && s.people >= 0);
}

// --- v12.6: log пишет реально убито (sum dist), не kill ---
{
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 10, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    const lastLog = API.log()[0] || '';
    check('v12.6 K3: log = реально убито (sum=80=kill) — «-80» в log',
        s.people === 160 && lastLog.includes('Голод') && lastLog.includes('-80'));
}

// --- v12.41: people < ww+priests (edge state, state повреждён) → kill ограничен available ---
{
    // p=50, ww=30, pr=30 (ww+pr=60 > p=50, available=max(0,50-60)=0)
    // cap=120: produced=min(120, 50+13.33)=63.33, cons=50, deficit=max(0,50-63)=0
    // Нужно deficit>0: p=200, ww=150, pr=80 (ww+pr=230 > p=200, available=max(0,200-230)=0)
    // produced=min(120, 200+40)=120, cons=200, deficit=80. available=0 → kill=0 → no-op.
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 150, priests: 80, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('v12.41 E1: people<ww+pr (200<230), available=0 → no-op (p=200, ww=150, pr=80)',
        s.people === 200 && s.woodWorkers === 150 && s.priests === 80 && s.people >= 0);
}

// --- v12.41: people < ww+priests, available>0 → kill ограничен available ---
{
    // p=100, ww=80, pr=40 (ww+pr=120 > p=100, available=max(0,100-120)=0)
    // Нужно available>0: p=100, ww=70, pr=30 (ww+pr=100 = p, available=0)
    // p=100, ww=60, pr=50 (ww+pr=110 > p=100, available=max(0,100-110)=0)
    // Хм, если ww+pr > p то available=0 всегда. Edge state: ww+pr <= p, но близко.
    // p=100, ww=50, pr=40 (ww+pr=90 < p=100, available=10). cap=120.
    // produced=min(120,100+13.33)=113.33, cons=100, deficit=max(0,100-113)=0.
    // Нужно deficit>0: p=200, ww=100, pr=95 (ww+pr=195 < p=200, available=5).
    // produced=min(120,200+40)=120, cons=200, deficit=80. kill=min(80,5)=5.
    // wood=min(100,5)=5, rem=0, priests=0, people=0. p=200, ww=95, pr=95.
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 100, priests: 95, territoryLevel: 0, yieldLevel: 0 });
    API.killDeficit(API.computeFood());
    const s = API.state();
    check('v12.41 E2: available=5 (p=200,ww=100,pr=95) → kill=5 (p=200, ww=95, pr=95, people>=0)',
        s.people === 200 && s.woodWorkers === 95 && s.priests === 95 && s.people >= 0);
}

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
    check('distributeKill: kill=80 > ww+pr → {wood:30,priests:20,people:30}, p=100 (people мутит killDeficit, не distributeKill)',
          d.wood === 30 && d.priests === 20 && d.people === 30 && API.state().woodWorkers === 0 && API.state().priests === 0 && API.state().people === 100);
}

// --- v12.41: distributeKill: kill=ww (граница) ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
    const d = API.distributeKill(30);
    check('distributeKill: kill=30=ww → {wood:30,priests:0,people:0}, p=100',
          d.wood === 30 && d.priests === 0 && d.people === 0 && API.state().woodWorkers === 0 && API.state().priests === 20 && API.state().people === 100);
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
