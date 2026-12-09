# Task 325: docs-api-reference-full

## Цель
API_REFERENCE.md содержит только 11 функций из 4 модулей, а реально 168 экспортов в 21 модуле (state/exports_list.txt). Расширить API_REFERENCE.md до полного покрытия всех 21 модулей / 168 функций. Формат: модуль → функция → строка → сигнатура.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Написать скрипт extract_all_exports.sh: grep ^function js/*.js → module|func|line
2. [ ] 2. Сгенерировать API_REFERENCE.md из exports_list.txt (21 модуль, 168 функций)
3. [ ] 3. Проверить что все 21 модуль present
4. [ ] 4. Обновить header (модулей: 21, функций: 168)
5. [ ] 5. Test count unchanged (docs-only)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 14:58
