// tickdelta-core.js: вычисления для tickdelta (task-101)
// v12.536 (task-101): extract из tickdelta.js

// v12.317 (refactor-tickdelta-deltacls-dedup): единая классификация pos/neg/zero.
function classifyValue(v, emptyForZero) {
    if (v > 0) return 'pos';
    if (v < 0) return 'neg';
    return emptyForZero ? '' : 'zero';
}

// v11.16 (refactor-deltapd): Δ-класс — одна формула.
function deltaCls(v) {
    return classifyValue(v, true); // '' для нуля (deltaCls-контракт)
}

// v11.71 (refactor-stall-dup): движение за тик — одна точка.
function tickMovement(net, d) {
    return net > 0 || d.people > 0 || d.sci > 0;
}

// v11.20 (refactor-tickdelta-panel-dup): row cls — одна формула.
function tdRowCls(cls, v) {
    return 'td-row ' + cls + ' ' + classifyValue(v, false); // 'zero' для нуля (tdRowCls-контракт)
}

// v12.389 (refactor-rowval-map): map-driven вместо if-chain.
const ROW_VAL_DEFAULTS = {
    produced: { noTick: 0, tick: 1 },
    consumption: { noTick: 0, tick: -1 },
    tick: { noTick: 0, fromDelta: 'tick' },
    net: { fromFood: 'netSurplus' },
    sci: { fromDelta: 'sci' },
    people: { fromDelta: 'people' }
};

function rowVal(row, food, d, noTick) {
    const spec = ROW_VAL_DEFAULTS[row.id] || { fromDelta: 'people' };
    if (spec.noTick !== undefined && noTick) return spec.noTick;
    if (spec.fromDelta) return d[spec.fromDelta];
    if (spec.fromFood) return food[spec.fromFood];
    return spec.tick || 0;
}