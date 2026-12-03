// v12.56 (test-logmsg-limit): logMsg — LOG_LIMIT boundary L1-L4.
// L1: 10 сообщений → length=10. L2: 11-е → length=10, старое выпало.
// L3: tick в префиксе. L4: LIMIT из CONFIG.UI (не хардкод).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ logMsg, log, CONFIG, state }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// L1: ровно LOG_LIMIT сообщений → length = LOG_LIMIT
{
    for (let i = 0; i < API.CONFIG.UI.LOG_LIMIT; i++) API.logMsg('msg' + i);
    check('L1: ' + API.CONFIG.UI.LOG_LIMIT + ' сообщений → length = ' + API.CONFIG.UI.LOG_LIMIT,
          API.log.length === API.CONFIG.UI.LOG_LIMIT);
}

// L2: 11-е сообщение → length не растёт, старое (msg0) выпало, новое в log[0]
{
    API.logMsg('newest');
    check('L2: 11-е → length = ' + API.CONFIG.UI.LOG_LIMIT + ' (не ' + (API.CONFIG.UI.LOG_LIMIT + 1) + ')',
          API.log.length === API.CONFIG.UI.LOG_LIMIT);
    check('L2: log[0] = самое новое', API.log[0].includes('newest'));
    check('L2: старое msg0 выпало', !API.log.some(m => m.includes('msg0')));
    check('L2: msg1 (второе по старшинству) выжило', API.log.some(m => m.includes('msg1')));
}

// L3: префикс [tick] — текущий tick в каждом сообщении
{
    API.logMsg('tickcheck');
    check('L3: префикс [' + API.state.tick + ']', API.log[0].startsWith('[' + API.state.tick + ']'));
}

// L4: LIMIT читается из CONFIG.UI.LOG_LIMIT (не хардкод 10)
{
    check('L4: CONFIG.UI.LOG_LIMIT = 10', API.CONFIG.UI.LOG_LIMIT === 10);
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS');
process.exit(failures ? 1 : 0);
