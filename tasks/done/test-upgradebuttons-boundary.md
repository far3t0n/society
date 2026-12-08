# test-upgradebuttons-boundary

**Статус:** active
**Приоритет:** P3 (глубина)
**Тип:** test

## Описание
`renderUpgradeButtons` (js/buttons.js) — таблица UPGRADES + loop (v11.96), ленивые
вызываемые (state на момент render). 0 boundary-покрытия: buttons_render.js T3
проверяет только level-0 тексты и disabled при sci<cost.

## Что покрыть
- G1: maxed-ветки через renderUpgradeButtons (не markMaxed direct):
  literacy MAX_LEVEL / territory MAX_LEVEL / yield MAX_LEVEL →
  disabled + maxed-текст ('максимальный уровень').
- G2: cost-тексты при level>0 = sciCost-формула (fmtFloor(BASE×MULT^L)):
  literacy L=2 → floor(1×10^2)=100, territory L=1 → floor(500×1.5)=750,
  yield L=1 → floor(100×1.2)=120.
- G3: disabled-граница sci = cost ровно → enabled, sci = cost-1 → disabled.
- G4: ленивость — state меняется МЕЖДУ renderUpgradeButtons вызовами →
  текст/disabled пересчитаны (не кэш на момент создания UPGRADES).
- G5: foodCap-аргумент — territory 'X → X+STEP мест', yield 'cap → cap×(1+STEP)'
  при cap ≠ 200 (например 250): тексты содержат новое cap.

## Критерии
- [ ] js/tests/upgradebuttons_boundary.js существует
- [ ] G1-G5 покрыты, все PASS
- [ ] run-all.js → 0 FAIL
- [ ] Код js/ не тронут (только новый test-файл + run-all.js список + TODO)
