import { Mesh, Object3D } from "three";
import { assets } from "clay";
import { Face } from "./face";
import { BEND, PAINT as HAIR } from "./paint/hair";
import { PAINT as ROBE } from "./paint/robe";
import { dress, toon, toonFace } from "./toon";

/** Sơn cho nhân vật vừa nạp, lúc còn đứng nguyên thế dựng. */
export function paintPerson(model: Object3D, more: Mesh[] = []): { face: Face } {
    const face = new Face(model.getObjectByName("Head")!, model), skin = toonFace(face), robe = toon(ROBE, assets.texture("") as any), hair = toon(HAIR, assets.texture("") as any, BEND), found: Mesh[] = [];
    model.traverse((o) => { if (o instanceof Mesh) { found.push(o); } });
    found.push(...more);
    for (const m of found) { m.frustumCulled = false; dress(m, m.name === "Face" ? skin : m.name === "Hair" ? hair : robe); }
    return { face };
}
