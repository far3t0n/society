# Task 146: docs-architecture-sync-v12559

**Приоритет:** P2  
**Тип:** documentation  
**Оценка:** 1 прогон

## Проблема

architecture.md содержит устаревшие статистические данные:
- **Заявляет:** "324 (tests)"
- **Реально:** 326 test files на диске (js/tests/*.js)
- **Также:** "5177 PASS" — будет 5178 после task 145 (фикс cache-bust добавит +1 PASS)

## Причина

Документация не обновлялась после добавления новых boundary-тестов в v12.557-v12.558.

## Решение

### Шаг 1: Обновить статистику в architecture.md

Изменить:
```markdown
- **JS-файлы:** 23 (production), 324 (tests)
- **Тесты:** 5177 PASS (node js/tests/run-all.js)
```

На:
```markdown
- **JS-файлы:** 23 (production), 326 (tests)
- **Тесты:** 5178 PASS (node js/tests/run-all.js)
```

### Шаг 2: Обновить дату в footer

Изменить:
```markdown
*Документация обновлена: 2026-12-09 (v12.555)*
```

На:
```markdown
*Документация обновлена: 2026-12-09 (v12.559)*
```

### Шаг 3: Добавить запись в историю версионирования

После строки `v12.556` добавить:
```markdown
- **v12.558** — audit-css-inline-styles (task 144): вынести inline-style hint в CSS .hint класс
- **v12.559** — fix-cache-bust-sync (task 145): синхронизация ?v= в index.html с CONFIG.VERSION
```

## Критерии приёмки

- [ ] architecture.md statistics == реальные значения на диске
- [ ] test count (326) подтверждён: `ls js/tests/*.js | wc -l`
- [ ] PASS count подтверждён: `node js/tests/run-all.js | tail -1`

## Зависимости

- **Task 145** должен быть завершён ПЕРЕД этой задачей (для правильного PASS count)

## Метаданные

- **Создано:** 2026-12-09 02:26 UTC
- **Автор:** Hermes Agent (RESEARCH phase)
- **Branch:** main