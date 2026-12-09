#!/usr/bin/env python3
"""
Script 2: Сопоставление функций из js/*.js с тестами.
Извлекает все публичные функции и проверяет наличие тестов.
"""
import os
import re
import sys
from pathlib import Path

def extract_functions(js_dir):
    """Извлекает все function declarations из js/*.js (без tests/)."""
    functions = {}
    
    for file_path in Path(js_dir).glob("*.js"):
        if "tests" in str(file_path):
            continue
            
        try:
            content = file_path.read_text()
            # Ищем все ^function name(
            matches = re.findall(r'^function ([a-zA-Z][a-zA-Z0-9_]*)\s*\(', content, re.MULTILINE)
            for func_name in matches:
                if func_name not in functions:
                    functions[func_name] = []
                functions[func_name].append(str(file_path))
        except Exception as e:
            print(f"ERROR reading {file_path}: {e}", file=sys.stderr)
    
    return functions

def check_test_coverage(functions, tests_dir):
    """Проверяет, есть ли тесты для каждой функции."""
    test_files = list(Path(tests_dir).glob("*.js"))
    test_content = "\n".join([f.read_text() for f in test_files])
    
    untested = []
    tested = []
    
    for func_name, files in functions.items():
        # Ищем function name или 'name(' в тестах
        if re.search(rf'\b{func_name}\b', test_content):
            tested.append((func_name, files))
        else:
            untested.append((func_name, files))
    
    return tested, untested

if __name__ == "__main__":
    js_dir = "/home/u/society/js"
    tests_dir = "/home/u/society/js/tests"
    
    print("=== EXTRACTING FUNCTIONS ===")
    functions = extract_functions(js_dir)
    print(f"Found {len(functions)} unique functions")
    
    print("\n=== CHECKING TEST COVERAGE ===")
    tested, untested = check_test_coverage(functions, tests_dir)
    
    print(f"Tested: {len(tested)}")
    print(f"UNTESTED: {len(untested)}")
    
    print("\n=== UNTESTED FUNCTIONS ===")
    for func_name, files in sorted(untested):
        print(f"{func_name}: {', '.join(files)}")
    
    # Сохраняем отчёт
    report_path = "/home/u/society/state/coverage_report.txt"
    with open(report_path, "w") as f:
        f.write(f"Total functions: {len(functions)}\n")
        f.write(f"Tested: {len(tested)}\n")
        f.write(f"UNTESTED: {len(untested)}\n\n")
        f.write("=== UNTESTED ===\n")
        for func_name, files in sorted(untested):
            f.write(f"{func_name}: {', '.join(files)}\n")
    
    print(f"\nReport saved to {report_path}")