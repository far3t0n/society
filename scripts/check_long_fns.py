import re
import os

os.chdir('/home/u/society')
files = [f for f in os.listdir('js') if f.endswith('.js') and 'tests' not in f]
long_fns = []

for fname in files:
    with open(f'js/{fname}') as f:
        content = f.read()
    
    # Find function definitions
    fn_pattern = r'(function\s+\w+\s*\([^)]*\)\s*\{[^}]*\})'
    matches = re.finditer(fn_pattern, content, re.DOTALL)
    
    for match in matches:
        fn_text = match.group(1)
        lines = fn_text.count('\n') + 1
        fn_name = re.search(r'function\s+(\w+)', fn_text)
        if fn_name and lines > 20:
            long_fns.append((fname, fn_name.group(1), lines))

if long_fns:
    print(f"Found {len(long_fns)} functions >20 lines:")
    for f, name, lines in long_fns[:10]:
        print(f"  {f}: {name} ({lines} lines)")
else:
    print("No functions >20 lines found")