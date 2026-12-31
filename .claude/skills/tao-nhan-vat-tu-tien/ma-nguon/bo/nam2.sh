cd "$(dirname "$(realpath "$0")")"
node chup2.mjs nam "(async()=>{const o={};await n.dat({ao:'goc',an:{kieu:'kiem-y',mau:'bich'},mauToc:null,da:null,mat:{}});for(const [i,k] of ['thuong','dam','loi','lien','suong','luan','chung','cuoi'].entries()){run(1.6);n.ra(k);for(let q=0;q<7;q++)run(1/30);o['d_'+k]=shot(i%2?-25:35,1.1,2.9,0,400,480);n.ra(k)}return o})()" &
node chup2.mjs nam "(async()=>{const o={};await n.dat({ao:'goc',an:null,mauToc:null,da:null,mat:{}});run(1);n.sit(true);run(2);o.n0=shot(0,.8,2.4,.15,400,480);o.n1=shot(90,.8,2.4,.1,400,480);o.n2=shot(180,.8,2.4,.1,400,480);await n.dat({ao:'ao-da'});run(1);o.n3=shot(20,.8,2.4,.15,400,480);await n.dat({ao:'ao-duong'});run(1);o.n4=shot(20,.8,2.4,.15,400,480);await n.dat({toc:'xoa'});run(1);o.n5=shot(20,.8,2.4,.15,400,480);n.rise();run(1.2);o.n6=shot(20,1.3,3.4,0,400,480);run(2);n.sit(false);run(1);o.n7=shot(20,1.1,2.8,0,400,480);
for(const k of ['nua','bui','xoa','duoi']){await n.dat({toc:k,ao:'xanh'});run(1.5);o['t_'+k]=shot(15,1.25,2.4,0,400,480);o['u_'+k]=shot(165,1.25,2.4,0,400,480)}return o})()" & 
node chup2.mjs nam "(async()=>{const o={};for(const k of ['goc','ao-duong','ao-dan','ao-truc']){await n.dat({ao:k,an:{kieu:'kiem-y',mau:'bich'},mauToc:null,da:null,mat:{}});run(1.5);o['z_'+k]=shot(-12,1.45,1.5,0,800,960)}return o})()" & wait
python3 ghep.py nam d_thuong,d_dam,d_loi,d_lien,d_suong,d_luan,d_chung,d_cuoi a1.jpg;python3 ghep.py nam n0,n1,n2,n3,n4,n5,n6,n7 a2.jpg;python3 ghep.py nam t_nua,u_nua,t_bui,u_bui,t_xoa,u_xoa,t_duoi,u_duoi a3.jpg;python3 ghep.py nam z_goc,z_ao-duong,z_ao-dan,z_ao-truc a4.jpg
python3 -c "
from PIL import Image
I=[Image.open(f'a{i}.jpg') for i in (1,2,3,4)];o=Image.new('RGB',(2000,sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save('b.jpg')"
