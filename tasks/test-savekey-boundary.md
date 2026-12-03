# test-savekey-boundary

- Приоритет: 3
- Тип: test
- Статус: active
- Версия: —

## Контекст
`CONFIG.SAVE_KEY` (config.js, v12.13) — `() => 'society_save_v' + CONFIG.VERSION.match(/^v(\d+)/)[1]`.
Единственная точка ключа localStorage (loadState/saveState, state.js).
Dedicated unit-coverage = 0: ключ используется в test-файлах (smoke.js хардкодит 'society_save_v12',
state_save/sanitize/roundtrip вызывают SAVE_KEY() но не проверяют контракт).

## Задача
Новый test-файл `js/tests/savekey_boundary.js` (паттерн pct_formatters_boundary.js):
- K1: SAVE_KEY() = 'society_save_v' + major (v12.155 → society_save_v12)
- K2: major берётся regex /^v(\d+)/ из CONFIG.VERSION (patch не влияет: v12.1 vs v12.99 → тот же ключ)
- K3: idempotent — 2 вызова → одинаковая строка
- K4: ключ = тот, что реально пишет saveState (localStorage.getItem(SAVE_KEY()) ≠ null после save)
- K5: формат — строка, начинается с 'society_save_v', мажор = число

## Критерии
- [ ] savekey_boundary.js в run-all.js, 0 FAIL
- [ ] dom_smoke PASS
- [ ] версия bumped + commit + push + deploy
