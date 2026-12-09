#!/usr/bin/env python3
"""Generate API_REFERENCE.md from extracted exports."""

import os

def main():
    # Read extracted exports
    exports_file = '/home/u/society/state/exports_full.txt'
    if not os.path.exists(exports_file):
        print("ERROR: exports_full.txt not found")
        return
    
    with open(exports_file, 'r') as f:
        lines = [l.strip() for l in f if l.strip()]
    
    # Parse into modules
    modules = {}
    for line in lines:
        if '|' not in line:
            continue
        parts = line.split('|')
        if len(parts) >= 4:
            module, func, lineno, sig = parts[0], parts[1], parts[2], parts[3]
            if module not in modules:
                modules[module] = []
            modules[module].append({'func': func, 'line': lineno, 'sig': sig})
    
    # Generate markdown
    md_lines = []
    md_lines.append('# API Reference\n')
    md_lines.append('Экспортируемые функции из production JS файлов.')
    md_lines.append('Обновлено: 2026-12-09')
    md_lines.append(f'Всего модулей с экспортами: {len(modules)}')
    md_lines.append(f'Всего экспортируемых функций: {len(lines)}')
    md_lines.append('\n---\n')
    
    for module in sorted(modules.keys()):
        md_lines.append(f'\n## {module}\n')
        for item in modules[module]:
            md_lines.append(f"### `{item['func']}`")
            md_lines.append(f"- **Расположение:** {module}:{item['line']}")
            md_lines.append(f"- **Сигнатура:** `{item['sig']}`")
            md_lines.append('')
    
    md_content = '\n'.join(md_lines)
    output_file = '/home/u/society/API_REFERENCE.md'
    with open(output_file, 'w') as f:
        f.write(md_content)
    
    print(f"Generated {output_file}")
    print(f"Functions: {len(lines)}, Modules: {len(modules)}")

if __name__ == '__main__':
    main()