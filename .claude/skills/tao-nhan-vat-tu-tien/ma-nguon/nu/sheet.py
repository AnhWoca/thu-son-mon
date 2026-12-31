import sys
from PIL import Image
o,c,w,*f=sys.argv[1:]; c=int(c); w=int(w)
I=[Image.open(x) for x in f]; I=[i.resize((w,i.height*w//i.width),Image.LANCZOS) for i in I]; h=max(i.height for i in I)
S=Image.new("RGB",(c*w,h*((len(I)+c-1)//c)))
for k,i in enumerate(I): S.paste(i,(k%c*w,k//c*h))
S.save(o,quality=90)
