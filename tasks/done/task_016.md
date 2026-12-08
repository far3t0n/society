# Task 016: test-savekey-boundary

## Цель
Создать js/tests/savekey_boundary.js — boundary-тесты CONFIG.SAVE_KEY (K1-K5):
- K1: SAVE_KEY() = "society_save_v" + major (v12.481 → society_save_v12)
- K2: major из regex /^v(\d+)/ из CONFIG.VERSION (patch не влияет: v12.1 vs v12.99 → тот же ключ)
- K3: idempotent — 2 вызова → одинаковая строка
- K4: ключ = тот, что реально пишет saveState (localStorage.getItem(SAVE_KEY()) != null после save)
- K5: формат — строка, начинается с "society_save_v", мажор = число

Файл: js/tests/savekey_boundary.js
Задача из: tasks/test-savekey-boundary.md

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Написать K1-K2 (формат ключа)
2. [ ] Написать K3 (idempotent)
3. [ ] Написать K4-K5 (реальный ключ + формат)
4. [ ] Добавить в run-all.js
5. [ ] Запустить tests

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 16:12
