# Instructions for Codex: draw the art of the game "Thủ Sơn Môn"

Read this file first. Everything needed is in this folder. Do not change anything outside it.

## What is here
- `danh-sach.json`: every image, with output file, batch (`dot`), target size, transparency and the request file.
- `yeu-cau/<group>/<name>.md`: one complete request per image. It stands alone: subject, composition, background, shared style, things to avoid.
- `tham-chieu/`: reference images.
- `kiem-tra.py`: checks the results and makes the small game files.
- `ra/`: put the results here (create it).

## How to work
1. Draw one batch at a time, in the order of `danh-sach.json`: some images are built on an earlier one. Start with batch 1 only.
2. For each image: open its request file, load the listed reference images so you can see them, then use your built-in image generation tool with the text under "Prompt" as written. One call per image. Do not shorten the style part.
3. Look at the result. Redraw it, at most twice, if it has text or letters in it, a cut-off subject, a non-transparent background where transparency was asked for, or a style unlike the references.
4. Save it as PNG to the output path in the request. Do not leave it only in Codex's own image folder. If the file already exists, keep the old one and save the new one as `<name>-v2.png`.
5. After the batch run `python3 kiem-tra.py <batch number>` (needs Pillow). Fix what it reports.
6. Stop after each batch. Report which images are done, which you redrew, and which are still weak and why. **Batch 1 is a style sample: do not start batch 2 until the owner has approved it.**

## Rules
- If transparency does not work, do not fake it with a painted checkerboard and do not erase the background by colour. Say so and stop.
- Do not switch to a paid API key or another image model without asking.
- Do not download or imitate art from other games, films, novels or toys.
- Card frames: `khung-cap-4.png` (gold) is drawn first. All other `khung-cap-*` and `khung-thuc-tinh` are EDITS of it, so that the outline and the zones stay identical. The game swaps them in place.
- Awakened skills (`*-thuc-tinh.png`): always load the normal picture of the same skill first. Side by side, they must be recognisable as the same skill, and the awakened one must be stronger at first glance.
- Monsters must look fierce, not cute. The owner rejected the current round, gentle ones. They have their own style block; `tham-chieu/soi-hung.jpg` shows the direction. The screenshot `man-choi.jpg` still shows the old monsters: ignore them. `quai/lang` is in batch 1 as the sample for all others.
- Monsters: draw all pictures in `quai/` for a chapter first, then the three-view sheets in `quai-mau/`, each with its approved picture loaded. The sheets are for building 3D models and are not used in the game itself.
- Red belongs to the enemy on the battlefield. On the player's side it appears only on the level 5 card frame and as talisman ink.
- Keep one look: from batch 2 on, also load the approved `ra/ky-nang/phan.png` and `ra/chan-dung/van-ban-than.png` as references.

## Skill levels

| Level | Frame file | Colour |
| --- | --- | --- |
| 1 | `the/khung-cap-1` | grey |
| 2 | `the/khung-cap-2` | blue |
| 3 | `the/khung-cap-3` | violet |
| 4 | `the/khung-cap-4` | gold |
| 5, maximum | `the/khung-cap-5` | red |
| 6th pick, awakened | `the/khung-thuc-tinh` | shimmering seven-colour rainbow (owner's request) |

The game writes the level number and draws the level marks itself.

## Card layout, for the skill cards
The game stacks: card frame, then the skill picture, then text.

| Zone | From the top of the card |
| --- | --- |
| Name | 8% to 15% |
| Skill picture, square, about 60% of the card width | 16% to 41% |
| Description | 47% to 90% |
