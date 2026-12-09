# Find functions >20 lines in /home/u/society/js (cron-generated task helper)
import re, glob, os
os.chdir('/home/u/society')
for f in sorted(glob.glob('js/*.js')):
    src = open(f).read().split('\n')
    fn = None
    start = 0
    for i, line in enumerate(src, 1):
        if fn is None and re.match(r'\s*(function \w+|const \w+ = .*(=>|function))', line):
            fn = line.strip()[:60]
            start = i
        elif fn and line.startswith('}'):
            if i - start > 20:
                print(f"{f}:{start} len={i-start+1} {fn}")
            fn = None