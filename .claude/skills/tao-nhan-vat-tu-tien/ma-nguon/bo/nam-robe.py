# Sinh models/robe.ts cho nam từ bản cũ (cu/robe-nam-cu.ts): dáng áo đàn ông.
import os,re
AP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(AP+'/bo/cu/robe-nam-cu.ts').read()
def r(a,b):
    global s
    assert s.count(a)>=1,a[:90]; s=s.replace(a,b,1)
def khuc(a,b,moi):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+moi+s[j:]
khuc('const SKIRT = [','const SKIRT_TOP','''const SKIRT = [
    [0.035, 0.174, 0.146, 0.188], [0.150, 0.172, 0.145, 0.184], [0.300, 0.170, 0.143, 0.178], [0.450, 0.168, 0.140, 0.171], [0.600, 0.165, 0.135, 0.163], [0.750, 0.161, 0.128, 0.152],
    [0.870, 0.158, 0.121, 0.138], [0.960, 0.150, 0.112, 0.121], [1.040, 0.1390, 0.1010, 0.0880], [1.100, 0.1290, 0.0960, 0.0790],
];
''')
khuc('const SLEEVE = [','type Way','''const SLEEVE = [[0.06, 0.0450, 0.0450, 0.0450], [0.085, 0.0495, 0.0495, 0.0485], [0.12, 0.0530, 0.0540, 0.0520], [0.20, 0.0580, 0.0650, 0.0570], [0.28, 0.0640, 0.0840, 0.0620], [0.36, 0.0700, 0.1080, 0.0670], [0.44, 0.0750, 0.1250, 0.0700]];
/** Tay áo nửa: dừng giữa cẳng tay, để lộ hộ uyển. */
const mouth = (back: number): number => mix(0.318, 0.372, smoothstep(-0.35, 1, back));

''')
# thân: ngực phẳng và nở, eo không thắt
r('    const over = (grow: number): Field => dressed(fig, grow);','''    const than = (f: Field): Field => (x, y, z) => f(x, y, z) - (0.013 * Math.exp(-Math.pow((y - 1.110) / 0.075, 2)) + 0.007 * Math.exp(-Math.pow((y - 1.300) / 0.060, 2))) * smoothstep(0.02, 0.09, Math.abs(x)) * smoothstep(0.24, 0.17, Math.abs(x));
    const over = (grow: number): Field => than(dressed(fig, grow));''')
# trường trong: quần dài sẫm, ít nếp
r('bottom = (a: number): number => mix(0.150, 0.120, smoothstep(0.3, -1, Math.cos(a)));','bottom = (_a: number): number => 0.190;')
s=s.replace('pleat(a, 20, y, 0.0105)','pleat(a, 11, y, 0.0060)').replace('pleat(a, 20, y, 1)','pleat(a, 11, y, 1)')
# vạt ngoài mở rộng phía trước, buông thẳng
r('open = (y: number): number => mix(0.60, 0.17, smoothstep(0.10, 1.05, y));','open = (y: number): number => mix(0.74, 0.40, smoothstep(0.10, 1.05, y));')
r('return mix(0.330, 0.165, Math.pow(smoothstep(0, 0.36, e), 0.8)) - 0.030 * smoothstep(0.5, 1, e); };','return mix(0.420, 0.372, smoothstep(0, 0.30, e)) - 0.020 * smoothstep(0.5, 1, e); };')
r('0.010 * smoothstep(0.9, 0.2, y) + edge * pleat(a + 0.1, 13, y, 0.0125)','0.001 * smoothstep(0.9, 0.2, y) + edge * pleat(a + 0.1, 9, y, 0.0075)')
r('pleat(a + 0.1, 13, y, 1)','pleat(a + 0.1, 9, y, 1)')
r('    /* ---------- đai lưng ---------- */','''    // Quần dài bó vào ủng. Lúc ngồi thì thay bằng trường trong (tờ INNER), xem locPhan trong duoi0.ts.
    for (const s of [1, -1]) {
        const tag = s > 0 ? "_l" : "_r", dui = id("thigh" + tag), ong = id("calf" + tag), no = table;
        const PHONG = [[0.255, 0.008], [0.290, 0.014], [0.325, 0.030], [0.380, 0.031], [0.460, 0.022], [0.540, 0.018], [0.700, 0.014], [0.900, 0.010]];
        const at: Surface = (u, v) => { const a = u * TAU, y = mix(0.900, 0.255, v); return fig.leg(s, y, a, no(PHONG, y, 1) + 0.0045 * Math.sin(a * 5 + y * 9) * smoothstep(0.62, 0.36, y) + 0.0030 * Math.sin(y * 95 + Math.cos(a) * 1.6) * Math.exp(-Math.pow((y - 0.355) / 0.050, 2))); };
        attach(to, outward(30, 46, at, 0.0026, true, (v) => { const y = mix(0.900, 0.255, v); return fig.leg(s, y, 0, 0).add(fig.leg(s, y, Math.PI, 0)).multiplyScalar(0.5); }), RED, (_x, y, _z, _u, _v, load) => { const k = smoothstep(0.450, 0.575, y), t = smoothstep(0.86, 0.95, y); load.add(id("pelvis"), t); load.add(dui, k * (1 - t)); load.add(ong, 1 - k); }, (p) => { const u = p.u; p.a = tone(CLOTH, 0.52); mark(p, 9, (u - 0.5) * 0.3, p.y); });
    }
    {
        // Tấm che trước: một dải vải dày buông thẳng từ đai, viền như vạt áo.
        const NU = 14, NV = 40, top = 1.080, end = 0.375, half = (y: number): number => mix(0.074, 0.056, smoothstep(end, top, y));
        const at: Surface = (u, v) => { const x = (u - 0.5) * 2, tip = v > 0.9 ? (1 - Math.abs(x)) * 0.040 * (v - 0.9) / 0.1 : 0, y = mix(top, end, v) - tip, h = half(y), w = table(SKIRT, y, 1), p = flare(Math.asin(clamp(x * h / w, -1, 1)), y, 0.020 + 0.010 * smoothstep(1.05, 0.90, y) + 0.003 * (1 - x * x)); p.x = x * h; return p; };
        twoSided(outward(NU, NV, at, 0.0034), (NU + 1) * (NV + 1), RED, ROSE, swing, (p, b) => {
            const x = (p.u - 0.5) * 2, y = p.y, h = half(y), low = y - end + (1 - Math.abs(x)) * 0.040; p.a = tone(CLOTH, b ? 0.12 : 0.56);
            p.u = 10 * SHEET.OUTER + 5 + clamp(x * h, -0.2, 0.2); p.v = Math.max(0, low) + (b ? 5 : 0); if (!b) { p.r = (1 - Math.abs(x)) * h * 1.15; p.g = y; p.b = 0; }
        });
    }

    /* ---------- đai lưng ---------- */''')
r('const LOW = 1.066, HIGH = 1.140','const LOW = 1.052, HIGH = 1.146'); r('(1 - v) * (y1 - y0)); });','(1 - v) * 0.074); });')
r('sash(LOW, HIGH, 0.0190','sash(LOW, HIGH, 0.0225'); s=s.replace('0.0215, 0.0032, GOLD','0.0250, 0.0042, GOLD')
s=s.replace('girdle(0, 1.103, 0.029)','girdle(0, 1.099, 0.034)')
# khoá đai chữ nhật bo góc
r('new Vector3(Math.cos(i / count * TAU) * w, Math.sin(i / count * TAU) * h, 0)','(() => { const c = Math.cos(i / count * TAU), q = Math.sin(i / count * TAU); return new Vector3(Math.sign(c) * Math.pow(Math.abs(c), 0.45) * w, Math.sign(q) * Math.pow(Math.abs(q), 0.45) * h, 0); })()')
r('tube(oval(0.026, 0.019), 56, 10, () => 0.0040, true)','tube(oval(0.034, 0.030), 72, 10, () => 0.0052, true)')
r('0.0235, 0.0185, 0.0095)','0.0250, 0.0210, 0.0100)')
r('[[0.045, 0, 0.010, 0.0055], [0.031, 0.021, 0.006, 0.006], [0.031, -0.021, 0.006, 0.006]]','[[0.056, 0, 0.010, 0.012]]')
s=s.replace('girdle(a, 1.103, 0.0240)','girdle(a, 1.099, 0.0275)')
# bỏ nơ và hai dải buông
i=s.index('    for (const [name, s, end] of [["cord0"'); j=s.index('    {\n        const a = 0.72, y0',i); s=s[:i]+s[j:]
r('const a = 0.72, y0','const a = 0.95, y0'); r('["cord2", 0.72]','["cord2", 0.95]')
# hộ uyển
r('        // Tay áo lót trắng ôm cổ tay.','''        // Hộ uyển: ống da sẫm bó cẳng tay, ba vòng kim loại và một viên ngọc.
        const theo: Hang = (x, y, z, _u, _v, load) => { const d = rel.set(x, y, z).sub(w.at(0)).dot(w.axis); load.add(fore, 1 - 0.22 * smoothstep(0.42, 0.455, d)); load.add(palm, 0.22 * smoothstep(0.42, 0.455, d)); };
        const vong = (d: number, them: number) => (q: number): Vector3 => { const r = girth(Math.min(d, 0.41)) + them; return w.at(d).addScaledVector(w.rear, Math.cos(q) * r).addScaledVector(w.side, Math.sin(q) * r); };
        const D0 = 0.300, D1 = 0.452, day = (v: number): number => mix(0.0165, 0.0120, v) + 0.004 * Math.pow(v, 6);
        attach(to, outward(28, 14, (u, v) => vong(mix(D0, D1, v), day(v))(u * TAU), 0.0034, true, (v) => w.at(mix(D0, D1, v))), DEEP, theo, plain(CLOTH, 0.58));
        for (const [d, k] of [[D1 - 0.004, 1], [0.415, 0.8], [0.350, 0.8]]) { const f = vong(d, day((d - D0) / (D1 - D0)) + 0.0015); attach(to, tube([...Array(20).keys()].map((i) => f(i / 20 * TAU)), 40, 7, () => 0.0036 * k, true), GOLD, theo, plain(GEAR, 0.7)); }
        for (const q of [Math.PI / 2]) { const f = vong(0.383, day(0.55) + 0.002), p = f(q), o = p.clone().sub(w.at(0.383)).normalize(); attach(to, gemStamp(p, w.axis, o, 0.0120, 0.0190, 0.006), GOLD, theo, plain(GEAR, 0.7)); attach(to, gemStamp(p.clone().addScaledVector(o, 0.003), w.axis, o, 0.0070, 0.0120, 0.006), GEM, theo, plain(GEAR, 0.7)); }
        // Tay áo lót trắng ôm cổ tay.''')
# bỏ dải lụa sau lưng
i=s.index('    /* ---------- dải lụa ---------- */\n    {'); j=s.index('    /* ---------- hài ---------- */',i); s=s[:i]+s[j:]
r('attach(to, cut(whole, (_x, y) => y - 0.020).left, BOOT','attach(to, tube([...Array(24).keys()].map((i) => new Vector3(X + Math.sin(i / 24 * TAU) * 0.0505, 0.291 + 0.016 * Math.cos(i / 24 * TAU), -0.022 + Math.cos(i / 24 * TAU) * 0.0505)), 48, 7, () => 0.0042, true), GOLD, (_x, _y, _z, _u, _v, load) => { load.add(calf, 1); }, plain(GEAR, 0.7));\n        attach(to, cut(whole, (_x, y) => y - 0.020).left, BOOT')
# ủng cao hơn, trâm ngắn không tua
r('Q(-0.128, y, z), Q(-0.04, y, z), Q(0.04, y, z), Q(0.092, y, z)','Q(-0.074, y, z), Q(-0.03, y, z), Q(0.03, y, z), Q(0.070, y, z)'); r('const h = Q(-0.136, y, z);','const h = Q(-0.082, y, z);')
i=s.index('    const fall = (t: number)'); j=s.rindex('}'); s=s[:i]+s[j:]
open(AP+'/nam/models/robe.ts','w').write(s)
h=open(AP+'/bo/cu/hair-nam-cu.ts').read(); assert 'const SHORT = 0.62;' in h; open(AP+'/nam/models/hair.ts','w').write(h.replace('const SHORT = 0.62;','const SHORT = 0.40;'))
