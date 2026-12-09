// v12.554 (task-140): cache-bust sync — все ?v= в index.html должны соответствовать CONFIG.VERSION
// Защита от рассинхрона: при bump VERSION index.html ?v= должны обновляться синхронно
const fs = require('fs');
const path = require('path');
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ VERSION: () => CONFIG.VERSION }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// C1: index.html существует
const indexPath = path.join(__dirname, '..', '..', 'index.html');
check('C1: index.html exists', fs.existsSync(indexPath));

if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf8');
    
    // C2: все ?v= извлекаются
    const vMatches = html.match(/\?v=([^"'\s]+)/g) || [];
    check('C2: found ?v= patterns in index.html', vMatches.length > 0);
    
    // C3: все ?v= равны CONFIG.VERSION
    const expectedVersion = API.VERSION();
    let allMatch = true;
    let mismatched = [];
    
    vMatches.forEach(match => {
        const version = match.replace('?v=', '');
        if (version !== expectedVersion) {
            allMatch = false;
            mismatched.push(version);
        }
    });
    
    check('C3: all ?v= match CONFIG.VERSION (' + expectedVersion + ')', allMatch);
    
    if (!allMatch) {
        console.log('FAIL details: mismatched versions: ' + [...new Set(mismatched)].join(', '));
        console.log('Expected: ' + expectedVersion);
    }
    
    // C4: нет пустых ?v=
    const emptyV = html.match(/\?v=("|'|$|\s)/g) || [];
    check('C4: no empty ?v= values', emptyV.length === 0);
}

console.log('');
console.log(failures === 0 ? '✓ cache_bust_sync_boundary: PASS' : '✗ cache_bust_sync_boundary: FAIL (' + failures + ')');
process.exit(failures > 0 ? 1 : 0);