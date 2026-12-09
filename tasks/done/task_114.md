# Task 114: test-config-validation-boundaries

## Цель
Добавить boundary-тесты для CONFIG: проверка что все константы валидны (не NaN, не undefined, правильные типы).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать js/tests/config_validation_boundary.js
2. [ ] T1: CONFIG.VERSION — string, формат vXX.XXX
3. [ ] T2: CONFIG.TICK_MS — number > 0
4. [ ] T3: CONFIG.TICK_CYCLE.DASH_LEN — number > 0
5. [ ] T4: CONFIG.UI — object с нужными ключами
6. [ ] Добавить файл в run-all.js
7. [ ] Запустить suite, убедиться 0 FAIL

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 00:38
