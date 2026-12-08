# Task 027: test-tdrows-table-boundary

## Цель
TD_ROWS (tickdelta.js:70) — таблица-контракт строк тик-панели (id, cls, v/d-функции, bar/signed/posOnly/rate). Нет isolated boundary-теста структуры таблицы: порядок строк, соответствие id↔cls↔Δ-id (tdDeltaIds), наличие полей у каждой строки. Регрессия структуры (забыли поле, перепутали cls) ловится только косвенно.

## Контекст
- Файлы: js/tests/ (создать tdrows_table_boundary.js; подключить в run-all.js files[])
- TD_ROWS: 6 строк (tick, produced, consumption, net, sci, people)
- Контракт: tdDeltaIds() = TD_ROWS.map('td-d-'+id); tickdelta_render.js проверяет рендер, не структуру

## Шаги
1. [ ] Boundary: TD_ROWS.length === 6, порядок id === ['tick','produced','consumption','net','sci','people']
2. [ ] Boundary: каждая строка имеет id, cls, v (function), d (function); bar только у produced/consumption/net/sci
3. [ ] Boundary: tdDeltaIds() ↔ TD_ROWS (1:1, порядок), tick row posOnly=true, net row signed=true, sci row rate=true
4. [ ] Подключить в run-all.js + node js/tests/run-all.js → ALL PASS

## Критерии
- Тесты PASS, новый файл в run-all.js files[]

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 16:40