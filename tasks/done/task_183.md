# Task 183: docs-architecture-tick-contract-sync

## Цель
architecture.md контракт тика неполный: описывает computeFood→killDeficit→applyGrowth как 3 шага, реальный код — tickFood() (1 вызов). Пропущены saveState(), updateUI(), tickFlash().Drift от v12.197+. Fix: обновить раздел "Контракт тика" в architecture.md.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать architecture.md раздел "Контракт тика"
2. [ ] Сверить с js/game.js gameTick()
3. [ ] Обновить: tick++ → tickFood() → tickScience() → clampRoles() → saveState() → updateUI() → tickFlash()
4. [ ] Закоммитить

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:19
