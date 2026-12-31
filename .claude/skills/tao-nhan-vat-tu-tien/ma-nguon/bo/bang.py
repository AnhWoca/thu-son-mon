from PIL import Image,ImageDraw,ImageFont
import glob,os,re
f=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans-Bold' in f][0];B=lambda s:ImageFont.truetype(f,s)
T=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../../game/js/chu/vi.js')).read()
N=dict(re.findall(r"'tao\.ao\.(ao-\w+)': '([^']*)'",T))
def tam(L,ten,ra):
    h=470;o=Image.new('RGB',(1080,90+len(L)*(h+58)),'#f4f1ea');D=ImageDraw.Draw(o);D.text((540,46),ten,font=B(38),fill='#2b2733',anchor='mm')
    for r,(k,g) in enumerate(L):
        y=90+r*(h+58)
        for c,x in enumerate((f'nam-p_{k}',f'nam-q_{k}',f'nu-p_{k}',f'nu-q_{k}')):
            a=Image.open(f'anh/{x}.jpg');a=a.crop((90,0,630,900)).resize((262,437));q=Image.new('RGB',(262,h),a.getpixel((2,430)));q.paste(a,(0,16));o.paste(q,(8+c*267,y))
        D.text((540,y+h+24),f'{N[k]} · {g}',font=B(28),fill='#2b2733',anchor='mm')
    o.save(ra,quality=92)
tam([('ao-ngoc','Trúc Cơ, sáng nhẹ'),('ao-dan','Kết Đan'),('ao-nguyet','Nguyên Anh'),('ao-duong','Hóa Thần, rực nhất')],'Bốn bộ theo cảnh giới','ao-canh-gioi.jpg')
tam([('ao-truc','Phàm'),('ao-da','Phàm'),('ao-sen','Linh')],'Bộ từ bảng quay, phần 1','ao-quay-1.jpg')
tam([('ao-tuyet','Linh'),('ao-vu','Địa'),('ao-sao','Thiên, rực nhất')],'Bộ từ bảng quay, phần 2','ao-quay-2.jpg')
