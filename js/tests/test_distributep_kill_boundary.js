// test-distributep-kill-boundary: distributeKill() — edge-случаи, не покрытые существующими тестами.
// Gap: дробный kill, kill=ww+pr точно, ww=0, kill<priests, NaN/negative, kill=1, overflow.
const { makeAPI } = require('./test_env.js');

let pass = 0, fail = 0;

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, distributeKill }');

function check(name, cond, details = '') {
    if (cond) {
        pass++;
        console.log('PASS  ' + name);
    } else {
        fail++;
        console.log('FAIL  ' + name + (details ? ' [' + details + ']' : ''));
        process.exitCode = 1;
    }
}

// D1: дробный kill (5.5) — min использует дробное значение, не floor
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
    const d = API.distributeKill(5.5);
    const s = API.state();
    check('D1: kill=5.5, ww=10 → {wood:5.5, priests:0, people:0}, ww=4.5',
        d.wood === 5.5 && d.priests === 0 && d.people === 0 && s.woodWorkers === 4.5,
        `wood=${d.wood} ww=${s.woodWorkers}`);
}

// D2: kill точно = ww+pr (граничный переход priests→people)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
    const d = API.distributeKill(15);
    const s = API.state();
    check('D2: kill=15=ww+pr → {wood:10, priests:5, people:0}, ww=0, pr=0',
        d.wood === 10 && d.priests === 5 && d.people === 0 && s.woodWorkers === 0 && s.priests === 0,
        `d=${JSON.stringify(d)} ww=${s.woodWorkers} pr=${s.priests}`);
}

// D3: kill < priests (ww=0, только priests умирают)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 5 });
    const d = API.distributeKill(3);
    const s = API.state();
    check('D3: kill=3, ww=0, pr=5 → {wood:0, priests:3, people:0}, pr=2',
        d.wood === 0 && d.priests === 3 && d.people === 0 && s.priests === 2,
        `d=${JSON.stringify(d)} pr=${s.priests}`);
}

// D4: ww=0 + kill > priests (people dying после priests)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 5 });
    const d = API.distributeKill(10);
    const s = API.state();
    check('D4: kill=10, ww=0, pr=5 → {wood:0, priests:5, people:5}, pr=0',
        d.wood === 0 && d.priests === 5 && d.people === 5 && s.priests === 0,
        `d=${JSON.stringify(d)} pr=${s.priests}`);
}

// D5: kill=1 (минимальный kill)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 1, priests: 0 });
    const d = API.distributeKill(1);
    const s = API.state();
    check('D5: kill=1, ww=1 → {wood:1, priests:0, people:0}, ww=0',
        d.wood === 1 && d.priests === 0 && d.people === 0 && s.woodWorkers === 0,
        `d=${JSON.stringify(d)} ww=${s.woodWorkers}`);
}

// D6: NaN kill (Math.min(NaN, x) = NaN, undefined behavior)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
    const d = API.distributeKill(NaN);
    const s = API.state();
    // Math.min(NaN, 10) = NaN, NaN - NaN = NaN → state.woodWorkers = NaN
    check('D6: kill=NaN → {wood:NaN, priests:NaN, people:NaN}, ww=NaN',
        isNaN(d.wood) && isNaN(d.priests) && isNaN(d.people) && isNaN(s.woodWorkers),
        `d=${JSON.stringify(d)} ww=${s.woodWorkers}`);
}

// D7: negative kill (kill=-5 → "+5" workers, weird edge case)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
    const d = API.distributeKill(-5);
    const s = API.state();
    // Math.min(10, -5) = -5, ww -= (-5) → ww = 15, remaining = -5 - (-5) = 0
    check('D7: kill=-5, ww=10 → {wood:-5, priests:0, people:0}, ww=15',
        d.wood === -5 && d.priests === 0 && d.people === 0 && s.woodWorkers === 15,
        `d=${JSON.stringify(d)} ww=${s.woodWorkers}`);
}

// D8: overflow — kill > available (distributeKill не clampует сам, killDeficit clampует через available)
// distributeKill(200) при ww=10,pr=5,p=100: {wood:10,priests:5,people:185} — overflow в people (185 > p)
// killDeficit(200) при том же state: available=max(0,100-10-5)=85 → kill=min(200,85)=85 → {wood:10,priests:5,people:70}
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
    const d = API.distributeKill(200);
    check('D8: kill=200 → {wood:10, priests:5, people:185} (overflow в people, distributeKill без clamp)',
        d.wood === 10 && d.priests === 5 && d.people === 185,
        `d=${JSON.stringify(d)}`);
}

// D9: kill=0 с ww=0 pr=0 (no workers, no kill)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    const d = API.distributeKill(0);
    const s = API.state();
    check('D9: kill=0, ww=0, pr=0 → {wood:0, priests:0, people:0}, no change',
        d.wood === 0 && d.priests === 0 && d.people === 0 && s.woodWorkers === 0 && s.priests === 0,
        `d=${JSON.stringify(d)}`);
}

// D10: ww=0 pr=0 + kill > 0 (все kill goes to people)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    const d = API.distributeKill(5);
    const s = API.state();
    check('D10: kill=5, ww=0, pr=0 → {wood:0, priests:0, people:5}',
        d.wood === 0 && d.priests === 0 && d.people === 5,
        `d=${JSON.stringify(d)}`);
}

console.log('\n=== test-distributep-kill-boundary complete ===');
console.log('\n' + pass + ' PASS, ' + fail + ' FAIL');