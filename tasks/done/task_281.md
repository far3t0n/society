# Task 281: research-log-rotation

## Цель
Проверить размер research_log.md, если >1000 строк — запустить ротацию

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить wc -l state/research_log.md
2. [ ] Если >1000: python3 scripts/rotate_research_log.py
3. [ ] Запушить изменения

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 12:36
