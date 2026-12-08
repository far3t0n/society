// test-woodworkersmax-boundary (task 075): boundary-тесты woodWorkersMax()
// Функция: Math.floor(state.people / CONFIG.SLIDER.WOOD_DIV)
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ woodWorkersMax, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// W1: people=100, WOOD_DIV=4 → max=25
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('W1: people=100 → woodWorkersMax=25', API.woodWorkersMax() === 25); }

// W2: people=0 → max=0
{ API.setState({ ...API.DEFAULT(), people: 0 });
  check('W2: people=0 → woodWorkersMax=0', API.woodWorkersMax() === 0); }

// W3: people=3 → max=0 (floor(3/4)=0)
{ API.setState({ ...API.DEFAULT(), people: 3 });
  check('W3: people=3 → woodWorkersMax=0 (floor)', API.woodWorkersMax() === 0); }

// W4: people=4 → max=1 (floor(4/4)=1)
{ API.setState({ ...API.DEFAULT(), people: 4 });
  check('W4: people=4 → woodWorkersMax=1', API.woodWorkersMax() === 1); }

// W5: people=7 → max=1 (floor(7/4)=1)
{ API.setState({ ...API.DEFAULT(), people: 7 });
  check('W5: people=7 → woodWorkersMax=1 (floor)', API.woodWorkersMax() === 1); }

// W6: people=1000 → max=250
{ API.setState({ ...API.DEFAULT(), people: 1000 });
  check('W6: people=1000 → woodWorkersMax=250', API.woodWorkersMax() === 250); }

// W7: people=NaN → max=NaN (NaN propagation)
{ API.setState({ ...API.DEFAULT(), people: NaN });
  check('W7: people=NaN → woodWorkersMax=NaN', isNaN(API.woodWorkersMax())); }

// W8: people=-10 → max=-3 (floor(-10/4)=-3)
{ API.setState({ ...API.DEFAULT(), people: -10 });
  check('W8: people=-10 → woodWorkersMax=-3 (floor)', API.woodWorkersMax() === -3); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);