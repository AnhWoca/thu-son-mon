# Từ hai nguồn nam/ và nu/ sinh ra bản cho bộ ghép: thêm nhuộm tóc, màu da, màu mắt, ấn ký, thanh chỉnh mặt
import re,shutil,os,sys
AP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,AP+'/bo'); import toc
AN=open('an-ky.glsl').read(); NEP_HAM,NEP=open('nep-nhan.glsl').read().split('//--- THÂN',1); NEP=NEP[NEP.index('\n')+1:]; NEP0=NEP
for d in ('nam','nu'):
    O=f'{AP}/bo/{d}'; shutil.rmtree(O,ignore_errors=True)
    shutil.copytree(f'{AP}/{d}',O,ignore=shutil.ignore_patterns('node_modules','out','site')); os.symlink(f'{AP}/{d}/node_modules',f'{O}/node_modules')
    def edit(f,prs):
        s=open(f'{O}/{f}').read()
        for a,b,*n in prs:
            assert a in s,(d,f,a[:90]); s=s.replace(a,b) if n else s.replace(a,b,1)
        open(f'{O}/{f}','w').write(s)
    NEP=NEP0.replace('DO_DAM','1.0' if d=='nam' else '0.78'); toc.lam(d,O)
    edit('src/player/toon.ts',[
      ('type Light = {','''/** Màu người chơi chọn, dùng chung cho mọi phần của một người. */
export const CHON = { uDa: { value: new Color(1, 1, 1) }, uToc: { value: new Color(1, 1, 1) }, uTocNgon: { value: new Color(1, 1, 1) }, uTocBat: { value: 0 }, uSan: { value: -1000 }, uMa: { value: 0 }, uBac: { value: 0 } };
type Light = {'''),
      ('uDusk: light.uDusk }; }','uDusk: light.uDusk, ...CHON } as any; }'),
      ('varying vec3 vLamp;\n${head}','varying vec3 vLamp;\nuniform float uSan;\n${head}'),
      ('    ${bend}\n    vWorld = at.xyz;','    ${bend}\n    at.y = max(at.y, uSan);\n    vWorld = at.xyz;'),
      ('uniform vec3 uDusk;\nvarying vec4 vPaint;','''uniform vec3 uDusk;
uniform vec3 uDa; uniform vec3 uToc; uniform vec3 uTocNgon; uniform float uTocBat; uniform float uMa; uniform float uBac;
/** Chỗ đứng ngang mái tóc, để chia sợi bạc, và phần bạc sớm hơn (tóc mai). decorate của tóc và râu đặt hai số này. */
float gSoi = 0.0, gMai = 0.0;
varying vec4 vPaint;'''),
      ('void main() {\n    float code','''vec3 nhuom(vec3 p) {
    float k = dot(p, vec3(0.3, 0.4, 0.3)) / 0.066; vec3 goc = mix(uToc, uTocNgon, smoothstep(1600.0, 1050.0, vArt.y * 1000.0));
    return k < 1.0 ? goc * mix(0.22, 1.0, k * k) : mix(goc, min(vec3(0.95), goc * 1.5 + 0.10), clamp((k - 1.0) / 3.5, 0.0, 1.0));
}
float soiHat(float i) { return fract(sin(i * 91.17) * 437.58); }
/** Tóc bạc: từng sợi to nhỏ khác nhau chuyển sang trắng bạc, nhìn xa thì hoà lại. */
vec3 toBac(vec3 mau, vec3 goc) {
    float k = dot(goc, vec3(0.3, 0.4, 0.3)) / 0.066, w = fwidth(gSoi) * 1.4;
    vec3 trang = k < 1.0 ? vec3(0.50, 0.52, 0.60) * mix(0.30, 1.0, k * k) : mix(vec3(0.50, 0.52, 0.60), vec3(0.86, 0.88, 0.94), clamp((k - 1.0) / 2.6, 0.0, 1.0));
    float muc = clamp(uBac + gMai * uBac * (1.0 - uBac) * 0.9, 0.0, 1.0), s = gSoi, t = 0.0, can = 0.0;
    for (int i = 0; i < 3; i++) { float f = i == 0 ? 9.0 : i == 1 ? 23.0 : 51.0, u = s * f, a = floor(u), e = smoothstep(0.0, 1.0, fract(u)), g = (i == 0 ? 0.45 : 0.35) * smoothstep(1.2, 0.4, w * f); t += g * mix(soiHat(a + 7.0 * float(i)), soiHat(a + 1.0 + 7.0 * float(i)), e); can += g; }
    mau = mix(mau, trang * 0.42, 0.62 * muc);
    float n = can > 0.01 ? t / can : 0.5, che = mix(muc, smoothstep(-0.10, 0.10, n - mix(0.76, 0.32, muc)), clamp(can * 1.4, 0.0, 1.0));
    return mix(mau, trang, muc >= 0.99 ? 1.0 : che * mix(0.66, 0.95, muc));
}
void main() {
    float code'''),
      ('    c *= 1.0 + gBright;','''    // Tâm ma: chìm trong bóng tối tím sẫm, viền người đỏ tím.
    c = mix(c, vec3(0.055, 0.040, 0.085) * (0.35 + 2.2 * dot(c, vec3(0.3, 0.5, 0.2))) + vec3(0.42, 0.05, 0.30) * pow(1.0 - facing, 2.2), uMa * (1.0 - 0.75 * smoothstep(0.14, 0.30, gBright)) * (1.0 - skin * smoothstep(0.10, 0.30, paint.r - 2.0 * max(paint.g, paint.b))));
    c *= 1.0 + gBright;'''),
      ('vec3 paint = decorate(vPaint.rgb, kind, drawn), n','vec3 paint = decorate(vPaint.rgb * mix(vec3(1.0), uDa, skin), kind, drawn), n'),
      ('    // One tone of shade.','    if (hair > 0.5) { vec3 goc = paint; if (uTocBat > 0.5) { paint = nhuom(paint); } if (uBac > 0.001) { paint = toBac(paint, goc); } }\n    // One tone of shade.'),
      ('uSoft: { value: bend === "" ? 0 : 1 } }','uSoft: { value: bend === "" ? 0 : 1 }, uSan: CHON.uSan }'),
      ('uniform float uFace;\nvarying','uniform float uFace;\nuniform float uSoft;\nuniform float uSan;\nvarying'),
      ('    vShown = 1.0;\n','    vShown = 1.0;\n    // Váy trong nhiều nếp sát nhau: không kẻ viền, kẻo nét viền chui qua thành đốm.\n    if (uFace < 0.5 && uSoft < 0.5 && uv.x >= 20.0 && uv.x < 30.0 && color.a > 0.25 && color.a < 0.5) { vShown = 0.0; }\n    // Mặt lót của áo ngoài và tay áo cũng vậy.\n    if (uFace < 0.5 && uSoft < 0.5 && uv.y > 3.5 && uv.x >= 10.0 && uv.x < 40.0) { vShown = 0.0; }\n'),
      ('* vShown;\n    gl_Position','* vShown;\n    at.y = max(at.y, uSan);\n    gl_Position'),
      ('uBehind: face.uniforms.uBehind }','uBehind: face.uniforms.uBehind, ...CHINH }'),
      ('import { AHEAD, FACE,','import { AHEAD, CHINH, FACE,'),
      ('const inkOf = (face: number, bend = "") =>','const inkOf = (face: number, bend = "", dau = "") =>'),
      ('    vertexShader: `\n${CHEEK}\nuniform float uPixel;','    vertexShader: `\n${CHEEK}\n${dau}\nuniform float uPixel;'),
      ('hairInk = inkOf(0, BEND);','hairInk = inkOf(0, BEND), rauInk = inkOf(0, THEO_MA, "attribute vec3 aGoc;"); rauInk.vertexShader = rauInk.vertexShader.replace("* vShown;\\n    at.y", "* vShown * 0.5;\\n    at.y");'),
      ('mesh.name === "Hair" ? hairInk : ink;','mesh.name === "Hair" ? hairInk : mesh.name === "Rau" ? rauInk : ink;'),
      ('/** Paint for her face, whose','''/** Râu đi theo chỗ da nó mọc khi má lùi lại lúc nhìn nghiêng (cheek). */
const THEO_MA = "at.xyz -= uAhead * cheek((modelMatrix * vec4(aGoc, 1.0)).xyz, uv);";
/** Sơn cho râu. Màu của lưới mang: ngang lọn, dọc lọn, số riêng (tuoi-rau.ts). */
export function toonRau(): ShaderMaterial<any> {
    return new ShaderMaterial({ vertexColors: true, uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...lit(), uSide: SIDE, uAhead: AHEAD, uMiddle: MIDDLE }, lights: true, vertexShader: vertex(CHEEK + "\\nattribute vec3 aGoc;", THEO_MA), fragmentShader: fragment(`
vec3 decorate(vec3 base, float kind, out float drawn) {
    drawn = 0.0; float c = base.r * 2.0 - 1.0, k = base.g, w = max(fwidth(c), 1.0e-3); gSoi = c * 0.16 + base.b * 7.3; gMai = 0.5;
    vec3 col = mix(vec3(0.066, 0.060, 0.084), vec3(0.120, 0.120, 0.165), 0.8 * smoothstep(0.45, 0.10, abs(c + 0.15)) * smoothstep(0.05, 0.30, k) * smoothstep(0.80, 0.45, k));
    col = mix(col, vec3(0.030, 0.027, 0.044), 0.75 * smoothstep(0.62, 0.95, abs(c)));
    float soi = min(abs(c - 0.34), abs(c + 0.42)); return mix(col, vec3(0.022, 0.019, 0.032), 0.65 * smoothstep(0.05 + w, 0.05, soi) * smoothstep(0.08, 0.25, k) * smoothstep(0.35, 0.10, w));
}
vec3 finish(vec3 c, vec3 base, float kind, float lit, vec3 n, vec3 v) { return c + base * vec3(0.16, 0.15, 0.10) * (1.0 - lit); }`) });
}

/** Paint for her face, whose'''),
    ])
    edit('src/player/paint/hair.ts',[('    vec3 col = navy;\n','    vec3 col = navy;\n    gSoi = at.x * (part == 0.0 ? 1.4 : 0.6) + c * (part == 2.0 ? 0.55 : 0.10) + part * 3.7 + 0.012 * sin(y * 0.021 + at.x * 9.0); gMai = part == 2.0 && at.x < 1.5 ? 1.0 : 0.0;\n')])
    s=open(f'{O}/src/player/face.ts').read()
    if d=='nu':
        a=s.index('    if (uBehind < 1.0 && half_.x < 14.0'); b=s.index('    }\n',a)+6; s=s[:a]+s[b:]
    def r(a,b,all=False):
        global s
        assert a in s,(d,a[:80]); s=s.replace(a,b) if all else s.replace(a,b,1)
    r('export const FACE = `','''/** Ấn ký, màu mắt và các thanh chỉnh khuôn mặt. uChinh: [cách mắt, cao mắt, rộng, cao], [xếch mắt, cao mày, xếch mày, dày mày], [rộng miệng, cao miệng, cười, cao mũi], [môi, má, tròng, 0]. */
export const CHINH = { uTuoi: { value: 0 }, uLun: { value: 0 }, uRauNen: { value: new Vector4() }, uAn: { value: 0 }, uAnMau: { value: new Vector3(0.78, 0.16, 0.24) }, uAnSang: { value: 0.5 }, uMatMau: { value: new Vector3() }, uMatBat: { value: 0 }, uMay: { value: new Vector3(-1, 0, 0) }, uChinh: { value: [new Vector4(0, 0, 1, 1), new Vector4(0, 0, 0, 1), new Vector4(1, 0, 0, 0), new Vector4(0, 0, 1, 0)] } };
export const FACE = `''')
    r('import { MathUtils, Object3D, Quaternion, Vector2, Vector3 }','import { MathUtils, Object3D, Quaternion, Vector2, Vector3, Vector4 }')
    r('    if (uBehind >= 1.0 ||',NEP+'    if (uBehind >= 1.0 ||')
    r('float gPixel;\n','''float gPixel;
/** Độ tuổi 0 tới 1, và râu lún phún. */
uniform float uTuoi; uniform float uLun; uniform vec4 uRauNen;
#define da pow(uDa, vec3(0.4545))
uniform int uAn; uniform vec3 uAnMau; uniform float uAnSang; uniform vec3 uMatMau; uniform float uMatBat; uniform vec3 uMay; uniform vec4 uChinh[4];
''')
    r('/** A four-pointed glint. */',AN+NEP_HAM+'\n/** A four-pointed glint. */')
    r('    return mix(c, deep, smoothstep(soft, -soft, hole)','''    if (uMatBat > 0.5) { float l = dot(c, vec3(0.3, 0.5, 0.2)); c = l < 0.5 ? uMatMau * (0.25 + 1.5 * l) : mix(uMatMau, vec3(1.0), (l - 0.5) * 1.6); deep = uMatMau * 0.18 + 0.02; }
    return mix(c, deep, smoothstep(soft, -soft, hole)''')
    r('vec3 drawFeatures(vec3 skin, vec2 at, out float drawn) {\n','vec3 drawFeatures(vec3 skin, vec2 at, out float drawn) {\n')
    r('at.y < 1425.0 || at.y > 1522.0) { return skin; }','at.y < 1420.0 || at.y > 1526.0) { return skin; }')
    r('    if (uBehind >= 1.0 ||','''    if (uAn > 0 && uBehind < 1.0 && half_.x < 18.0 && at.y > 1526.0 && at.y < 1564.0) {
        float e = 1.2 * anKy(vec2(at.x, at.y - 1544.0) / 1.2), f = cover(e); drawn = f; gBright = 0.30 * uAnSang * f;
        c = mix(c, mix(uAnMau, vec3(1.0), 0.15), 0.38 * uAnSang * exp(-max(e, 0.0) * 0.55));
        return pow(mix(c, uAnMau, f), vec3(2.2)) / mix(LIFT, LESS, f);
    }
    if (uBehind >= 1.0 ||''')
    r('abs(uSlant.x))), at.y);','abs(uSlant.x))), at.y - uChinh[2].w);')
    r('0.7), at.y), vec2(-1.4','0.7), at.y - uChinh[2].w), vec2(-1.4')
    r('mix(c, ${vec(0xefbfb8)}, 0.95','mix(c, da * ${vec(0xefbfb8)}, 0.95')
    r('    { vec2 l = half_ -','    vec2 hm = vec2(half_.x / uChinh[2].x, half_.y - uChinh[2].y); hm.y -= uChinh[2].z * smoothstep(3.0, 12.0, hm.x);\n    { vec2 l = hm -')
    s=re.sub(r'c = mix\(c, (\$\{vec\(0x\w+\)\}), (0\.\d+) \* lip \* clear\)',r'c = mix(c, mix(da, vec3(1.0), 0.4) * \1, clamp(\2 + uChinh[3].x, 0.0, 1.0) * lip * clear)',s)
    r('c = mix(c, ${vec(0xe9b7a9)}','c = mix(c, da * ${vec(0xe9b7a9)}')
    r('length((half_ - vec2(0.0, 1434.0))','length((hm - vec2(0.0, 1434.0))')
    r('cover(brushed(half_, ${AT_MOUTH}','cover(brushed(hm, ${AT_MOUTH}'); r('smoothstep(1.4, 4.6, half_.x)','smoothstep(1.4, 4.6, hm.x)')
    s=re.sub(r'float aside = max\(0\.0, uSide \* side\), browed = 0\.95 \* cover\(brushed\(half_ - vec2\(0\.0, 3\.2 \* aside\), (.*?), max\((vec3\([^)]*\)), vec3\(least',r'''float aside = max(0.0, uSide * side); vec2 hb = half_ - vec2(38.0, 1511.0 + uChinh[1].y); hb = vec2(hb.x, hb.y - uChinh[1].z * hb.x) + vec2(38.0, 1511.0);
    float browed = 0.95 * cover(brushed(hb - vec2(0.0, 3.2 * aside), \1, max(\2 * uChinh[1].w, vec3(least''',s); assert 'hb - vec2' in s
    s=re.sub(r'c = mix\(c, (\$\{vec\(0x\w+\)\}), browed\)',r'c = mix(c, uMay.x < 0.0 ? \1 : uMay, browed)',s); assert 'uMay.x' in s
    r('at.y - ${EYE_Y.toFixed(1)});\n','at.y - ${EYE_Y.toFixed(1)});\n    p -= uChinh[0].xy; { float q = uChinh[1].x; p = vec2(p.x * cos(q) + p.y * sin(q), p.y * cos(q) - p.x * sin(q)) / uChinh[0].zw; }\n')
    s=re.sub(r'c = mix\(c, (\$\{vec\(0x\w+\)\}), (0\.\d+) \* smoothstep\(17\.0',r'c = mix(c, da * \1, clamp(\2 + uChinh[3].y, 0.0, 1.0) * smoothstep(17.0',s); assert 'uChinh[3].y' in s
    s=re.sub(r'float edge = oval\(deep - (vec2\([^)]*\)), (vec2\([^)]*\))\)',r'float edge = oval(deep - \1, \2 * uChinh[3].z)',s); s=s.replace('irisColor(deep','irisColor(deep / uChinh[3].z'); assert 'uChinh[3].z' in s
    r('${vec(0xf0bfb5)}','da * ${vec(0xf0bfb5)}'); r('${vec(0xe2aba4)}','da * ${vec(0xe2aba4)}'); r('${vec(0xe2a7a0)}','da * ${vec(0xe2a7a0)}'); r('mix(${vec(0xc78f80)}','mix(da * ${vec(0xc78f80)}')
    # ---- Dáng mắt và khuôn mặt chọn sẵn (mat-mau.ts)
    shutil.copy(f'{AP}/bo/mat-mau.ts',O); shutil.copy(f'{AP}/bo/tuoi-rau.ts',O)
    r('import { tempo } from "./tempo";','import { tempo } from "./tempo";\nimport { KIEU_MAT, KHUON, DangMat, Khuon, nanDuong } from "../../mat-mau";\nimport { matTheoTuoi } from "../../tuoi-rau";')
    MD=re.search(r'max\(vec3\(([^)]*)\) \* uChinh\[1\]\.w',s).group(1)
    r(f'vec3({MD}) * uChinh[1].w','uMayDay * uChinh[1].w')
    r('uChinh: { value: [new','uMayDay: { value: new Vector3(%s) }, uTrong: { value: new Vector4(0, 1, 1, 0) }, uNep: { value: new Vector4(1, 0, 1, 0) }, uMui: { value: new Vector3(1, 1, 0) }, uMoi: { value: new Vector3(1, 1, 0) }, uChinh: { value: [new'%MD)
    r('uniform vec4 uChinh[4];','uniform vec4 uChinh[4]; uniform vec3 uMayDay;\n/** uTrong: tròng dời dọc, độ mở mi dưới, bề ngang, trần mi. uNep: đậm nếp mí, phấn đuôi mắt, mi dưới, má hồng. uMui, uMoi: xem Khuon. */\nuniform vec4 uTrong; uniform vec4 uNep; uniform vec3 uMui; uniform vec3 uMoi;')
    r('at.y - uChinh[2].w);','at.y - uChinh[2].w); nose = vec2(nose.x / uMui.x, (nose.y - uMui.z - 1457.0) / uMui.y + 1457.0);')
    r('at.y - uChinh[2].w), vec2(-1.4','at.y - uChinh[2].w - uMui.z), vec2(-1.4')
    r('vec2 l = hm - vec2(0.0, 1433.4);','vec2 l = (hm - vec2(0.0, 1433.4)) / vec2(uMoi.x, uMoi.y);')
    s=re.sub(r'clamp\((0\.\d+) \+ uChinh\[3\]\.x',r'clamp(\1 + uMoi.z + uChinh[3].x',s); assert 'uMoi.z' in s
    s=re.sub(r'oval\(deep - vec2\(0\.0, (1\.\d)\)',r'oval(deep - vec2(0.0, \1 + uTrong.x)',s); assert '+ uTrong.x)' in s
    r('irisColor(deep / uChinh[3].z','irisColor((deep - vec2(0.0, uTrong.x)) / uChinh[3].z')
    r('front = deep - uSlant * vec2(3.2, 2.4);','front = deep - uSlant * vec2(3.2, 2.4) - vec2(0.0, uTrong.x);')
    r('- 12.0 * uClosed + 4.4 * aside, soft','- 12.0 * uClosed + 4.4 * aside - uTrong.w, soft')
    r('vec2 w = p - vec2(0.0, 3.0 * aside);','vec2 w = vec2(p.x / uTrong.z, (p.y - 3.0 * aside) / uTrong.y);')
    r('cover(ticks) * (1.0 - uClosed)','cover(ticks) * uNep.z * (1.0 - uClosed)')
    r('0.90 * cover(brushed(p, ${AT_CREASE}','min(1.0, 0.90 * uNep.x) * cover(brushed(p, ${AT_CREASE}')
    r('    if (abs(p.x) > 34.0 || p.y < -16.0 || p.y > 22.0)','    // Má hồng dưới mắt.\n    c = mix(c, da * vec3(0.95, 0.47, 0.47), 0.70 * uNep.w * smoothstep(1.0, 0.15, length((p - vec2(9.0, -22.0)) / vec2(15.0, 8.0))));\n    // Phấn đỏ ở đuôi mắt.\n    c = mix(c, da * vec3(0.93, 0.36, 0.36), 0.62 * uNep.y * smoothstep(13.0, 1.0, length((p - vec2(23.0 * uTrong.z, 1.0)) * vec2(0.80, 1.15))));\n    if (abs(p.x) > 42.0 || p.y < -20.0 || p.y > 26.0)')
    # đường nét theo dáng đang chọn
    r('    /** `body` must still stand','    /** Dáng mắt và khuôn mặt đang chọn, cùng các đường đã nắn sẵn. */\n    private dm: DangMat = KIEU_MAT.%s.goc; khuon: Khuon = KHUON.%s.goc;\n    private lid = LID; private low = LOW; private under = UNDER; private top = TOP; private wing = WING; private tufts = TUFTS; private crease = CREASE;\n    datDang(mat: string, khuon: string, tuoi = 0): void {\n        const d = this.dm = matTheoTuoi(KIEU_MAT.%s[mat] ?? KIEU_MAT.%s.goc, tuoi), k = this.khuon = KHUON.%s[khuon] ?? KHUON.%s.goc, n = (l: Line, w: "mi" | "nep" | ""): Line => nanDuong(l, LID, d, w);\n        this.lid = n(LID, ""); this.low = n(LOW, ""); this.under = n(UNDER, "mi"); this.top = n(TOP, "mi"); this.wing = n(WING, "mi"); this.tufts = TUFTS.map((l) => n(l, "mi")); this.crease = n(CREASE, "nep");\n        CHINH.uTrong.value.set(d.trongY, d.duoi, d.ngoai, d.tran < 90 ? 3 : 0); CHINH.uNep.value.set(d.mi, d.hong, d.long, k.phan ?? 0);\n        const y = k.mayDay ?? [%s]; CHINH.uMayDay.value.set(y[0], y[1], y[2]); CHINH.uMui.value.set(k.mui[0], k.mui[1], k.mui[2]); CHINH.uMoi.value.set(k.moi[0], k.moi[1], k.moi[2]);\n        this.close(0);\n    }\n    get trong(): number { return this.dm.trong_; }\n    private seam(x: number): number { const d = this.dm; return seam(x) * d.duoi + 0.6 * (x > 0 ? d.duoiMat : d.khoe) * x * x; }\n\n    /** `body` must still stand'%(d,d,d,d,d,d,MD))
    i=s.index('    close(k: number): void {'); j=s.index('    /** Blink now, unless she already does',i); t=s[i:j]
    for x,y in [('seam(','this.seam('),('along(LID','along(this.lid'),('along(UNDER','along(this.under'),('along(LOW','along(this.low'),('along(TOP','along(this.top'),('along(WING','along(this.wing'),('TUFTS.length','this.tufts.length'),('along(TUFTS[n]','along(this.tufts[n]'),('along(CREASE','along(this.crease'),('along(BROW','along(this.khuon.may ?? BROW'),('along(MOUTH','along(this.khuon.mieng ?? MOUTH')]:
        assert x in t,x; t=t.replace(x,y)
    s=s[:i]+t+s[j:]
    open(f'{O}/src/player/face.ts','w').write(s)
    g=open(f'{AP}/{d}/gen.py').read().replace("open('tran-duoi.ts')","open('../duoi.ts')").replace('import { updateToon } from "./src/player/toon";','import { CHON, updateToon } from "./src/player/toon";\\nimport { CHINH } from "./src/player/face";')
    g=g.replace('import { CHON, updateToon } from "./src/player/toon";\\nimport','import { CHON, updateToon } from "./src/player/toon";\nimport')
    g=g.replace("export async function anime(where: string, shape: Shape, dt3: Dt)","export const AN_KY = { lan: ['lien-hoa', 'tan-nguyet', 'han-mai', 'hoa-lien', 'ho-diep', 'le-chau', 'bang-hoa', 'phuong-vu'], van: ['kiem-y', 'loi-an', 'thien-viem', 'thien-nhan', 'long-giac', 'van-van', 'tinh-than', 'liet-nhat'] };\nexport const MAU_AN: Record<string, string> = { son: '#d02c44', hong: '#f0708f', kim: '#e8ac38', bich: '#1fa886', lam: '#3a8cf0', tu: '#9a5cd8', ngan: '#f2f6ff', mac: '#2c2433' };\nexport async function anime(where: string, shape: Shape, dt3: Dt, chon: any = {})")
    open(f'{O}/gen.py','w').write(g)
