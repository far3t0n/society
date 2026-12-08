import re, glob, os
os.chdir('/home/u/society')
for f in sorted(glob.glob('js/*.js')):
    src = open(f).read().split('\n')
    i = 0
    while i < len(src):
        m = re.search(r'function\s+([a-zA-Z_$][\w$]*)\s*\(', src[i])
        if m:
            depth = 0; started = False; j = i
            while j < len(src):
                depth += src[j].count('{') - src[j].count('}')
                if '{' in src[j]: started = True
                if started and depth == 0: break
                j += 1
            length = j - i + 1
            if length > 25:
                print(f"{f}:{i+1} {m.group(1)}() — {length} lines")
            i = j + 1
        else:
            i += 1