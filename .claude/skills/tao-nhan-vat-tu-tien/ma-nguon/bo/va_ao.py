s=open('ao0.ts').read()
def r(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b,1)
r("type Xuong = { ten: string[]; cho: (n: string) => T.Vector3; ha: number };","type Xuong = { ten: string[]; cho: (n: string) => T.Vector3; ha: number; lui: (y: number) => number };")
a=s.index("    const tren = (y: number)"); b=s.index("    const phu = o.phu"); s=s[:a]+"    const tren = (y: number): number => { let a = 0, b = 1.4; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (x.lui(m) < y) { a = m; } else { b = m; } } return a; };\n"+s[b:]
r('xuong("spine_03"), (m, _dt, t) => { m.rotation.z = t * 0.14; });','lungXuong, (m, _dt, t) => { m.position.set(0, 1.50 - H, -0.27); m.rotation.z = t * 0.14; });')
r("    const phu = o.phu","    /** Khung đứng yên theo thế dựng nhưng đi theo xương lưng. */\n    const lungXuong = new T.Group(); lungXuong.matrixAutoUpdate = false; lungXuong.matrix.copy(khung.boneInverses[x.ten.indexOf(\"spine_03\")]); xuong(\"spine_03\").add(lungXuong); nhom.push(lungXuong);\n    const phu = o.phu")
a=s.index('    if (phu === "duong") { const c = xuong'); b=s.index("\n",a); s=s[:a]+s[b+1:]
a=s.index("    const lungGoc = x.cho"); b=s.index("    return {\n        nhom"); s=s[:a]+s[b:]
r(" for (const n of nhom) { if (n.userData.ngoiAn) { n.visible = !ngoi; } }"," void ngoi;")
open('ao.ts','w').write(s)
d=open('duoi0.ts').read()
def r(a,b):
    global d
    assert a in d,a[:70]; d=d.replace(a,b,1)
r("const robe = her.Robe, dung = robe.geometry,","const robe = her.Robe, goc = robe.geometry,")
r("    const ngoi = (() => {\n        const g = dung.clone()","    ghiVai(goc); let dung = goc; const dayDu = new WeakMap<T.BufferGeometry, T.BufferAttribute>();\n    /** Bản sao còn đủ mọi tam giác, kể cả phần đang cất. */\n    const dayLuoi = (n: T.BufferGeometry, ngoi = false): T.BufferGeometry => { const g = n.clone(); g.setIndex((dayDu.get(n) ?? n.index!).clone()); g.userData = { ngoi }; return g; };\n    const maySanNgoi = (nen: T.BufferGeometry): T.BufferGeometry => {\n        const g = dayLuoi(nen, true)")
r("        void col; return g;\n    })();","        void col; return g;\n    };\n    let ngoi: T.BufferGeometry | null = null;")
r("    const dat = (o: any): void => {",'''    thayLuoi(goc);
    // ---- Trang phục: cắt lại lưới áo, đổi màu, gắn thêm món riêng của bộ
    let phu: Phu | null = null, boAo = "goc";
    const xuongMay = { ten: names_, ha: drop(shape), lui: (y: number) => shorter(shape, y), cho: (n: string) => new T.Vector3().setFromMatrixPosition(rig.inverses[names_.indexOf(n)].clone().invert()) };
    const datAo = (ma: string): void => {
        if (!AO[ma]) { ma = "goc"; } if (ma === boAo) { return; } boAo = ma; mauAo(ma); phu?.bo(); phu = null; ngoi?.dispose(); ngoi = null; if (dung !== goc) { dung.dispose(); }
        dung = ma === "goc" ? goc : mayAo(dayLuoi(goc), ma, xuongMay); if (dangNgoi) { ngoi = maySanNgoi(dung); } thayLuoi(dangNgoi ? ngoi! : dung);
        if (ma !== "goc") { phu = dungPhu(ma, xuongMay, root, joints, bone, (m) => { const truoc = m.parent!.children.length; dress(m, vai); m.frustumCulled = false; return m.parent!.children.slice(truoc); }); }
    };
    const dat = (o: any): void => {
        if (o.ao !== undefined) { datAo(o.ao ?? "goc"); }''')
r("thayLuoi(on ? ngoi : dung);","if (on) { ngoi ??= maySanNgoi(dung); } thayLuoi(on ? ngoi! : dung);")
r("group.removeFromParent(); ngoi.dispose();","group.removeFromParent(); phu?.bo(); ngoi?.dispose(); goc.dispose();")
r("group.updateWorldMatrix(true, true); updateToon(camera);","phu?.dien(dt, last, dangNgoi); group.updateWorldMatrix(true, true); updateToon(camera);")
r("let w = 0, spin = 0, last = 0, tung = 0, dangNgoi = false, len = 0;","let w = 0, spin = 0, last = 0, tung = 0, len = 0;")
r("    // ---- Dáng ngồi: vải","    let dangNgoi = false;\n    // ---- Dáng ngồi: vải")
open('duoi.ts','w').write(d)
v=open('va_bo0.py').read()
a=v.index("    g=open(f'{AP}/{d}/gen.py')")
v=v[:a]+r'''    # Trang phục: màu của áo lấy từ bảng, hoa văn gấu theo bộ, ánh sáng theo độ quý
    s=open(f'{O}/src/player/paint/robe.ts').read()
    m=re.search(r'const vec3 GOLD = .*?;\n',s); goc=dict(re.findall(r'(\w+) = (vec3\([^)]*\))',m.group(0)))
    goc['HEM']=goc.get('TEAL') or 'vec3(0.330, 0.250, 0.620)'
    s=s.replace(m.group(0),"uniform float uAo; uniform vec3 uAoMau[16]; uniform int uVan; uniform float uSang; uniform vec3 uSangA; uniform vec3 uSangB; uniform float uGio;\nvec3 GOLD, WINE, TEAL, BLUSH, SNOW;\n",1)
    for a_,b_ in [('float gGilt;','float gGilt; float gChay;'),
        ('    drawn = 0.0; gGilt = 0.0;\n    float part = floor(vArt.x / 10.0);',"""    drawn = 0.0; gGilt = 0.0; gChay = 0.0;
    bool moi = uAo > 0.5;
    if (moi) { GOLD = uAoMau[1]; WINE = uAoMau[2]; TEAL = uAoMau[3]; BLUSH = uAoMau[4]; SNOW = uAoMau[5]; } else { GOLD = %s; WINE = %s; TEAL = %s; BLUSH = %s; SNOW = %s; }
    float part = floor(vArt.x / 10.0);
    if (vArt.x < 0.0) { float vai = floor(-vArt.x / 10.0); if (vai > 8.5) { gGilt = 1.0; gChay = 1.0; gBright = 0.25 + 0.15 * sin(uGio * 2.4 + vArt.y * 3.0); return base; } if (moi && vai > 0.5) { base = uAoMau[int(vai) + 7]; } }
    if (moi && vArt.x >= 0.0) { base = part == 6.0 ? uAoMau[6] : part == 4.0 || part == 5.0 ? uAoMau[2] : part == 7.0 ? uAoMau[5] : part == 8.0 ? (base.g > 0.15 ? uAoMau[3] : uAoMau[0]) : part == 2.0 ? uAoMau[5] : uAoMau[0]; }"""%tuple(goc[k] for k in('GOLD','WINE','HEM','BLUSH','SNOW')))]:
        assert a_ in s,a_; s=s.replace(a_,b_,1)
    s=re.sub(r'(        )base = (vec3\([^)]*\)); c = base;',r'\1if (!moi) { base = \2; } c = base;',s,count=1)
    s=s.replace('if (back) { return mix(base,','if (back) { if (moi) { return mix(base, uAoMau[7], 0.35 + 0.65 * smoothstep(0.5, 0.0, v)); } return mix(base,',1)
    s=s.replace('c = mix(c, vec3(0.330, 0.250, 0.620), 0.85','c = mix(c, TEAL, 0.85').replace('c = mix(c, vec3(0.360, 0.270, 0.640), ink(v - 0.012','c = mix(c, moi ? TEAL * 0.8 : vec3(0.360, 0.270, 0.640), ink(v - 0.012')
    s=re.sub(r'\n(\s+)for \(int i = 0; i < 9; i\+\+\)',r'\n\1if (uVan > 0) { gold = max(gold, 0.95 * ink(hoaVan(s, v, 0.170, 0.130, 0.058), both)); } else for (int i = 0; i < 9; i++)',s,count=1)
    s=re.sub(r'\n(\s+)for \(int i = 0; i < ([45]); i\+\+\)',r'\n\1if (uVan > 0) { gold = max(gold, 0.95 * ink(hoaVan(s, v, 0.115, 0.082, 0.036), both)); } else for (int i = 0; i < \2; i++)',s,count=1); assert s.count('hoaVan(')==2
    a_=re.search(r'        c = mix\(base, vec3\([^;]*;\n        c = mix\(c, base \* vec3',s); assert a_
    q_=a_.group(0); k_=q_.index('vec3('); e_=q_.index(')',k_)+1; s=s.replace(q_,q_[:k_]+'(moi ? mix(base, vec3(1.0), 0.45) : '+q_[k_:e_]+')'+q_[e_:],1)
    s=s.replace('vec3 decorate(vec3 base',open(f'{AP}/bo/hoa-van.glsl').read()+'vec3 decorate(vec3 base',1)
    g_=re.search(r'c \+= gGilt \* (vec3\([^)]*\)) \*',s); s=s.replace(g_.group(0),'c += gGilt * (1.0 - gChay) * (uAo > 0.5 ? GOLD * 0.42 : %s) *'%g_.group(1),1)
    k_=s.rindex('    return c;'); s=s[:k_]+"""    if (uSang > 0.5) {
        // Càng quý càng rực: chỉ thêu toả sáng, viền người ánh màu, một vệt sáng chạy dọc áo.
        float nhip = 0.78 + 0.22 * sin(uGio * 1.9 - vWorld.y * 2.6), ria = pow(1.0 - max(0.0, dot(n, v)), 2.6), vet = exp(-pow((fract(uGio * 0.20 - vWorld.y * 0.16 + vWorld.x * 0.05) - 0.5) * 16.0, 2.0)) * step(1.5, uSang);
        c = mix(c, mix(uSangA, uSangB, 0.55), clamp(gGilt * (0.10 + 0.13 * uSang) * nhip, 0.0, 0.85) * mix(1.0, 0.25, gChay));
        c += uSangA * ria * (0.05 + 0.10 * uSang) + mix(uSangA, uSangB, 0.5) * vet * (0.05 + 0.05 * uSang + 0.5 * gGilt);
        gBright += gGilt * 0.10 * uSang * nhip * (1.0 - 0.8 * gChay) + 0.10 * vet;
    }
"""+s[k_:]
    if d=='nam':
        # trường bên trong của nam sẫm như áo, không phải váy trắng
        a_='c = mix(SNOW, BLUSH, 0.85 * smoothstep(0.42, 0.0, v));'; assert a_ in s; s=s.replace(a_,'{ vec3 lot = moi ? mix(uAoMau[2], uAoMau[0], 0.22) : vec3(0.030, 0.040, 0.056); c = mix(lot, mix(lot, TEAL, 0.45), smoothstep(0.55, 0.0, v)); }')
    if d=='nam':
        a_='    } else if (part == 4.0) {'; assert a_ in s; s=s.replace(a_,'    } else if (part == 9.0) {\n        vec3 lot = moi ? mix(uAoMau[2], uAoMau[12], 0.5) : vec3(0.030, 0.036, 0.050); c = lot * (0.80 + 0.35 * smoothstep(0.7, 0.35, v));\n'+a_,1)
    open(f'{O}/src/player/paint/robe.ts','w').write(s)
    edit('src/player/toon.ts',[('uDusk: light.uDusk, ...CHON }','uDusk: light.uDusk, ...CHON, ...AO_U }'),('import { AHEAD, CHINH,','import { AO_U } from "../../ao-u";\nimport { AHEAD, CHINH,')])
    edit('src/player/look.ts',[('{ face: Face }','{ face: Face; vai: any }'),('return { face }','return { face, vai: robe }')])
    ro=open(f'{O}/models/robe.ts').read(); nen=dict(re.findall(r'\b(RED|DEEP|IVORY|GOLD|SILK|JADE|GEM|BOOT) = new Color\(0x(\w+)\)',ro)); nen.setdefault('BOOT',nen['DEEP'])
    open(f'{O}/ao-nen.ts','w').write('export const NAM = '+('true' if d=='nam' else 'false')+';\n'+'export const NEN: Record<string, string> = '+str({k:'#'+v for k,v in nen.items()})+';\n')
    t=open(f'{AP}/bo/ao.ts').read(); i_=t.index('/** 0 thân'); j_=t.index('const VAI ='); u=t[i_:j_]
    open(f'{O}/ao-u.ts','w').write('import * as T from "three";\n'+u); open(f'{O}/ao.ts','w').write(t[:i_]+'import { AO_U, uAoMau } from "./ao-u";\n'+t[j_:]); shutil.copy(f'{AP}/bo/ao-bang.ts',O)
'''+v[a:]
v=v.replace('import { CHON, updateToon } from "./src/player/toon";','import { CHON, dress, toonRau, updateToon } from "./src/player/toon"; import { AO, Phu, dungPhu, ghiVai, mauAo, mayAo } from "./ao"; import { BAC, Bo, TUOI, dungRau, khuonTheoTuoi } from "./tuoi-rau";')
open('va_bo.py','w').write(v)
