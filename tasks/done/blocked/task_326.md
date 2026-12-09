# Task 326: test-runall-manifest-drift

## Цель
run-all.js files[] содержит 339 записей, но check_orphans.py парсит 339 — при этом на диске 341 тестовый файл. runall_manifest_boundary M1 says 0 orphans, но disk count mismatch (341 vs 339+5 EXCLUDED=344?). Проверить точное соответствие files[] ↔ disk, найти расхождение.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Запустить check_orphans.py — посмотреть parsed count
2. [ ] 2. Сравнить с ls js/tests/*.js | wc -l (341)
3. [ ] 3. Найти файлы которые есть на диске но не в files[] (или наоборот)
4. [ ] 4. Если есть расхождение — исправить run-all.js
5. [ ] 5. Убедиться что runall_manifest_boundary PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: blocked (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 14:58
