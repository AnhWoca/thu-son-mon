# Gộp hai kiểu dựng tóc của nam và nữ thành một tệp cho cả bốn kiểu: duoi, nua, xoa, bui. Kiểu lấy từ biến môi trường TOC khi nướng.
import os,re
AP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lam(d,O):
    nam=d=='nam'; s=open(f'{AP}/nu/models/hair.ts').read(); m=open(f'{AP}/nam/models/hair.ts').read()
    def r(a,b):
        nonlocal s
        assert a in s,(d,a[:80]); s=s.replace(a,b,1)
    def lay(a,b): i=m.index(a); return m[i:m.index(b,i)]
    TOC='const TOC: string = (globalThis as any).process?.env?.TOC ?? "%s", MAN = TOC === "nua" || TOC === "xoa", BUI = TOC === "nua" || TOC === "bui" || (%s && TOC === "duoi"), VONG = %s && (TOC === "nua" || TOC === "bui");\nconst XMAN = "%s", XDUOI = "%s";\n'%(('duoi','false','false','man','hair') if nam else ('nua','true','true','hair','duoi'))
    r('/** Where the head bone stands',TOC+'/** Where the head bone stands')
    if nam:
        a=s.index('    return (x, y, z) => { const ax'); b=s.index('\n',a); q=m.index('    return (x, y, z) => { const ax'); s=s[:a]+m[q:m.index('\n',q)]+s[b:]
        r('function high(py: number): number { return 1.442 + (580 - py) * BUST; }',lay('/** Lọn mai của chàng','/** A place traced').rstrip())
        a=s.index('const LOCK_LINE ='); b=s.index('\n',a); q=m.index('const LOCK_LINE ='); s=s[:a]+m[q:m.index('\n',q)]+s[b:]
        r('mix(table(LOCK_SIDE, p.y, 1), table(LOCK_SIDE, p.y, 2)','mix(table(LOCK_SIDE, drawnAt(p.y), 1), table(LOCK_SIDE, drawnAt(p.y), 2)')
    tail=lay('/* ---------- đuôi ngựa ---------- */','/* ---------- strands ---------- */')
    r('/* ---------- strands ---------- */',tail+'/* ---------- strands ---------- */')
    # xương: bộ cũ giữ thứ tự, bộ thêm nối vào cuối cùng để số thứ tự xương trong dữ liệu cũ không đổi
    a=s.index('export function hairChains()'); b=s.index('\n}\n',a)+3
    s=s[:a]+'''const manChains = (): Chain[] => RIBS.map((q, i) => ({ name: XMAN + String(i), parent: "Head", points: JOINTS.map((y) => toModel(drape(q, y))) }));
const duoiChains = (): Chain[] => [0, 1, 2].map((i) => ({ name: XDUOI + String(i), parent: "Head", points: LINKS.map((t) => toModel(mane(t, (i - 1) * 1.57, i === 1 ? 0 : 0.55))) }));
export function hairChains(): Chain[] {
    const out = %s();
    for (const side of [1, -1]) { out.push({ name: side > 0 ? "hair7" : "hair8", parent: "Head", points: LOCK_LINE.map(([y, x, z]) => toModel(new Vector3(x * side, y, z))) }); }
    return out;
}
export function hairExtra(): Chain[] { return %s(); }
'''%(('duoiChains','manChains') if nam else ('manChains','duoiChains'))+s[b:]
    # chia sức cho xương màn tóc
    r('down(i, JOINTS, y, 1 - f, load); down(i + 1, JOINTS, y, f, load);','manh(i, y, 1 - f, load); manh(i + 1, y, f, load);')
    a=s.index('    const swing = (q: number, y: number'); 
    sw=lay('    const swing = (a: number, t: number','    const firm =').replace('const swing','const vay').replace('`hair${c}_${k}`','`${XDUOI}${c}_${k}`')
    s=s[:a]+'''    const manh = (chain: number, y: number, share: number, load: Load): void => {
        let left = share; for (let k = JOINTS.length - 2; k >= 0; k--) { const w = left * smoothstep(JOINTS[k] + 0.045, JOINTS[k] - 0.045, y); load.add(id(`${XMAN}${chain}_${k}`), w); left -= w; }
        load.add(head, left);
    };
'''+sw+s[a:]
    # các mảng theo kiểu
    r('    /* ---------- the curtain ---------- */\n    const pixel','    if (!MAN) {\n'+lay('    /* ---------- tóc chải ngược','    /* ---------- đuôi tóc').replace('around: () => 2,','around: () => %s,'%('2' if nam else '4.3'))+'    }\n    if (TOC === "duoi") {\n'+lay('    /* ---------- đuôi tóc','    /** A strand between two').replace('swing(','vay(').replace('around: () => 2.5','around: () => %s'%('2.5' if nam else '4.8'))+'    }\n    /* ---------- the curtain ---------- */\n    const pixel')
    r('for (let i = 0; i <= CUTS.length; i++) {\n        const a = i === 0','for (let i = 0; MAN && i <= CUTS.length; i++) {\n        const a = i === 0')
    r('for (const [mid, half, tip] of [[0.42','for (const [mid, half, tip] of !MAN ? [] : [[0.42')
    r('''    for (const side of [1, -1]) {
        // The blue swings''','''    for (const side of MAN ? [1, -1] : []) {
        // The blue swings''')
    r('for (let i = 0; i < turns; i++) {','for (let i = 0; BUI && i < turns; i++) {')
    a=s.index('    /* ---------- búi tóc và hai vòng'); b=s.index('for (const side of [1, -1]) {',a); s=s[:b]+'for (const side of VONG ? [1, -1] : []) {'+s[b+len('for (const side of [1, -1]) {'):]
    if nam:
        r('const C = new Vector3(0, 1.724, -0.026), R = [0.047, 0.040, 0.045], turns = 8;','const C = new Vector3(0, 1.700, -0.096), R = [0.043, 0.040, 0.041], turns = 8, NGHIENG = new Vector3(1, 0, 0);')
        r('Math.sin(f) * Math.cos(a) * R[2]).add(C); }','Math.sin(f) * Math.cos(a) * R[2]).applyAxisAngle(NGHIENG, -0.64).add(C); }')
        i=s.index('NGHIENG = new'); q=s.rindex('around: () => 2, line: 0',0,s.index('applyAxisAngle(NGHIENG')); s=s[:q]+'around: () => 4.3, line: 0'+s[q+len('around: () => 2, line: 0'):]
    open(f'{O}/models/hair.ts','w').write(s)
    p=open(f'{O}/models/person.ts').read(); p=p.replace('import { buildHair, hairChains }','import { buildHair, hairChains, hairExtra }').replace('...scarfChains()]','...scarfChains(), ...hairExtra()]')
    p=p.replace('export async function build(_only: string[]): Promise<[string, Sculpt][]> {\n    const rig = rigged(), fig = figureOf(rig), mk = (): Sculpt => new Sculpt(rig.segments), face = mk(), hair = mk()','/** Chỉ dựng tóc, theo kiểu trong biến môi trường TOC. */\nexport async function build(only: string[]): Promise<[string, Sculpt][]> {\n    const rig = rigged(), fig = figureOf(rig), mk = (): Sculpt => new Sculpt(rig.segments), face = mk(), hair = mk()')
    p=p.replace('    buildSword(sword);\n','    if (only.includes("toc")) { await buildHead(rig, face); await buildHair(rig, hair); await shadeFace(face, hair); return [["Hair", hair]]; }\n    buildSword(sword);\n'); assert '"toc"' in p
    open(f'{O}/models/person.ts','w').write(p)
    # tô: búi và đuôi của bên kia dùng mã riêng
    h=open(f'{O}/src/player/paint/hair.ts').read(); x=open(f'{AP}/{"nu" if nam else "nam"}/src/player/paint/hair.ts').read()
    a=x.index('    } else if (part == 2.0) {\n')+len('    } else if (part == 2.0) {\n'); khac=x[a:x.index('    } else if (part == 3.0',a)].replace('- 25.0 > 2.25','- 25.0 > 4.55')
    a=h.index('    } else if (part == 2.0) {\n'); h=h[:a]+'    } else if (part == 2.0 && vArt.x - 25.0 > 4.15) {\n'+khac+h[a:]
    open(f'{O}/src/player/paint/hair.ts','w').write(h)
