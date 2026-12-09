#!/usr/bin/env python3
"""Audit functions > 20 lines in js/*.js"""
import os, re, sys

js_dir = '/home/u/society/js'
long_funcs = []

for fname in sorted(os.listdir(js_dir)):
    if not fname.endswith('.js') or 'test' in fname:
        continue
    filepath = os.path.join(js_dir, fname)
    with open(filepath) as f:
        lines = f.readlines()
    
    in_func = False
    func_name = None
    func_start = 0
    brace_count = 0
    
    for i, line in enumerate(lines, 1):
        # Detect function start
        m = re.match(r'^function\s+(\w+)', line)
        if m:
            func_name = m.group(1)
            func_start = i
            in_func = True
            brace_count = line.count('{') - line.count('}')
        elif in_func:
            brace_count += line.count('{') - line.count('}')
            if brace_count <= 0:
                # Function ended
                func_len = i - func_start + 1
                if func_len > 20:
                    long_funcs.append(f"{fname}:{func_start}-{i} ({func_len} lines) — {func_name}")
                in_func = False
                func_name = None

if long_funcs:
    print("Functions > 20 lines:")
    for f in long_funcs:
        print(f"  {f}")
else:
    print("✓ No functions > 20 lines found")

sys.exit(0)