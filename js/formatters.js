// FORMATTERS (v12.38, refactor-formatters-module) — форматтеры чисел + DOM-set.
// v11.59→v12.38: из ui.js (CODING_RULES 8: один файл = один модуль). Математика 1:1, перенос дословный.
// v0.89: fmtTick — дробные значения «за тик» (p/4: 17.50; net: 0.7). Математика 1:1, только формат.
function fmtTick(n) { return Math.abs(n % 1) > CONFIG.UI.EPSILON ? n.toFixed(CONFIG.UI.DECIMALS_TICK) : String(Math.floor(n)); }
// v11.30 (refactor-signedfmt-dup): signed format — одна формула (CODING_RULES 3): 4 дубля → 1.
function fmtSigned(n) { return (n > 0 ? '+' : '') + fmtTick(n); }
// v11.64 (refactor-fmtmult): множители (eff/xmult) — одна точка (CODING_RULES 3/10: toFixed x7 -> 1)
function fmtMult(n) { return n.toFixed(CONFIG.UI.DECIMALS_MULT); }
// v12.40 (refactor-fmt-net-log): net-лог — одна точка (было: .toFixed(DECIMALS_NET) в game.js, CODING_RULES 3/8)
function fmtNet(n) { return n.toFixed(CONFIG.UI.DECIMALS_NET); }
// v12.44 (refactor-fmt-floor): floor-формат — одна точка (было: Math.floor ×12 в 6 файлах, CODING_RULES 3/8)
function fmtFloor(n) { return String(Math.floor(n)); }

// v11.2 (refactor-balance-inline-pct): clamp-pct — одна формула (CODING_RULES 3): 6 мест (blScale ×2, tick-delta ×4)
const pct = (v, max) => Math.max(0, Math.min(100, (v / max) * 100));

const set = (id, txt) => { const e = document.getElementById(id); if (!e) throw new Error('set: нет #' + id); e.textContent = txt; }; // v9.3: явный (CODING_RULES 12)
