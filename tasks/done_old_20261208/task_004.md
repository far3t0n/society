# Task 004: science-per-labor

## Цель
Наука: +1 за единицу труда (жрецы).

Текущее: SCI.PER_CAP = 0.01 (1% от населения)
Нужно: priests * 1 = science_per_tick

Проверить:
- priests (люди на науке) дают +1 науки каждый
- Или: science_labor * 1 = science

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Прочитать js/game.js tickScience()
2. [x] Изменить формулу: scienceRate() = priests × PRIEST_MULT × prestigeMult() (js/state.js:100)
3. [x] Обновить config.js: удалены SCI.BASE + SCI.PER_CAP (dead code, CODING_RULES 11)
4. [ ] Написать тесты

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: in-progress (шаги 1-3/4 done: scienceRate() priests×PRIEST_MULT×M, config.js очищен)
## Приоритет: P1
## Создано: 2026-12-08 17:01
