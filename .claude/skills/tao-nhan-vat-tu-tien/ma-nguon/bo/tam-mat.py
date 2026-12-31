from PIL import Image,ImageDraw,ImageFont
import glob
f=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans-Bold' in f][0];B=lambda s:ImageFont.truetype(f,s)
M=[('goc','Mắt hạnh (gốc)'),('phuong','Mắt phượng'),('tron','Mắt tròn'),('dao','Mắt đào hoa'),('ho','Mắt hồ ly'),('lanh','Mắt lạnh'),('cup','Mắt cụp hiền')]
o=Image.new('RGB',(1080,90+7*330),'#f4f1ea');D=ImageDraw.Draw(o);D.text((270,46),'Nữ',font=B(38),fill='#2b2733',anchor='mm');D.text((810,46),'Nam',font=B(38),fill='#2b2733',anchor='mm')
for i,(k,t) in enumerate(M):
    y=84+i*330
    for c,d in enumerate(('nu','nam')):o.paste(Image.open(f'anh/{d}-E_{k}.jpg').resize((526,273)),(8+c*538,y))
    D.text((540,y+298),f'{i+1}. {t}',font=B(30),fill='#2b2733',anchor='mm')
o.save('dang-mat.jpg',quality=92)
K={'nu':[('goc','Trái xoan (gốc)'),('tron','Bầu bĩnh'),('vline','Hồ mị'),('ngoc','Cổ điển'),('hien','Hiền dịu'),('sac','Lạnh lùng')],'nam':[('goc','Tuấn tú (gốc)'),('tron','Thiếu niên'),('vuong','Cương nghị'),('ngoc','Thư sinh'),('hien','Ôn hoà'),('sac','Sát khí')]}
for d,n in (('nu','nữ'),('nam','nam')):
    o=Image.new('RGB',(1080,90+3*640),'#f4f1ea');D=ImageDraw.Draw(o);D.text((540,46),f'Khuôn mặt chọn sẵn cho {n}',font=B(40),fill='#2b2733',anchor='mm')
    for i,(k,t) in enumerate(K[d]):
        x,y=8+(i%2)*538,88+(i//2)*640;o.paste(Image.open(f'anh/{d}-K_{k}.jpg').resize((526,571)),(x,y));D.text((x+263,y+602),f'{i+1}. {t}',font=B(30),fill='#2b2733',anchor='mm')
    o.save(f'khuon-mat-{d}.jpg',quality=92)
