# Tạo lại danh-sach.json, danh-sach-anh.md và mọi tệp trong yeu-cau/. Đổi phong cách chung ở STYLE rồi chạy lại.
import json,os,shutil
D=os.path.dirname(os.path.abspath(__file__))+'/'
STYLE='''Shared style (identical for every image of this game, "Thu Son Mon"):
- Stylized 3D-rendered mobile game art with a hand-painted finish: chunky rounded shapes, smooth satin materials like a collectible vinyl figure, crisp painted highlights, soft ambient occlusion.
- Thin, even dark ink outline (#1c1530) around the main silhouette.
- One warm key light from the upper left, one cool pale-blue rim light from the right.
- World: Chinese xianxia (immortal cultivation) fantasy, bright, clean and heroic, never grim or gory.
- Core palette: jade green #4fe0bb, deep teal #2f7f74, pale silver-blue #d9f6ff, violet #b9a2ff, lavender #d3c8e8, imperial gold #ffd777 and #d8b25a, deep navy #0f2a5c, cream #f5ecdf.
- Colour rule: on the battlefield, red and orange mean enemy danger, so the hero's powers, swords and items never use them, not even in their awakened form; friendly fire is gold and white. The only red things on the player's side are the max-level card frame and the cinnabar ink of talismans.'''
AVOID='''Avoid: any text, letters, numbers, Chinese characters, logo, watermark or signature; UI buttons; photo realism; flat vector look; anime cel shading; copying any existing game, film, novel or toy character or item. The design must be original.'''
CUT='''Background: genuinely transparent (PNG with a real alpha channel). No backdrop, no floor, no cast shadow, no checkerboard pattern. Any glow stays close to the subject and fades out fully before the canvas edge; all four corners are fully transparent.'''
K={
'the':('Khung thẻ và trang trí','game UI art'),
'ky-nang':('Kỹ năng','skill illustration placed in the round-topped window of a skill card; the backdrop colour behind it changes with the skill level'),
'chieu-cuoi':('Chiêu cuối','ultimate-skill illustration placed in the round-topped window of a card'),
'phi-kiem':('Phi kiếm','flying sword item icon, also used on gacha cards'),
'phap-bao':('Pháp bảo','magic artifact item icon, also used on gacha cards'),
'tran-phap':('Trận pháp','magic formation item icon'),
'phu-chu':('Phù chú','paper talisman item icon'),
'bi-tich':('Bí tịch','secret manual (old book) item icon'),
'linh-sung':('Linh sủng','spirit pet portrait for gacha cards'),
'quai':('Quái và trùm','enemy illustration for the monster book and warning screens, also the design source for the 3D model'),
'quai-mau':('Bản vẽ mẫu để dựng quái 3D','three-view model sheet used to build a low-detail 3D model'),
'chan-dung':('Chân dung','character illustration'),
'nen':('Ảnh nền','full-screen phone background'),
}
ICON='Composition: 1:1 square, one single subject centred, filling about 82% of the canvas, clear margin on all sides. The silhouette must still be readable when shown 90 pixels wide: few large shapes, strong light-dark contrast, little fine detail. It must stand out on grey, blue, violet, gold, red and near-black cards alike: outside the dark ink outline runs a narrow, even cream-white rim, like a sticker edge.'
SW='Composition: 1:1 square, one single sword placed diagonally, tip at the upper right, pommel at the lower left, broad face of the blade towards the viewer, filling about 88% of the diagonal. Blade shown slightly wider than a real sword so it reads at 90 pixels wide. No hand, no scabbard.'
TR='Composition: 1:1 square, the round formation seen from above at a three-quarter angle, like a glowing disc lying on the ground, filling about 86% of the width. Readable at 90 pixels wide. All marks on it are abstract geometry, never letters.'
PH='Composition: 1:1 square, one upright rectangular strip of golden-yellow paper with slightly curled corners, tilted about 8 degrees, filling about 86% of the height. On it, in dark cinnabar ink, one large simple abstract emblem as described, drawn with a brush; it must not resemble any real writing or real religious talisman. The emblem glows softly in the effect colour given. Dark cinnabar is allowed for this ink only.'
BO='Composition: 1:1 square, one thick old thread-bound Chinese book standing at a three-quarter angle, cover towards the viewer, filling about 82% of the canvas. The cover has a blank label strip (no writing) and one large embossed emblem as described.'
PET='Composition: 1:1 square, one full-body creature, sitting or floating, facing three-quarters to the left, filling about 84% of the canvas. Chibi proportions: head about half of the body, big glossy eyes, short limbs, soft rounded shapes, same satin vinyl material as the heroes. Cute and collectible.'
A=[]
def add(k,i,vi,sub,comp,size,batch,refs=('man-choi',),cut=True,final=None): A.append(dict(k=k,id=i,vi=vi,sub=sub,comp=comp,size=size,batch=batch,refs=list(refs),cut=cut,final=[512,512] if final is None else final))
S=[1024,1024]
# --- thẻ
FR='Composition: tall portrait canvas, ratio about 0.43 to 1 (target 704 x 1632; if only a wider canvas is offered, use it and leave both sides transparent). One single empty card frame, front view, perfectly symmetrical, filling 96% of the canvas height. Outline shape: a tall rounded panel whose top and bottom edges swell into a gentle dome, with a small stepped notch at each shoulder. Upper zone, from 0% to 42% of the height: a smooth %s field ending at the bottom in a downward curve; keep it EMPTY, a name and a picture are added later by the game. Lower zone, from 42% to 100%: plain light cream #f7f0dc parchment with an almost invisible cloud pattern; keep it EMPTY, text is added later. '
fr=lambda c:FR.replace('%s',c).replace('96%%','96%')
C=[704,1632];CF=[528,1224]
GOLD='An empty skill card for level 4 of 5, gold. Double rounded border in polished imperial gold, thin bright inner line. Small jade cabochon set in a curling-cloud ornament at the top centre, a smaller cloud ornament at the bottom centre.'
add('the','khung-cap-4','Khung kỹ năng cấp 4, vàng',GOLD,fr('radiant golden yellow #ffc93c to #ffe48a'),C,1,final=CF)
SAME=' It belongs to a set with ra/the/khung-cap-4.png (the approved gold card, loaded as the edit target): keep exactly the same outline, border width, ornament positions, proportions and cream lower zone; change only the materials and colours described here.'
for n,vi,d,c,b in [
 (1,'xám','Level 1 of 5, grey. Border in plain brushed pewter, ornaments in matte grey stone, a dull clear crystal at the top centre. Modest and quiet, no glow.','soft stone grey #9aa3b2 to #d5dae3',2),
 (2,'xanh lam','Level 2 of 5, blue. Border in polished silver with blue enamel, ornaments in silver, a round sapphire at the top centre. Slight shine.','clear blue #3f8ff0 to #a9d3ff',2),
 (3,'tím','Level 3 of 5, violet. Border in pale gold with violet enamel, ornaments in pale gold, a faceted amethyst at the top centre. Soft glow along the inner line.','rich violet #8b4fe0 to #d3b2ff',2),
 (5,'đỏ, tối đa','Level 5 of 5, the maximum, red. Border in bright gold with deep crimson lacquer, ornaments in bright gold, a large glowing ruby at the top centre. The most precious of the five: strong inner glow and a fine golden rim light. Red is wanted here, festive and noble, not blood-like.','brilliant crimson #d5283a to #ff8a78',2)]:
    add('the',f'khung-cap-{n}',f'Khung kỹ năng cấp {n}, {vi}','An empty skill card. '+d+SAME,fr(c),C,b,refs=('man-choi','cap4'),final=CF)
add('the','khung-thuc-tinh','Khung kỹ năng thức tỉnh, bảy sắc cầu vồng','An empty skill card for the awakened form, one step beyond level 5: a shimmering seven-colour rainbow card, the most dazzling of the whole set. The thick border is polished prismatic crystal set between two thin bright white-gold lines; the seven rainbow colours (red #ff5a6e, orange #ff9d3c, yellow #ffe04a, green #4fe08a, sky blue #3fc8ff, indigo #5a7bff, violet #b86bff) flow around it in one smooth, continuous, saturated gradient, like light through a prism. Bright glints and small four-pointed sparkles along the border. The ornaments at the top and bottom centre become open wings of rainbow light; a large brilliant-cut diamond at the top centre throws tiny rainbow reflections. Luxurious and precious, clean and luminous, never dull, muddy, dark or like cheap plastic foil. It must look clearly more beautiful than the gold and red cards beside it.'+SAME+' The only shape change allowed: the light-wings at the top and bottom ornament.',fr('softly glowing pearl white with a gentle diagonal rainbow sheen, light enough that a skill picture of any colour stands out,'),C,2,refs=('man-choi','cap4'),final=CF)
add('the','khung-linh','Khung thẻ phẩm Linh, dùng luôn cho thẻ phúc duyên','An empty item card of the lowest rarity shown, "spirit" tier. Border in brushed silver and jade, simple curling-cloud corner ornaments, small round jade at the top centre.',fr('soft jade green #8fe6cc to #d6f7ea'),C,2,final=CF)
add('the','khung-tien','Khung thẻ phẩm Tiên','An empty item card of the middle rarity, "immortal" tier. Border in pale gold with violet enamel, lotus-petal ornaments at the shoulders, faceted violet gem at the top centre.',fr('luminous violet #a98bf5 to #e6dbff'),C,3,final=CF)
add('the','khung-than','Khung thẻ phẩm Thần','An empty item card of the highest rarity, "divine" tier. Rich imperial gold border with deep navy enamel, small wing-like cloud ornaments rising from both shoulders, a sun-and-crescent jewel at the top centre, tiny gold stars set in the border.',fr('deep navy #0f2a5c to royal blue #3d6fd1 with faint gold star dust'),C,3,final=CF)
add('the','lung-the','Mặt lưng thẻ','The back side of a collectible card, no empty zones. Deep navy lacquer, imperial gold border with curling clouds. In the centre a round gold medallion showing a mountain gate standing between two peaks above a sea of clouds, crossed by one upright sword.','Composition: tall portrait canvas, ratio about 0.43 to 1 (target 704 x 1632; if only a wider canvas is offered, use it and leave both sides transparent). One card, front view, perfectly symmetrical, filling 96% of the height. Same outline shape as a tall rounded panel whose top and bottom edges swell into a gentle dome with a small stepped notch at each shoulder.',C,3,final=CF)
add('the','hoa-tiet-tieu-de','Hoa tiết cạnh tiêu đề','One slim horizontal gold ornament for the left side of a heading: a curling cloud with a tiny jade bead at the left end, tapering into a long thin line towards the right. The game mirrors it for the right side.','Composition: wide canvas, 3:1 (target 1536 x 512; if only a taller canvas is offered, use it and leave the rest transparent). The ornament is centred vertically, about 90% of the width and 45% of the height.',[1536,512],2,final=[768,256])
add('the','anh-sang-the','Chớp sáng quanh thẻ','A burst of light used behind and above a card: many small four-pointed star sparkles and a few soft round light motes, all in pure white to very pale warm white, because the game tints them with the colour of each card, denser along the bottom and thinning upwards. Nothing else.','Composition: 1:1 square. Sparkles spread over the middle 80% of the canvas; the centre stays fairly light so a card in front is not disturbed.',S,2)
add('the','hao-quang-thuc-tinh','Hào quang sau thẻ thức tỉnh','A radiant halo shown slowly turning behind an awakened skill card: long and short rays of light in all seven rainbow colours, flowing smoothly into each other around the circle, with white-gold cores, tiny sparkles and a loose ring of curling light-clouds. Nothing else.','Composition: 1:1 square, perfectly centred and evenly round so that it can rotate, fading out completely before 90% of the width.',S,2)
# --- kỹ năng (id trùng khoá trong config.js)
sk=[('phan','Phân Quang Kiếm Vũ',1,'One solid jade-and-silver flying sword in front, flying up to the right, splitting into four translucent copies of itself that spread out behind it like a fan. Turquoise light #7fe8dc.'),
('lien','Bích Liên Kiếm Trận',2,'Eight short jade swords standing upright in a ring, points up and leaning outwards so that together they form an open lotus flower; a glowing green ring #4fd39a at its base.'),
('loi','Dẫn Lôi Phù',2,'A yellow paper talisman with one abstract zigzag emblem, struck from above by a thick violet-white lightning bolt #b9a2ff; two smaller sparks jump away left and right.'),
('suong','Hàn Sương Kiếm Khí',2,'A translucent ice sword pointing up, in front of one large six-armed snow crystal; small ice shards float around. Icy blue #9fdcff.'),
('luan','Hồi Phong Kiếm Luân',2,'Five silver swords joined at the pommels as a spinning wheel, points outwards, with three curved white wind streaks showing the rotation. Pale blue #d9f6ff.'),
('chung','Kim Chung Hộ Môn',2,'A large translucent golden bell #ffd66b covering and protecting a small stone mountain gate inside it; one ring-shaped sound wave spreads from its rim.'),
('atk','Ngưng Khí',2,'A glowing orb of condensed energy held between two curls of golden mist that spiral into it; pale gold #ffe9a8 with a white core.'),
('rate','Kiếm Tâm',2,'A clear crystal heart shape made of two facing sword blades, light blue #bfe9ff, with three quick speed streaks behind it.'),
('heal','Tu Bổ Sơn Môn',2,'A small stone mountain gate with a crack that is being closed by glowing green light #9ff0b8, with two young leaves growing from the mended stone.'),
('tang-phong','Tàng Phong',3,'A dark teal scabbard with the sword drawn out only a hand-width; an intense thin line of white light escapes from the gap.'),
('song-ngu','Song Ngư Kiếm',3,'Two swords curved around each other like a pair of circling fish, one white and one dark blue, water ripples between them.'),
('kiem-thac','Kiếm Thác',3,'A waterfall pouring from a small cloud, in which the falling water turns into many downward-pointing silver swords; splash of light at the bottom.'),
('loi-tri','Lôi Trì',3,'A round pool of glowing violet water seen from a three-quarter angle, with short lightning arcs leaping across its surface.'),
('bang-kinh','Băng Kính',3,'A tall faceted mirror of ice growing from a cluster of ice crystals, with one long crack and a bright reflection.'),
('phong-quyen','Phong Quyển Tàn Vân',3,'A silver-white whirlwind column, narrow at the bottom, wrapping torn strips of cloud around itself.'),
('kim-o','Kim Ô Vũ Hoả',3,'Three golden feathers falling, their tips burning with gold-white flame; a small golden sun disc behind them. Flame is gold and white only.'),
('mac-anh','Mặc Ảnh',3,'One powerful sweeping brush stroke of black ink that turns into a sword blade at its end; a few ink droplets, a thin silver edge light so it reads on dark cards.'),
('ngu-am','Ngũ Âm Ba',3,'A small seven-string zither (guqin) in dark wood with gold fittings, five concentric sound rings in soft jade, blue, violet, silver and gold rising from its strings.'),
('linh-dang','Linh Đằng',3,'A jade-green vine twisting upwards in a spiral with round leaves and one white-pink flower opening at its tip, small motes of light.'),
('tinh-van','Tinh Vẫn',3,'Seven glowing stars joined by thin lines into a ladle shape; the last star is falling as a bright comet towards the lower left. Silver-blue and gold.'),
('kiem-tam','Kiếm Tâm Thông Minh',3,'A single stylized eye with a jade-green iris whose vertical pupil is a tiny upright sword; rays of thin light around it.')]
for i,v,b,s in sk: add('ky-nang',i,v,s,ICON,S,b)
TT={
'phan':(1,'The flying sword and its fan of copies: the copies are no longer translucent but solid, six of them in two layers, blades in deep emerald jade #0b7f68 with a bright #36d9b4 centre and white-gold edges and gold hilts, a bright turquoise-white core of light where the fan meets.'),
'lien':(2,'The lotus of upright swords: it now has two rings, twelve outer and six inner blades, in deep emerald #0c8a55 with golden petal edges, one tall white-gold sword standing in the centre, the ring at the base doubled.'),
'loi':(2,'The talisman struck by lightning: the paper is now deep indigo-violet with a glowing white-gold zigzag emblem, struck by three thick bolts in deep violet #6a35e0 with white cores that meet in a crown shape above it.'),
'suong':(2,'The ice sword before a snow crystal: the sword is deep sapphire ice #1c6fe0, the snow crystal behind it is doubled and offset, a crown of long ice spikes bursts outwards behind both, white frost light in the centre.'),
'luan':(2,'The spinning wheel of swords: two nested wheels turning in opposite directions, eight outer and five inner blades in deep azure #1f86c9 with white edges, a white-gold hub, strong curved wind bands.'),
'chung':(2,'The golden bell over the mountain gate: the bell is now nearly solid, deep antique gold #d99a10 with raised cloud and mountain reliefs, a pillar of white-gold light inside, three strong sound rings.'),
'tang-phong':(3,'The scabbard with the barely drawn sword: scabbard in black jade with white-gold fittings, cracks of light run along its whole length, the escaping line of light is broad and blinding.'),
'song-ngu':(3,'The two circling fish-swords: brighter white and deeper midnight blue, each with a translucent fish spirit of the same colour swimming around it, a full ring of water.'),
'kiem-thac':(3,'The waterfall of swords: twice as wide, blades in deep steel blue with white-gold edges, the cloud above torn open by light, a high crown of spray.'),
'loi-tri':(3,'The violet lightning pool: deep violet almost black water, three tall lightning pillars joined by arcs, bright white rim.'),
'bang-kinh':(3,'The ice mirror: deep blue ice with three mirror faces side by side, inner light, long ice spikes at the base.'),
'phong-quyen':(3,'The whirlwind: a tall twin-spiral column in deep teal and white, short glowing wind blades circling in it.'),
'kim-o':(3,'The golden feathers and sun: five feathers in deep gold, a large radiant sun disc with a stylized three-legged bird silhouette inside it, gold-white flame only.'),
'mac-anh':(3,'The ink stroke that becomes a blade: two crossing strokes in deep blue-black ink with flowing gold flecks, larger splashes, white-gold edge light.'),
'ngu-am':(3,'The zither with sound rings: black jade body, strings of white light, five solid glowing rings in deep jade, blue, violet, silver and gold.'),
'linh-dang':(3,'The jade vine: thicker, braided from three vines in deep emerald, five open flowers with glowing white-gold hearts.'),
'tinh-van':(3,'The seven stars: each star large with a deep blue flare, three of them falling as comets with long white-gold tails.'),
'kiem-tam':(3,'The sword-pupil eye: deep emerald iris with a second ring of tiny swords around the pupil, white-gold rays, a vertical beam of light.')}
VI={i:v for i,v,_,_ in sk}
for i,(b,d) in TT.items():
    add('ky-nang',i+'-thuc-tinh',VI[i]+', thức tỉnh','Awakened form of an existing skill picture, ra/ky-nang/'+i+'.png, which is loaded as a reference. '+d+' Keep the same main subject, the same viewing angle and the same basic silhouette, so that a player recognises the skill at once. Clearly stronger at first glance: deeper and more saturated colour within the same colour family, brighter core, white-gold edge light, more and larger parts. Do not turn it into a different skill and do not shift it to red or orange.',ICON,S,b,refs=('man-choi','goc:'+i))
ul=[('van','Vân Hải Trụy Kiếm',2,'A colossal jade-green sword with silver edges plunging straight down through a ring-shaped opening in swirling clouds, shock ring of turquoise light below its tip.'),
('lan','Nguyệt Luân Thiên Hoa',2,'A thin luminous full moon disc in lavender and white, circled by a spiral of petal-shaped violet blades flying outwards like a blooming flower.'),
('nhat-tuyen','Nhất Tuyến Thiên',3,'A sea of clouds cut cleanly into two halves by one vertical, hair-thin line of brilliant white light.'),
('kiem-ha','Kiếm Hà',3,'A river made of hundreds of small silver swords flowing in an S-curve across the picture like the Milky Way, jade and blue shimmer.'),
('phap-tuong','Pháp Tướng Hộ Sơn',3,'A giant translucent golden guardian spirit in flowing robes, seen from the waist up with no facial features, only a calm glowing silhouette, raising one huge sword behind a tiny mountain gate.'),
('tuyet-da','Tuyết Dạ Vô Thanh',3,'A frozen moment: a dark blue night orb with still snowflakes inside, a thin network of white cracks starting to break it.')]
for i,v,b,s in ul: add('chieu-cuoi',i,v,s,ICON,S,b)
sw=[('thanh-loan','Thanh Loan','Emerald jade blade face with a raised silver vine pattern and silver edges; round guard of silver curling clouds around a green cabochon; dark teal wrapped grip.',('van-kiem',),2),
('tu-vi-hoa','Tử Vi Hoa','Violet crystal blade face with a fine pale vine pattern and silver edges; guard shaped as an open lavender flower with a gold centre, pale gold curls; purple wrapped grip.',('nguyet-lan',),2),
('lieu-phong','Liễu Phong','Slender, slightly curved blade shaped like a willow leaf, fresh pale green with a silver central vein; guard of two small leaves; light wood grip with a green ribbon.',(),3),
('han-dam','Hàn Đàm','Blade of clear blue ice with tiny frozen air bubbles inside; guard of ice crystals; frost creeping over a dark blue grip.',(),3),
('vong-nguyet','Vọng Nguyệt','Silver-white blade with a crescent-moon shaped notch near the guard; the guard is a thin crescent; midnight-blue grip with a small pearl.',(),3),
('luu-sa','Lưu Sa','Blade formed of flowing golden sand held in the shape of a sword, grains drifting off its edge; antique bronze guard with a turquoise.',(),3),
('mac-ngan','Mặc Ngân','Matte black blade whose edges dissolve like brush ink in water, thin silver highlight along the spine; simple round black guard, white silk grip.',(),3),
('cam-tam','Cầm Tâm','Dark rosewood and gold sword with seven fine glowing strings stretched along the blade like a zither; jade tuning pegs in the guard.',(),3),
('kim-o','Kim Ô','Blade built from overlapping golden feathers, white-gold glow at the edges; guard as two small spread wings around a sun disc.',(),3),
('cuu-tiet','Cửu Tiết','Blade split into nine floating silver-jade segments, held in line by a thread of bright turquoise light, small gaps between segments.',(),3),
('loi-van','Lôi Văn','Blade of cracked black stone with violet-white lightning glowing inside the cracks, a few small fragments floating beside it; dark iron guard.',(),3),
('tinh-ha','Tinh Hà','Transparent crystal blade containing a drifting galaxy of blue and violet, seven small gold star studs along the spine joined by thin gold lines; navy and gold guard.',(),3)]
for i,v,s,r,b in sw: add('phi-kiem',i,v,s,SW,S,b,('man-choi',)+r)
pb=[('ho-lo','Thôn Vân Hồ Lô','A jade gourd bottle with a gold collar and red-free teal tassel, tilted, a spiral of white cloud being sucked into its mouth.'),
('an','Trấn Nhạc Ấn','A heavy square stone seal whose top is carved as a small mountain peak with pine trees; gold trim; faint golden square glow under it.'),
('thap','Lưu Ly Tháp','A small seven-storey glazed-glass pagoda, each floor lit in a slightly different cool colour, golden roof tips, a cone of light below.'),
('kinh','Chiếu Ảnh Kính','A round antique bronze mirror with a cloud-carved frame; its surface ripples like water and shines pale blue.'),
('phien','Định Phong Phiến','An open fan of large white and pale-green feathers with a jade handle, two curling wind streaks.'),
('dang','Dẫn Hồn Đăng','A hexagonal paper palace lantern glowing warm pale gold, fireflies of jade light drifting towards it.'),
('hoa-quyen','Thuỷ Mặc Hoạ Quyển','A half-unrolled silk scroll showing misty ink mountains; the painted river flows out of the scroll as real ink-coloured water.'),
('chung','Thần Chung','An ancient green-bronze bell with raised round studs and gold patina, one visible ring of sound around it.'),
('lo','Đan Hà Lô','A three-legged round bronze alchemy furnace with a domed lid, soft five-coloured smoke curling from it, gold glow through its openings.'),
('hoan','Song Ngư Hoàn','Two interlocked jade rings, each carved as a fish biting its tail, one white, one dark green.'),
('phat','Bạch Vân Phất','A horsetail whisk with a carved white-jade handle; its long white hair sweeps in a curve and turns into cloud at the end.'),
('tinh-ban','Tinh Bàn','A round golden star compass with three nested rotating rings, small gems for stars, deep navy centre.')]
for i,v,s in pb: add('phap-bao',i,v,s.replace('red-free teal','teal'),ICON,S,3)
tr=[('that-tinh','Thất Tinh Kiếm Trận','Seven small silver swords planted on a silver-blue disc in the shape of a ladle, joined by lines of light.'),
('tu-tuong','Tứ Tượng Trận','A disc in four quarters with four small translucent spirit animals of light at the edge: a dragon in green, a tiger in white, a bird in gold, a tortoise in dark blue.'),
('ngu-hanh','Ngũ Hành Luân','A wheel of five equal sectors with five simple relief symbols: metal ingot, leaf, water drop, golden flame, mountain; colours white, green, blue, gold, ochre.'),
('me-tung','Mê Tung Trận','A disc of eight wedge segments built from solid and broken bars, wrapped by low swirling mist, soft violet-grey.'),
('tu-linh','Tụ Linh Trận','Spiral grooves of jade light running into a glowing crystal at the centre, motes of energy drawn inwards.'),
('huyen-bang','Huyền Băng Trận','A big six-armed snow crystal disc with short ice pillars around the rim.'),
('van-moc','Vạn Mộc Trận','A ring woven from living roots and young green shoots, with a glowing sprout in the centre.'),
('ho-son','Hộ Sơn Đại Trận','A disc carrying a translucent golden dome made of hexagonal panels, a tiny mountain gate protected inside.')]
for i,v,s in tr: add('tran-phap',i,v,s,TR,S,3)
ph=[('dinh-than','Định Thân Phù','Emblem: a closed ring with a square lock shape inside. Effect colour: pale gold.'),
('kim-giap','Kim Giáp Phù','Emblem: a shield built from overlapping scales. Effect colour: gold.'),
('than-toc','Thần Tốc Phù','Emblem: three forward-swept wing strokes. Effect colour: pale blue.'),
('the-than','Thế Thân Phù','Emblem: a very simple paper-doll figure with outstretched arms. Effect colour: white.'),
('trieu-vu','Triệu Vũ Phù','Emblem: a cloud curl with three falling drops. Effect colour: blue.'),
('thien-dang','Thiên Đăng Phù','Emblem: a sky lantern with small sparks above it. Effect colour: warm pale gold.'),
('pha-giap','Phá Giáp Phù','Emblem: an arrowhead splitting a plate. Effect colour: silver.'),
('thanh-tam','Thanh Tâm Phù','Emblem: a simple lotus flower seen from the side. Effect colour: jade green.'),
('hoi-quang','Hồi Quang Phù','Emblem: an arrow curved back into a circle around a sun dot. Effect colour: violet.'),
('chieu-tai','Chiêu Tài Phù','Emblem: a faceted crystal between two cloud curls. Effect colour: turquoise.')]
for i,v,s in ph: add('phu-chu',i,v,s,PH,S,3)
bo=[('doc-kiem','Độc Kiếm Kinh','Cover: dark teal silk. Emblem: one large upright sword.'),
('van-anh','Vạn Ảnh Kinh','Cover: silver-blue silk. Emblem: many overlapping thin swords in a fan.'),
('tang-tuc','Tàng Tức Quyết','Cover: charcoal cloth. Emblem: a sleeping spiral of breath, faint inner glow from between the pages.'),
('loi-tam','Lôi Tâm Quyết','Cover: deep violet leather. Emblem: a heart shape crossed by a lightning bolt, small sparks.'),
('han-nguyet','Hàn Nguyệt Lục','Cover: ice-blue silk with frosted corners. Emblem: a crescent moon over a snow crystal.'),
('tran-dao','Trận Đạo Sơ Giải','Cover: navy cloth. Emblem: nested circle, square and octagon in gold.'),
('ngu-thu','Ngự Thú Thiên','Cover: moss-green leather. Emblem: a rounded paw print inside a cloud curl.'),
('dan-tam','Đan Tâm Lục','Cover: cream and gold silk. Emblem: a glowing golden heart behind a small mountain gate.')]
for i,v,s in bo: add('bi-tich',i,v,s,BO,S,3)
pe=[('bach-trach','Bạch Trạch','A snow-white goat-lion cub from ancient myth with a small curled beard, two short pearl horns, fluffy cloud-like mane, wise half-closed eyes.'),
('cuu-vi','Cửu Vĩ','A white and pale-lavender fox kit with nine fluffy tails fanned out behind it, tips fading to violet, playful smile.'),
('hoan','Hoan','A teal-grey wildcat kitten with one single large round eye in the middle of its face and three tails, curious expression; cute, not frightening.'),
('de-giang','Đế Giang','A round golden-yellow plush ball of a creature with no face at all, six tiny feet and four small feathered wings, caught in a happy dance pose.'),
('duong-khang','Đương Khang','A chubby cream-coloured piglet with two tiny tusks and an ear of golden grain in its mouth.'),
('hoa-dau','Hoạ Đẩu','A glossy black puppy with bright gold eyes, small gold-white flames at its paws and tail tip, a puff of smoke from its mouth.'),
('trung-minh','Trùng Minh Điểu','A round fledgling bird in white, teal and gold plumage, each eye having two pupils side by side, proud puffed-up chest.'),
('ty-huu','Tỳ Hưu','A sturdy jade-green tiger cub with a dragon-like head and one short horn, small wings, hugging a big round golden coin with no writing on it.'),
('huyen-quy','Tiểu Huyền Quy','A baby tortoise in deep blue-green carrying a miniature rock garden with one tiny pine tree on its shell.'),
('chi-hac','Chỉ Hạc','A living origami crane folded from white paper with faint gold edges, tilting its head.'),
('van-tho','Vân Thỏ','A rabbit made of soft white cloud, ears and tail dissolving into wisps, jade-green eyes.'),
('kiem-linh','Kiếm Linh','A thumb-sized childlike spirit made of turquoise light in a simple robe, sitting on the pommel of an upright sword, swinging its legs.')]
for i,v,s in pe: add('linh-sung',i,v,s,PET,S,3,('van-kiem',))
# --- quái 30 màn đầu; mã trùng với game/du-lieu/quai.json
RED=' The eyes are narrow, slanted, pupil-less slits glowing amber-orange, set on the upper surface of the skull under a heavy brow ridge. One dark crimson accent on spike tips and inside the open mouth; no other glowing or bright colour on the body unless named above.'
MON='Composition: 1:1 square, one full-body creature advancing towards the viewer at a three-quarter angle, seen from clearly above (about 40 degrees) as in the game, filling about 88% of the canvas, all limbs, wings and tail inside the canvas. It must look FIERCE and dangerous, never cute: shoulders are the highest and widest part, waist narrow, a small wedge-shaped head (about one third of the body length) thrust forward and carried lower than the shoulders, jaws open with four to six large fangs, long claws, legs braced wide as if about to pounce. The back is the main surface, because the player looks down on it: put the big spikes, plates, horns and markings along the spine and shoulders. Build it from hard, chiselled, faceted planes, wedges and blades, few and large, because the same design is rebuilt as a small low-detail 3D model. Recognisable by silhouette alone when 60 pixels high. Scary but suitable for teenagers: no blood, no wounds, no gore, no exposed organs.'
MSTYLE='''Style for the enemies of this game, "Thu Son Mon" (different from the heroes on purpose):
- Stylized 3D-rendered mobile game art with a hand-painted finish: sharp chiselled planes, matte hide, horn, stone and bone, crisp edge highlights, deep shadows underneath. Same render quality and same outline as the heroes, so both belong to one game, but none of their soft roundness.
- Thin, even dark ink outline (#1c1530) around the main silhouette.
- One warm key light from the upper left, one cool pale-blue rim light from the right.
- World: Chinese xianxia (immortal cultivation) fantasy; ancient, savage beasts and demons.
- Colours: dark, low-saturation bodies, almost black on the underside and lighter on the top planes, so they stand out on pale ground. No pink, no pastel, no milky white.'''
MAVOID='Avoid: round ball-shaped head or body, big round eyes, visible pupils, baby-animal proportions, short stubby legs, smiling, plush, toy or vinyl look. '
SHEET='Composition: 3:2 landscape. Three views of the same creature side by side at exactly the same scale, feet or lowest points on one common line: front, left side, straight from above. Neutral version of its attack stance, jaws open (flying creatures: wings spread, level), straight orthographic view without perspective, nothing overlapping, wide gaps. No arrows, no labels, no extra poses.'
mo=[
('lang','Yêu Lang',0,'a gaunt demon wolf: high bony shoulder hump, tucked waist, long wedge muzzle with split jaws, a mane of large blade-like spikes running from the neck to the hips and fanning out over both shoulders, bone-pale rib stripes, three long claws per paw. Charcoal blue-black #1b1a2b with slate top planes #565b7d, dark crimson mane tips #8f2f45.'),
('buc','Ảnh Bức',0,'a shadow bat shaped like a sharp V when seen from above: wingspan three times its body, torn saw-toothed wing edges, a hooked claw at each wing joint, narrow wedge head, two ears like upright knife blades, long upper fangs. Black-violet #241a30 with ash-grey wing bones and dark crimson membrane edges. Very simple shape, because dozens appear together.'),
('thach','Thạch Quái',0,'a walking heap of split black rock: lopsided, one huge club-like right arm dragging on the ground and one smaller left arm, a small flat head sunk between jagged shoulder slabs, sharp stone plates standing up on its back, glowing amber-orange cracks across chest and fists. Dark basalt #33384c with pale chipped edges.'),
('vuong','Hắc Lân Yêu Vương (trùm chương 1)',1,'a huge low black-scaled beast king, part crocodile, part lion: long armoured body, massive forward-curving horns, broad jaws with uneven fangs, three rows of dorsal spikes rising towards the shoulders, overlapping blade-like scales that stand slightly open and show a deep red glow between them, a heavy tail ending in three hooked blades. Black #15131f with violet-steel scale edges #5a5478 and antique bone horns.'),
('tieu','Sơn Tiêu',0,'a wiry one-legged mountain demon crouched on a single powerful clawed leg like a drawn spring; long arms with sickle claws reaching forward, hunched spiked back overgrown with thorny black branches, narrow bark-like skull mask, jaw split too wide. Dark moss #3f5238 with black bark-brown limbs.'),
('tre','Hào Trệ',0,'a massive war boar: enormous humped shoulders, low wedge head, four long uneven tusks, a back covered in a raised fan of thick spear-like quills with white tips, aimed forward and ready to shoot, narrow hindquarters, iron-dark hooves. Near-black brown #3a2a20 with bone-white quill tips.'),
('tuong','Thạch Tướng (trùm nhỏ)',1,'a towering stone war general: armour of cracked black stone slabs, a horned stone helmet with one horn broken off, a dark slit visor, one oversized fist and one arm dragging a broken stone pillar as a club, jagged slabs rising from its back like war banners, amber-orange light burning in a crack across the chest. Slate black #2e3446 with pale chipped edges.'),
('ngu','Văn Dao Ngư',0,'a savage winged fish like a flying piranha: long knife-shaped body, underslung jaw with needle fangs, two ragged fin-wings with spiny ribs, a saw-blade dorsal fin, forked tail like two blades. Deep blue-black #1f3a52 with cold steel-blue stripes. Very simple shape, because dozens appear together.'),
('ong','Khâm Nguyên',0,'a killer hornet the size of a hawk: narrow waist, long curved abdomen ending in an oversized barbed lance-like stinger pointing forward under the body, sharp mandibles, four blade-thin wings, spiked legs. Black with acid-yellow #b8a92e warning bands. Very simple shape.'),
('dieu','Cổ Điêu',0,'a giant horned vulture-eagle in a dive: broad ragged wings with finger-like blade feathers, hunched neck, hooked open beak, one long scimitar-like horn on the brow, huge spread talons. Black-brown #2f241c with bone-grey feather tips and a dark iron horn.'),
('quy','Quỳ Ngưu',0,'a colossal one-legged thunder bull: mountainous shoulders, a thick armoured neck, flat brutal hornless skull with a bony ram plate, one gigantic pillar leg with a split hoof, ridges along the spine crackling with pale blue-white lightning, drum-tight dark hide with a scarred ring on each flank. Storm black-blue #1f2f48.'),
('liem','Phi Liêm (trùm nhỏ)',1,'the savage lord of the wind: a long lean stag body with leopard markings and razor hooves, a vulture-like bird skull head with a hooked beak, vast antlers like broken blades, a whipping serpent tail, a mane of torn wind streaks cutting backwards. Dark jade-grey #3c5a52 with white wind edges.'),
('xa9','Quỷ Xa Yêu Vương (trùm chương 2)',1,'a gigantic nine-headed night bird of prey: nine long necks spread like an open fan, each with a hooked beak screaming in a different direction, the middle head largest with a crown of bone spikes, one neck ending in a stump of dark mist, enormous tattered wings with blade feathers, crushing talons. Black-violet #231c38 with silver feather edges. All heads clearly separated.'),
('mi','Si Mị',0,'a stalking forest wraith: an emaciated four-legged body of black roots and thorn branches, a cracked pale antlered skull-like mask with hollow burning slits, front limbs too long and ending in root claws, hindquarters dissolving into dark mist. Black-green #24382f.'),
('cau','Câu Xà',0,'a thick armoured serpent bursting out of the ground, cobra-like flared hood of overlapping plates, wide open jaws with two huge curved fangs, tail split into two black iron hooks raised over its head like a scorpion. Dark withered olive #4a4f24 with black iron hooks.'),
('khoi','Chỉ Khôi',0,'a sinister paper puppet warrior: tall, thin and stiff, folded from sharp-edged yellowed funeral paper with scorched black edges, hands folded into long blades, splintered bamboo bones showing at the joints, head bent to one side, a face with no mouth, only two burning slits, a dark talisman strip with one abstract zigzag emblem nailed to its brow. Aged paper #b8a985 and charred black.'),
('tranh','Trành Quỷ',0,'a vengeful chained ghost lunging forward with long clawed hands out of torn sleeves, a hood with only burning slits and a jagged open maw of darkness inside, a heavy iron tiger-jaw collar locked around its neck with broken chain, lower body whipping away into black mist. Cold grey-blue #5d7285 fading to black, translucent at the edges.'),
('ba','Ba Xà (trùm nhỏ)',1,'a monstrous elephant-swallowing serpent rearing up from thick coils: flat axe-shaped head with horned brows, jaws unhinged wide around curved fangs, spiked back plates like broken bamboo stakes, scarred moss-black scales. Black-green #2c3f26 with pale throat plates.'),
('ky','Cùng Kỳ (trùm chương 3)',1,'a murderous winged tiger beast: huge clawed forelegs, low snarling head with sabre fangs and two forward-stabbing bull horns, a mane of porcupine spines, ragged blade-feathered wings half raised, black stripes like cuts. Around its neck a heavy man-made bronze control collar with a round lock and broken chain links, clearly crafted, unlike the wild beast. Dark ochre-black #4a3820, green-bronze collar.')]
for i,v,boss,d in mo:
    add('quai',i,v,('Enemy boss: ' if boss else 'Enemy creature: ')+d+RED+(' It must look heavy, grand and clearly more important than ordinary monsters, with richer ornament and detail.' if boss else ''),MON,S,1 if i=='lang' else 3,refs=('man-choi','soi-hung'))
for i,v,boss,d in mo:
    add('quai-mau',i,v+', ba mặt','Model sheet of the enemy shown in ra/quai/'+i+'.png, which is loaded as a reference: '+d+RED+' Exactly the same design, proportions and colours as the reference.',SHEET+' Background: one flat light grey #d9dde6.',[1536,1024],3,refs=('man-choi','quai:'+i),cut=False,final=0)
vk='The young male sword cultivator Van Kiem, exactly as in the reference sheet: chibi figure with a large head, calm confident face, slanted jade-green phoenix eyes, thin straight dark brows, very dark hair parted in the middle with long framing strands and a high ponytail, jade cloud-scroll crown with a silver hairpin and teal tassel; layered charcoal robe fading to teal at the hem with silver cloud embroidery, wide sleeves lined in teal, cream inner robe, jade belt buckle, black boots.'
nl='The young female cultivator Nguyet Lan, exactly as in the reference sheet: chibi figure with a large head, gentle face with soft blush, jade-green phoenix eyes with long lashes, very dark hair with a round bun and long loose strands, silver-gold crescent hair ornament, lavender flower with green leaves and hanging beads at the side; layered lavender robe with white flower embroidery and pale gold trim, cream inner robe, periwinkle sash and floating gauze ribbons, lavender shoes.'
KE=' Keep the face, hair, costume and colours of the reference; improve only the finish: finer hair strands, softer cloth folds, cleaner embroidery. Chin and mouth are well formed in profile, the chin does not recede.'
P=[1024,1536]
add('chan-dung','van-ban-than','Vân Kiếm, nửa người',vk+KE+' Pose: chest-up, turned three-quarters to the left, two fingers raised in a sword gesture, looking at the viewer.','Composition: portrait 2:3. Figure from the chest up, top of the hair fully visible, lower edge cut cleanly at the chest and touching the bottom edge of the canvas.',P,1,('van-kiem',),final=[800,1200])
add('chan-dung','lan-ban-than','Nguyệt Lan, nửa người',nl+KE+' Pose: chest-up, turned three-quarters to the right, one hand holding a small glowing petal, soft smile.','Composition: portrait 2:3. Figure from the chest up, top of the hair fully visible, lower edge cut cleanly at the chest and touching the bottom edge of the canvas.',P,2,('nguyet-lan',),final=[800,1200])
FL=' standing with both feet on the broad flat face of a large flying sword that lies horizontally beneath, blade flat, not on edge. '
add('chan-dung','van-toan-than','Vân Kiếm, đạp kiếm',vk+KE+' Pose: full body,'+FL+'The sword has an emerald blade face with silver edges and a round silver cloud guard. Robe and ponytail stream back in the wind; six small matching swords fan out behind the shoulders.','Composition: portrait 2:3, whole figure and whole sword visible, filling about 90% of the canvas.',P,2,('van-kiem',),final=[800,1200])
add('chan-dung','lan-toan-than','Nguyệt Lan, đạp kiếm',nl+KE+' Pose: full body,'+FL+'The sword has a violet blade face with silver edges and a lavender flower guard. Gauze ribbons and hair stream back; a thin moon ring and floating petals behind her.','Composition: portrait 2:3, whole figure and whole sword visible, filling about 90% of the canvas.',P,2,('nguyet-lan',),final=[800,1200])
BG='Composition: tall phone portrait, target 1088 x 1936 (9:16). If the tool offers only 2:3, use 2:3 and keep everything important inside the central 80% of the width. '
def bg(i,v,s,c,b): add('nen',i,v,s,BG+c+' No people, no animals. Backgrounds have softer contrast and thinner outlines than items, so that characters and buttons on top stay readable.',[1088,1936],b,cut=False,final=[1080,1920])
bg('trang-chu','Màn chính','A sect mountain gate at early morning: a grand stone gate with a curved teal-tiled roof on a cliff above a sea of clouds, stone steps, blossoming pink trees, distant floating peaks and waterfalls.','The gate stands in the upper half. The lower middle is a calm open stone terrace where the hero will stand. The top 12% and bottom 18% are quiet for buttons.',2)
bg('tu-luyen','Phòng tu luyện','A quiet meditation cave open to the night sky: a round stone platform with carved cloud patterns, glowing jade crystals on the walls, a small spring, moonlight falling from above.','The round platform is centred at about 62% of the height and empty. The bottom 30% is dark and quiet for a panel.',2)
bg('trieu-hoi','Đài triệu hồi','A summoning altar floating among stars and clouds: a round gold and navy stone dais with three rotating rings of light above it, tall pillars with cloud carving at both sides.','The space above the dais is empty, for the revealed card. Deep navy and gold mood.',3)
bg('chuong-1','Chương 1: Cổng Núi','A sect mountain gate on night watch: a stone gate with a curved teal-tiled roof under a large pale moon, warm pale-gold lanterns lit on both sides, old flagstone path through a meadow, big mossy boulders, blossoming pink trees silvered by moonlight, mist creeping up from the dark valley.','Chapter cover picture; the gate stands in the upper third, the path leads to it. The bottom 25% is calm for the title.',3)
SEAL='a tall slender gate made of translucent turquoise and gold light, raised by one small glowing jade seal fragment floating at its top'
bg('chuong-2','Chương 2: Biển Mây','A chain of long cloud bridges and small round stone rest stations crossing an endless sea of clouds at dusk, violet-blue sky with first stars. On the nearest station stands '+SEAL+'. Far away, a silent temple on a floating rock with its lamps still lit.','Chapter cover picture; the light gate stands in the upper half, the bridges lead into the distance. The bottom 25% is calm for the title.',3)
bg('chuong-3','Chương 3: Rừng Trúc','A deep bamboo forest in the blue-green hour before dawn, tall stems, low mist, a narrow stone path, old stone lanterns, a small abandoned campfire with a last warm glow. In a clearing stands '+SEAL+'.','Chapter cover picture; the light gate stands in the upper third, framed by bamboo. The bottom 25% is calm for the title.',3)
bg('chuong-4','Chương 4: Hỏa vực','A volcanic valley of black basalt columns and glowing lava rivers, embers in the air, a dark cracked gate in the distance. Red and orange are allowed here because this is enemy land.','Chapter cover picture; the dark gate is in the upper third. The bottom 25% is calm and dark for the title.',3)
bg('chuong-5','Chương 5: Băng nguyên','A vast ice plain under green-blue northern lights, giant ice spires, a frozen palace half buried in snow.','Chapter cover picture; the palace is in the upper third. The bottom 25% is calm for the title.',3)
bg('chuong-6','Chương 6: Ma giới','A dark violet otherworld: broken floating stairs, black crystal towers, a huge cracked round seal glowing red in the sky. Red is allowed here because this is enemy land.','Chapter cover picture; the broken seal is in the upper third. The bottom 25% is calm and dark for the title.',3)

for a in A:
    if a['batch']==3 and a['k'] not in('quai','quai-mau') and a['id'] not in('chuong-1','chuong-2','chuong-3'): a['batch']=4
REF={'soi-hung':'tham-chieu/soi-hung.jpg (rough 3D test of the new enemy direction: match its fierceness, stance and faceted shapes, not its low detail)','cap4':'ra/the/khung-cap-4.png (approved gold card: use it as the EDIT TARGET, change only materials and colours)','man-choi':'tham-chieu/man-choi.jpg (screenshot of the game: match its finish, outline and colour mood; ignore its buttons, numbers and text)','van-kiem':'tham-chieu/van-kiem.jpg (3D model sheet of the hero Van Kiem and his sword: four sides, face, sword)','nguyet-lan':'tham-chieu/nguyet-lan.jpg (3D model sheet of the heroine Nguyet Lan and her sword: four sides, face, sword)'}
shutil.rmtree(D+'yeu-cau',ignore_errors=True)
J=[]; seen=set()
for a in A:
    f=f"{a['k']}/{a['id']}"; assert f not in seen; seen.add(f)
    p=f"""Asset type: {K[a['k']][1]}, for a portrait 3D mobile tower-defence game.
Primary request: {a['sub']}

{a['comp']}
Target canvas: {a['size'][0]} x {a['size'][1]} pixels, or the nearest size the tool offers.

{(CUT.replace('all four corners are fully transparent','the two upper corners are fully transparent; the figure may touch the bottom edge') if a['id'].endswith('ban-than') else CUT) if a['cut'] else 'The image is opaque: no transparency, no shadow on the background, no frame.' if a['k']=='quai-mau' else 'Background: fully painted edge to edge, opaque, no frame, no border.'}

{MSTYLE if a['k'] in('quai','quai-mau') else STYLE}

{(MAVOID+'Also avoid:'+AVOID[6:]) if a['k'] in('quai','quai-mau') else AVOID}"""
    refs=[f'ra/quai/{r[5:]}.png (approved picture of this enemy: same design)' if r.startswith('quai:') else REF[r] if not r.startswith('goc:') else f'ra/ky-nang/{r[4:]}.png (the normal form of this skill: keep it recognisable)' for r in a['refs']]
    os.makedirs(D+'yeu-cau/'+a['k'],exist_ok=True)
    open(D+f'yeu-cau/{f}.md','w').write(f"# {a['vi']}\n\n- Output file: `ra/{f}.png`\n- Batch: {a['batch']}\n- Reference images to load first:\n"+''.join(f'    - `{r.split(" ",1)[0]}` {r.split(" ",1)[1]}\n' for r in refs)+(("    - `ra/chan-dung/van-ban-than.png` and `ra/ky-nang/phan.png`, once approved: match their finish\n") if a['batch']>1 else '')+f"\n## Prompt\n\n{p}\n")
    J.append(dict(file=f+'.png',ten=a['vi'],dot=a['batch'],size=a['size'],transparent=a['cut'],final=a['final'],request=f'yeu-cau/{f}.md'))
json.dump(J,open(D+'danh-sach.json','w'),ensure_ascii=False,indent=1)
n=lambda b:sum(j['dot']==b for j in J)
# bảng cho người đọc
L=[f"# Danh sách ảnh cho Codex vẽ\n\nTổng cộng {len(J)} ảnh, chia bốn đợt. Mỗi ảnh có một tệp mô tả riêng trong thư mục `yeu-cau/`, đã kèm đủ phong cách, kích thước và nền.\n\n- **Đợt 1, {n(1)} ảnh mẫu:** để bạn duyệt phong cách trước khi vẽ tiếp.\n- **Đợt 2, {n(2)} ảnh:** những thứ game đang cần ngay, gồm khung thẻ theo cấp và dạng thức tỉnh.\n- **Đợt 3, {n(3)} ảnh:** quái và trùm của 30 màn đầu, tạo hình hung dữ, mỗi con thêm một bản ba mặt để dựng mô hình 3D, cùng nền của ba chương đầu.\n- **Đợt 4, {n(4)} ảnh:** gacha, pháp bảo, linh sủng, các kỹ năng còn lại và nền chương 4 đến 6.\n\nKhung thẻ đổi màu theo cấp kỹ năng: 1 xám, 2 xanh lam, 3 tím, 4 vàng, 5 đỏ (tối đa), chọn lần thứ 6 là thức tỉnh.\n\nChữ và tên không nằm trong ảnh. Game tự viết chữ lên, để tiếng Việt không sai dấu và sửa được.\n"]
for k,(vn,_) in K.items():
    r=[j for j in J if j['file'].startswith(k+'/')]; L.append(f"\n## {vn} ({len(r)})\n\n| Ảnh | Đợt | Tệp |\n| --- | --- | --- |\n"+'\n'.join(f"| {j['ten']} | {j['dot']} | `{j['file']}` |" for j in sorted(r,key=lambda j:j['dot'])))
open(D+'danh-sach-anh.md','w').write('\n'.join(L)+'\n')
print(len(J),[n(1),n(2),n(3),n(4)])
