# Task 094: dead-code-audit-scan

**Priority:** P3  
**Category:** code-quality  
**Estimated size:** M (30 min)

## Problem
После удаления tddeltaCellCacheTest() (task 092) нужно проверить остальные JS-файлы на мёртвый код.

## Task
1. Прогрессировать все js/*.js файлы на unused functions
2. Проверить exports в modules (если есть) — импортируются ли они?
3. Найти functions с 0 вызовов во всём коде (prod, tests, index.html)
4. Создать отчёт с найденными candidates

## Commands
```bash
# Для каждой функции: grep -r "functionName" /home/u/society/js/
# Если 0 результатов кроме определения — кандидат на удаление
```

## Files
- Все js/*.js (prod code)
- Все js/tests/*.js (test code)

## Verification
- Отчёт с candidates (или подтверждение "dead code не найдено")
- Созданы задачи на удаление если найдены
