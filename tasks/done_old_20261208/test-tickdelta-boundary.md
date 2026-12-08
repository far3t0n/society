# Таска: test-tickdelta-boundary

## Цель
Boundary-тесты для tdDeltaCell / tdDeltaTxt / deltaCls / tickMovement / tdRowCls.

## Функции (js/tickdelta.js)
- tdDeltaCell(id, v, eps, posOnly, baseCls, noTick) — Δ-клетка: textContent + class
- tdDeltaTxt(noTick, d) — Δ-текст: '+N' / ''
- deltaCls(v) — 'pos' / 'neg' / ''
- tickMovement(net, d) — boolean: движок тика
- tdRowCls(cls, v) — row class string

## Boundary-кейсы
- T1: tdDeltaCell v=0 → textContent='', class=baseCls (no pos/neg)
- T2: tdDeltaCell v=eps (1e-9) → textContent='' (|v| не > eps)
- T3: tdDeltaCell v=1, posOnly=true → textContent='+1', class='td-delta pos'
- T4: tdDeltaCell v=-1, posOnly=true → textContent='' (posOnly: v>0 не проходит)
- T5: tdDeltaCell v=-1, posOnly=false → textContent='-1', class='td-delta neg'
- T6: tdDeltaCell noTick=true → textContent='' (always)
- T7: tdDeltaTxt noTick=true → ''
- T8: tdDeltaTxt noTick=false, d=5 → '+5'
- T9: tdDeltaTxt noTick=false, d=0 → '' (|d| не > eps)
- T10: deltaCls(0) → ''
- T11: tickMovement(net=0, d={people:0,sci:0}) → false
- T12: tickMovement(net=1, d={people:0,sci:0}) → true
- T13: tickMovement(net=0, d={people:1,sci:0}) → true
- T14: tickMovement(net=0, d={people:0,sci:1}) → true
- T15: tdRowCls('td-prod', 1) → 'td-row td-prod pos'
- T16: tdRowCls('td-prod', 0) → 'td-row td-prod zero'
- T17: tdRowCls('td-prod', -1) → 'td-row td-prod neg'

## Файл
js/tests/tickdelta_boundary.js
