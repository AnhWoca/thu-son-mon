import { skeleton } from "./bones";
import { figureOf } from "./figure";
import { buildHair, hairChains } from "./hair";
import { buildHands } from "./hands";
import { buildHead, shadeFace } from "./head";
import { Rig, TALL, buildRig, kneeChains } from "./rig";
import { buildRobe, cordChains, robeChains, scarfChains, sleeveChains } from "./robe";
import { Sculpt } from "./sculpt";
import { buildSword } from "./sword";
import { shadeIn } from "./shade";

/** Bộ xương của cô: xương của kho gốc cộng thêm xương cho tóc, váy, tay áo, dây đai và dải lụa. */
export function rigged(shape = TALL): Rig {
    const bare = skeleton(), first = buildRig(bare.root, bare.bones, []), { root, bones } = skeleton();
    return buildRig(root, bones, [...hairChains(), ...kneeChains(), ...robeChains(), ...sleeveChains(figureOf(first)), ...cordChains(), ...scarfChains()], shape);
}
export async function build(_only: string[]): Promise<[string, Sculpt][]> {
    const rig = rigged(), fig = figureOf(rig), mk = (): Sculpt => new Sculpt(rig.segments), face = mk(), hair = mk(), robe = mk(), sword = mk();
    buildSword(sword);
    await buildHead(rig, face); await buildHair(rig, hair); await shadeFace(face, hair);
    await buildRobe(rig, fig, robe); await buildHands(rig, robe);
    await shadeIn([{ sculpt: robe, power: 0.55 }], [{ sculpt: robe, power: 1 }, { sculpt: hair, power: 0.4 }]);
    return [["Face", face], ["Hair", hair], ["Robe", robe], ["Sword", sword]];
}
