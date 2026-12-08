# Task 011: test-doPrestige-reset-contract

## Цель
Boundary-тест контракта doPrestige() — полнота reset-состояния.

Спецификация готова: tasks/test-doPrestige-reset-contract.md (R1-R5):
R1 full reset run-полей = DEFAULT; R2 prestige сохранён; R3 log пуст + logMsg;
R4 localStorage синхронен со state; R5 n=0 no-op.
Паттерн: js/tests/prestige_n_clamp_boundary.js. Код не трогать — только тест.


## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать js/tests/doPrestige_reset_contract.js по R1-R5
2. [ ] Добавить файл в js/tests/run-all.js
3. [ ] Прогнать suite, убедиться 0 FAIL

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 18:01
