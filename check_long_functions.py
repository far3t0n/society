#!/usr/bin/env python3
import re
import os

# Читаем все js файлы
js_files = [f for f in os.listdir('js') if f.endswith('.js') and 'tests' not in f]

long_functions = []

for js_file in js_files:
    with open(f'js/{js_file}', 'r') as f:
        lines = f.readlines()
    
    # Ищем функции
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        # Ищем function definition
        if line.startswith('function ') or re.match(r'^\w+\s*=\s*function', line) or re.match(r'^const\s+\w+\s*=', line):
            # Находим конец функции (по отступам или скобкам)
            start_line = i + 1
            brace_count = 0
            found_start = False
            end_line = i
            
            for j in range(i, min(i + 50, len(lines))):  # Ищем до 50 строк
                line_content = lines[j]
                brace_count += line_content.count('{') - line_content.count('}')
                
                if '{' in line_content:
                    found_start = True
                
                if found_start and brace_count == 0:
                    end_line = j
                    break
            
            func_length = end_line - start_line + 1
            if func_length > 20:
                long_functions.append((js_file, start_line, end_line, func_length))
                print(f"Найдена функция >20 строк: {js_file}:{start_line}-{end_line} ({func_length} строк)")
        
        i += 1

print(f"\nВсего найдено: {len(long_functions)} функций >20 строк")