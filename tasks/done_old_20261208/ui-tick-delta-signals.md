# ui-tick-delta-signals

**Приоритет:** 1 (UI/визуал)

## Проблема
#tick (core) и td-d-tick (тик-панель) не участвовали в Δ-контракте (v12.92/v12.93):
- renderCoreTick — голый textContent, без Δ-бейджа (паттерн people-d: pos/neg/zero).
- TD_ROWS tick — d: () => 1 (константа), не Δ = state.tick − lastTick.tick.
- snapshot/freshLastTick — поле tick в конце объекта (не паттерн people/science).

## Что сделано (v12.148)
1. core.js renderCoreTick(noTick) — tdDeltaCell('tick', 1, EPS, true, 'st-delta', noTick): pos-бейдж сигнала тика (v11.19), fmtTick(state.tick).
2. index.html — span#tick class="st-delta" (patтерн people-d: badge на value-узле, без лишнего span).
3. tickdelta.js TD_ROWS tick: d: c => c.state.tick − c.lastTick.tick (паттерн td-d-people).
4. state.js snapshot/freshLastTick — tick ДО net/produced/consumption (Δ-контракт d.tick).
5. ui.js updateUI — d = { sci, people, tick }.
6. Тесты: tickdelta_signals.js T1-T4 (+8), tickdelta_render.js T1 под Δ-контракт (Δ=0 → '—' zero), layout.js snapshot-строка.

## Приёмка
- node js/tests/run-all.js → 0 FAIL (2196 PASS).
- node js/tests/dom_smoke.js → PASS.
- python3 test_browser_local.py → PASS (UI-таска).

## Статус
done (v12.148: 2196 PASS).
