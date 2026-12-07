const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetGame, resetState, resetLastTick, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, lastTick: () => lastTick, freshLastTick: () => freshLastTick() }');

// Set state with non-default values
API.setState({ ...API.DEFAULT(), people: 150, science: 7500, tick: 42 });
console.log('State before reset:');
console.log('  people:', API.state().people, 'tick:', API.state().tick);
console.log('  lastTick.people:', API.lastTick().people, 'lastTick.tick:', API.lastTick().tick);

// Reset
API.__setConfirm(true);
API.resetGame();

console.log('\nState after reset:');
console.log('  people:', API.state().people, 'tick:', API.state().tick);
console.log('  lastTick:', JSON.stringify(API.lastTick()));

// Check: lastTick should equal freshLastTick AFTER reset
// But updateUI() might modify lastTick via snapshot()
const fresh = API.freshLastTick();
console.log('\nfreshLastTick:', JSON.stringify(fresh));
console.log('lastTick equals fresh?', JSON.stringify(API.lastTick()) === JSON.stringify(fresh));

// The issue: updateUI() after reset calls snapshot() which updates lastTick
// So we need to check lastTick IMMEDIATELY after resetState, not after resetGame
// OR check that lastTick.people = state.people (the contract, not equality with fresh)
