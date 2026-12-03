# test-core-render-boundary

**Приоритет:** 2 (тесты — CODING_RULES 4)

## Проблема
`renderCore*` (core.js) — 7 функций рендера ядра. Тесты: test-rendercoreequipment
(только equipment). Дыры: renderCorePeople (labor-days = p×eff, Δ-ячейка),
renderCoreScience (fmtFloor), renderCorePrestige (×M (N=n)), renderCoreVersion
(title + #version), renderCoreTick.

## Что делать
1. Новый файл js/tests/core_render_boundary.js (фабрика test_env.js).
2. 7-9 boundary-тестов:
   - T1: renderCorePeople — #labor = fmtMult(eff), #labor-days = fmtTick(p×eff)
   - T2: renderCoreScience — #science = fmtFloor (дробная sci не читается)
   - T3: renderCorePrestige — '×1.00 (N=0)' старт; N=2 → '×1.50 (N=2)'
   - T4: renderCoreTick — #tick = state.tick (number→String)
   - T5: renderCoreVersion — #version = 'Society ' + CONFIG.VERSION, document.title = то же
   - T6: renderCoreEquipment — #stickTicks + #eq-fill = pct% (ww=0 → 0%)
3. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+7-9).
