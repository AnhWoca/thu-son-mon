# Hình nút 176x176 cho độ tuổi, râu, tóc bạc: python3 nut-rau-tuoi.py thư-mục-ra
import subprocess,sys,os
from PIL import Image
ra=sys.argv[1]; os.makedirs(ra,exist_ok=True)
def chup(d,L): return subprocess.Popen(['node','chup2.mjs',d,"(async()=>{const o={},g0={an:null,mauToc:null,da:null,mat:{},rau:'khong',tuoi:'goc',bac:'goc'};await n.dat({ao:'xanh'});run(1);const c=async(k,x,y,w,g)=>{await n.dat({...g0,...x});run(.8);o[k]=shot(g,y,w,0,352,352)};%sreturn o})()"%''.join(L)])
K={'tuoi':['thieu','goc','trung','lao'],'rau':['khong','lun','ria','de','chom','quai','tien'],'bac':['goc','diem','ram','trang']}; V={'tuoi':'2.05,.50,0','rau':'1.93,.62,14','bac':'2.03,.80,24'}
P=[chup(d,[f"await c('nut_{m}-{k}',{{{m}:'{k}'}},{V[m]});" for m in K if d=='nam' or m!='rau' for k in K[m]]) for d in ('nam','nu')]; assert not any(p.wait() for p in P)
for d,g in (('nam','van'),('nu','lan')):
    for m in K:
        if d=='nu' and m=='rau': continue
        for k in K[m]: Image.open(f'anh/{d}-nut_{m}-{k}.jpg').resize((176,176),Image.LANCZOS).save(f'{ra}/{m}-{g}-{k}.webp',quality=86)
