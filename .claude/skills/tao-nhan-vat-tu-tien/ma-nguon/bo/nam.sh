cd "$(dirname "$(realpath "$0")")"; node chup2.mjs nam "(async()=>{const o={};const A=(await import('/ra/nguoi.js')).AO_MA;for(const k of A){await n.dat({ao:k,an:{kieu:'kiem-y',mau:'bich'},mauToc:null,da:null,mat:{}});run(1.5);o['m_'+k]=shot(0,1.18,2.6,0,540,740)}await n.dat({ao:'goc'});run(1.5);o.sau=shot(180,1.18,2.6,0,540,740);o.nghieng=shot(50,1.18,2.6,0,540,740);o.canh=shot(90,1.18,2.6,0,540,740);return o})()"
python3 ghep.py nam m_goc,m_bach,m_tim,m_xanh,m_ao-ngoc,m_ao-dan a1.jpg;python3 ghep.py nam m_ao-nguyet,m_ao-duong,m_ao-truc,m_ao-da,m_ao-sen,m_ao-tuyet a2.jpg;python3 ghep.py nam m_ao-vu,m_ao-sao,sau,nghieng,canh a3.jpg
python3 -c "
from PIL import Image
I=[Image.open(f'a{i}.jpg') for i in (1,2,3)];o=Image.new('RGB',(2000,sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save('a.jpg')"
