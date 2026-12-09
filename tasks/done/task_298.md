# Task 298: test-foodcap-cache-invalidation

## Цель
foodCapSlots() кэш (_foodCapCache в foodcap.js) — проверить тесты на инвалидацию: resetState сбрасывает кэш? buyYield/expandTerritory обновляют кэш? Edge: territory=0 yield=0, territory>0 yield=0.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. grep -rn '_foodCapCache\|foodCapSlots' js/tests/ 2. Написать тесты инвалидации если gap 3. node js/tests/run-all.js PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 13:13
