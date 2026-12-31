# Ảnh duyệt độ tuổi, râu, tóc bạc: chụp rồi xếp thành ba tờ. python3 rau-tuoi-anh.py
import subprocess,glob
from PIL import Image,ImageDraw,ImageFont
f=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans-Bold' in f][0];B=lambda s:ImageFont.truetype(f,s)
DAU="const o={},g0={an:null,mauToc:null,da:null,mat:{},rau:'khong',tuoi:'goc',bac:'goc',khuon:'goc',kieuMat:'goc'};const c=async(k,x,d=12,y=1.99,w=.78,W=526,H=560)=>{await n.dat({...g0,...x});run(.8);o[k]=shot(d,y,w,0,W,H)};"
def chup(d,ao,L): return subprocess.Popen(['node','chup2.mjs',d,"(async()=>{%sawait n.dat({ao:'%s'});run(1);%sreturn o})()"%(DAU,ao,''.join(L))])
T=[('thieu','Thiếu niên'),('goc','Thanh niên'),('trung','Trung niên'),('lao','Lão niên')];R=[('lun','Lún phún'),('ria','Ria mép'),('de','Râu cằm'),('chom','Ba chòm dài'),('quai','Quai nón'),('tien','Râu tiên ông')];C=[('goc','Chưa bạc'),('diem','Điểm bạc'),('ram','Hoa râm'),('trang','Bạc trắng')]
P=[chup('nam','xanh',[f"await c('t_{k}',{{tuoi:'{k}'}});" for k,_ in T]+[f"await c('r_{k}',{{rau:'{k}'}},14,1.90,1.0);" for k,_ in R]),
   chup('nu','goc',[f"await c('t_{k}',{{tuoi:'{k}'}});" for k,_ in T]+[f"await c('c_{k}',{{bac:'{k}'}},24,1.86,1.1);" for k,_ in C]),
   chup('nam','bach',[f"await c('c_{k}',{{bac:'{k}',rau:'de'}},24,1.86,1.1);" for k,_ in C]+["await c('m0',{rau:'tien',bac:'trang',tuoi:'lao'},10,1.2,2.5,526,740);","await c('m1',{rau:'ria',bac:'diem',tuoi:'trung',khuon:'vuong',kieuMat:'lanh'},-15,1.2,2.5,526,740);"])]
assert not any(p.wait() for p in P)
def to(ra,ten,hang,cao=560):
    o=Image.new('RGB',(1080,90+len(hang)*(cao+58)),'#f4f1ea');D=ImageDraw.Draw(o);D.text((540,46),ten,font=B(38),fill='#2b2733',anchor='mm')
    for r,h in enumerate(hang):
        for i,(p,t) in enumerate(h): x,y=8+i*538,86+r*(cao+58);o.paste(Image.open(f'anh/{p}.jpg'),(x,y));D.text((x+263,y+cao+28),t,font=B(28),fill='#2b2733',anchor='mm')
    o.save(ra,quality=90)
to('do-tuoi.jpg','Độ tuổi',[[(f'nam-t_{k}',t),(f'nu-t_{k}',t)] for k,t in T])
to('kieu-rau.jpg','Kiểu râu (chỉ nam)',[[(f'nam-r_{k}',t) for k,t in R[i:i+2]] for i in (0,2,4)])
to('toc-bac.jpg','Tóc bạc',[[(f'nam-c_{k}',t),(f'nu-c_{k}',t)] for k,t in C])
to('phoi-rau-tuoi.jpg','Phối cả ba',[[('nam-m0','Lão niên, râu tiên ông'),('nam-m1','Trung niên, ria mép')]],740)
