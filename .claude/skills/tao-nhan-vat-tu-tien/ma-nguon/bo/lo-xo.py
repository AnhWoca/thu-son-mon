import sys
d=sys.argv[1]; s=open('tran-hero.ts').read(); a='        { chains: ["cord0", "cord1"]'; assert a in s
s=s.replace(a,('        { chains: row("man", 7), stiff: 15, loose: 7.5, damping: 0.60, air: 1.5, inertia: 0.32, weight: 18, limit: 0.26, guide: { depth: [-0.142, -0.196, -0.196, -0.190] } },\n' if d=='nam' else '        { chains: row("duoi", 3), stiff: 14, loose: 6.5, damping: 0.55, air: 1.5, inertia: 0.30, weight: 8, limit: 0.30 },\n')+a,1)
open('tran-hero.ts','w').write(s)
