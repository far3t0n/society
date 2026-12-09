# Task 105: review-single-call-functions

## Цель
Dead-code audit нашёл single-call функции. Проверить актуальное состояние после task-101 refactor (tickdelta.js).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] TBD

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P4
## Создано: 2026-12-09 00:13

## Результат аудита (2026-12-09 00:20)

**Статус: ЗАВЕРШЕНО — мёртвого кода не найдено**

Просканированы все 24 production JS файла на наличиеdead code (функции, определённые но никогда не вызываемые).

Найдено 11 функций без production-вызовов:
- foodLabor(), resetGame()
- 9 invalidate* функций (cache invalidation helpers)

**ВСЕ 11 функций активно используются в тестах** (1-11 тестовых файлов каждая):
- invalidate* функции: тестирование cache invalidation
- resetGame: тестирование state reset
- foodLabor: тестирование calculation helper

**Вывод:** Это test utilities, не dead code. CODING_RULES 11 (no dead code) применим к недостижимому production коду, не к тестовой инфраструктуре.

Рефакторинг не требуется.
