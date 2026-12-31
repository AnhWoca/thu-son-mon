from PIL import Image;import sys
ds,ks,ra=sys.argv[1].split(','),sys.argv[2].split(','),sys.argv[3];I=[[Image.open(f'anh/{d}-{k}.jpg') for k in ks] for d in ds];w,h=I[0][0].size;o=Image.new('RGB',(w*len(ks),h*len(ds)))
for r,L in enumerate(I):
    for c,x in enumerate(L):o.paste(x,(c*w,r*h))
o.thumbnail((2000,2000));o.save(ra)
