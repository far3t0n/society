# Task 030: docs-sync-systematize

## Цель
architecture.md рассинхронизируется с config.js каждые 2-3 прогона (task 029 закрыл разрыв v12.498→v12.501). Предложение: в COMMIT-фазу cron-промпта добавить обязательную сверку VERSION (grep js/config.js vs architecture.md), правка в том же commit. Бонус: CODING_RULES.md строка 10 "25 файлов" → 307 (устарело).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Правка cron-промпта (COMMIT-фаза): сверка VERSION перед commit
2. [ ] CODING_RULES.md: "25 файлов" → 307
3. [ ] Верификация: architecture.md VERSION == config.js VERSION

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 20:18
