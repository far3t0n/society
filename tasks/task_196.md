# Task 196: remove-duplicate-archive-tar-gz

## Цель
tasks/done_archive_2026-12-08.tar.gz (97 .md файлов, 40K) и tasks/done_old_20261208/ (97 .md файлов, 396K) — дубликаты (diff exit=0, тот же список файлов). Оба tracked в source git. Оба скопированы в deploy. Fix: удалить tar.gz (оставить директорию — легче читать/диффить) ИЛИ удалить директорию (оставить tar.gz — компактнее). Предпочтительно: удалить tar.gz, оставить директорию (директория уже в git, tar.gz избыточен).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] git rm tasks/done_archive_2026-12-08.tar.gz
2. [ ] Убедиться что tasks/done_old_20261208/ содержит те же 97 файлов
3. [ ] Закоммитить
4. [ ] cp в deploy + commit

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-09 06:12
