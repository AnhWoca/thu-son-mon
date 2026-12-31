import re,sys
s=open('page.ts').read()
head=s[s.index('function unpack'):s.index('/** Trời chiều')]
a=s.index('    const plainRig') if '    const plainRig' in s else s.index('const plainRig')
line=s[s.index('const plainRig = '):]; line=line[:line.index('\n')]
body=s[s.index('    let had = 0;'):s.index('    const from0 =')]
mesh=s[s.index('    const her: Record'):s.index('    const { face } = paintPerson')]
paint=s[s.index('    const { face } = paintPerson'):s.index('    const air = sky(scene);')]
mesh=mesh.replace('scene.add(root); ','').replace(' scene.add(blade);','')
line=line.replace('clips = await clipsOf(plainRig), ','')
out='''/** Nhân vật kiểu mới cho trận đấu của game: cùng cách gọi với createHero của game, dáng được tính từng khung từ bảng động tác sẵn có. SINH TỪ gen.py */
import * as T from "three";
import { rigged } from "./models/person";
import { ALL, Body, DEG, Figure, Hand, ANKLE, BALL, ankleOf, wave, mix } from "./models/poser";
import { HEAD, Shape, TALL, drop, shorter } from "./models/rig";
import { Knees } from "./src/player/knees";
import { paintPerson } from "./src/player/look";
import { Limb, Springs } from "./src/player/springs";
import { updateToon } from "./src/player/toon";
'''+head+'''
type Dang = Record<"P" | "T" | "g" | "d" | "c" | "m" | "b", number[]>;
type Dt = { ten: string | null; ra(k: string): boolean; nghi(): void; buoc(dt: number): Dang | null };
const told = (_: number): void => {}, hand = (p: number[], fingers: number[], palm: number[], elbow: number[], curl: number, gun = 0): Hand => ({ p, fingers, palm, elbow, curl, gun });
const NGHI: Dang = { P: [-.085, 1.335, .4], T: [.14, 1.2, .4], g: [0, 0, 0], d: [0, 0, 0], c: [0, 0], m: [0, 0], b: [0, 0, 0, 0] };
export async function anime(where: string, shape: Shape, dt3: Dt): Promise<any> {
    '''+line+'\n'+body+mesh+paint+open('tran-duoi.ts').read()
out=out.replace('${where.startsWith("nhan-vat") ? "json" : "bin"}','bin')
open('tran-hero.ts','w').write(out)
