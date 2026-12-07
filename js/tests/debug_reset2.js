const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetGame, resetState, resetLastTick, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, lastTick: () => lastTick, freshLastTick: () => freshLastTick() }');

API.setState({ ...API.DEFAULT(), people: 150, science: 7500 });
console.log('Before reset:');
console.log('  state.people:', API.state().people);
console.log('  lastTick:', JSON.stringify(API.lastTick()));

API.__setConfirm(true);
API.resetGame();

console.log('After reset:');
console.log('  state.people:', API.state().people);
console.log('  lastTick:', JSON.stringify(API.lastTick()));
console.log('  freshLastTick (call):', JSON.stringify(API.freshLastTick()));

// Now call resetLastTick explicitly
API.resetLastTick();
console.log('After explicit resetLastTick():');
console.log('  lastTick:', JSON.stringify(API.lastTick()));
console.log('  freshLastTick (call):', JSON.stringify(API.freshLastTick()));
console.log('  Equal now?', JSON.stringify(API.lastTick()) === JSON.stringify(API.freshLastTick()));
