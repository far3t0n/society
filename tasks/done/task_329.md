# Task 329: test-api-reference-completeness

## Цель
API_REFERENCE.md содержит 21 модуль / 168 функций. Проверить: все ли production файлы (js/*.js) имеют экспорты в API_REFERENCE.md? Есть ли production файлы БЕЗ экспортов (dead modules)?

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. ls js/*.js (production files) 2. Сравнить с API_REFERENCE.md модулями 3. Найти production files без экспортов 4. Если есть — создать задачу на удаление (dead code)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 15:06
