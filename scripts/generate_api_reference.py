#!/usr/bin/env python3
"""Generate API_REFERENCE.md from extracted exports."""

from datetime import date
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Modules without extracted functions, documented manually to keep full module coverage.
SPECIAL_MODULES = {
    'js/tickdelta.js': (
        'Фасад для совместимости (task-101). Не содержит экспортируемых функций — все функции '
        'определены в подмодулях tickdelta-core.js, tickdelta-cache.js и tickdelta-render.js, '
        'которые загружаются до этого файла. Файл оставлен как точка входа для тестов и index.html.'
    ),
    'js/config.js': (
        '**Примечание:** Модуль экспортирует объект-конфигурацию CONFIG (все константы баланса игры).\n\n'
        '### `CONFIG`\n'
        '- **Расположение:** js/config.js:3\n'
        '- **Сигнатура:** `const CONFIG = {...}`\n'
        '- **Примечание:** Объект-конфигурация. Все константы баланса. Экспортируется как глобальная переменная.'
    ),
}


def main():
    exports_file = BASE_DIR / 'state' / 'exports_full.txt'
    if not exports_file.exists():
        print("ERROR: exports_full.txt not found")
        return

    with open(exports_file, 'r') as f:
        lines = [l.strip() for l in f if l.strip()]

    modules = {}
    for line in lines:
        if '|' not in line:
            continue
        parts = line.split('|')
        if len(parts) >= 4:
            module, func, lineno, sig = parts[0], parts[1], parts[2], parts[3]
            modules.setdefault(module, []).append(
                {'func': func, 'line': lineno, 'sig': sig}
            )

    all_modules = sorted(set(modules) | set(SPECIAL_MODULES))

    md_lines = []
    md_lines.append('# API Reference\n')
    md_lines.append('Экспортируемые функции из production JS файлов.')
    md_lines.append(f'Обновлено: {date.today().isoformat()}')
    md_lines.append(f'Всего модулей с экспортами: {len(all_modules)}')
    md_lines.append(f'Всего экспортируемых функций: {len(lines)}')
    md_lines.append('\n---\n')

    for module in all_modules:
        md_lines.append(f'\n## {module}\n')
        if module in SPECIAL_MODULES:
            md_lines.append(SPECIAL_MODULES[module] + '\n')
            continue
        for item in modules[module]:
            md_lines.append(f"### `{item['func']}`")
            md_lines.append(f"- **Расположение:** {module}:{item['line']}")
            md_lines.append(f"- **Сигнатура:** `{item['sig']}`")
            md_lines.append('')

    output_file = BASE_DIR / 'API_REFERENCE.md'
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write('\n'.join(md_lines))

    print(f"Generated {output_file}")
    print(f"Functions: {len(lines)}, Modules: {len(all_modules)}")


if __name__ == '__main__':
    main()
