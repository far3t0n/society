import re, glob, os
os.chdir('/home/u/society')
for f in sorted(glob.glob('js/*.js')):
    lines = open(f).read().split('\n')
    in_fn = False
    fn_start = 0
    fn_name = ""
    brace_depth = 0
    for i, line in enumerate(lines):
        if not in_fn:
            m = re.search(r'function\s+(\w+)\s*\(', line)
            if m:
                in_fn = True
                fn_name = m.group(1)
                fn_start = i
                brace_depth = 0
        if in_fn:
            brace_depth += line.count('{') - line.count('}')
            if '{' in ''.join(lines[fn_start:i+1]) and brace_depth <= 0:
                length = i - fn_start + 1
                if length > 20:
                    print(f"{f}:{fn_start+1} len={length} function {fn_name}")
                in_fn = False