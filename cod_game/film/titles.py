"""Puts the words, the scope and the little punch-in at each cut on the filmed frames."""
import os, sys
from PIL import Image,ImageDraw,ImageFont
from cut import END, FADES, TITLES as TX, WARDROBE, cuts
WORK = os.environ.get('COD_FILM_WORK', '/tmp/cod-film')
W,H=1280,720;F=lambda s:ImageFont.truetype(f'{WORK}/font.ttf',s)
TL=[[1,"Roe"],[3,"Fry"],[5,"Tiddler"],[8,"Codling"],[12,"Schooler"],[16,"Bottom feeder"],[20,"Shoal leader"],[25,"Sea dog"],[30,"Big fish"],[36,"Deep one"],[43,"Old salt"],[50,"Cod of war"],[60,"Living legend"],[75,"Leviathan"],[100,"Codfather"]]
ease=lambda t:max(0,min(1,t))**2*(3-2*max(0,min(1,t)))
# start, end, text, size, y (middle), kind
def text(im,s,size,y,kind,a,pop,x=W/2):
    L=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(L);f=F(max(8,int(size*pop)));col=(255,215,106) if kind in('gold','logo') else (255,255,255);sw=max(3,int(size*pop*.075))
    parts=[(s,0,f)]
    if '^43' in s: p,q=s.split('^43');parts=[(p,0,f),('43',-.34,F(int(size*pop*.6))),(q,0,f)]
    w=sum(d.textlength(t,font=g) for t,_,g in parts);X=x-w/2;asc=size*pop
    for t,u,g in parts:
        yy=y+u*asc
        if kind!='cap': d.text((X+size*.03,yy+size*.06),t,font=g,anchor='lm',fill=(4,18,28,int(190*a)),stroke_width=sw,stroke_fill=(4,18,28,int(190*a)))
        d.text((X,yy),t,font=g,anchor='lm',fill=col+(int(255*a),),stroke_width=sw,stroke_fill=(4,18,28,int(235*a)));X+=d.textlength(t,font=g)
    im.alpha_composite(L)
scope=None
def scoped(im):
    global scope
    if scope is None:
        S=2;m=Image.new('L',(W*S,H*S),255);d=ImageDraw.Draw(m);c=(W,H);r=660;d.ellipse((c[0]-r,c[1]-r,c[0]+r,c[1]+r),fill=0);m=m.resize((W,H));scope=Image.new('RGBA',(W,H),(5,9,13,255));scope.putalpha(m);d=ImageDraw.Draw(scope)
        for a,b in [((W/2-330,360),(W/2-14,360)),((W/2+14,360),(W/2+330,360)),((W/2,30),(W/2,346)),((W/2,374),(W/2,690))]: d.line((*a,*b),fill=(5,9,13,235),width=2)
        for k in range(1,5): d.line((W/2-10,360+k*40,W/2+10,360+k*40),fill=(5,9,13,235),width=2)
        d.ellipse((W/2-3,357,W/2+3,363),fill=(225,50,40,255))
    im.alpha_composite(scope)
def sighted(im):
    d=ImageDraw.Draw(im);c=(235,240,235,255);x,y=W/2,H/2
    for a,b in [((x-90,y),(x-22,y)),((x+22,y),(x+90,y)),((x,y+22),(x,y+70))]: d.line((*a,*b),fill=c,width=3)
    for q in (-1,1):
        for r in (-1,1): d.line((x+q*230,y+r*150,x+q*190,y+r*150),fill=c,width=3);d.line((x+q*230,y+r*150,x+q*230,y+r*115),fill=c,width=3)
    d.rectangle((x-3,y-3,x+3,y+3),fill=c)
def frame(n,name,at,i,skip):
    t=(at+i)/30;src=f'{WORK}/shots/{name}/{skip+i:04d}.jpg';im=Image.open(src).convert('RGB')
    if at>=343 and i<7 and name not in('logo',):
        z=1+.07*(1-ease(i/7));w,h=W/z,H/z;im=im.resize((W,H),Image.BICUBIC,box=((W-w)/2,(H-h)/2,(W+w)/2,(H+h)/2))
    if name=='kit': im=im.crop((60,0,1280,686)).resize((W,H),Image.LANCZOS)
    im=im.convert('RGBA')
    if name=='field': scoped(im)
    if name=='copterin': sighted(im)
    if name=='life' and i<15: im=Image.blend(Image.new('RGBA',im.size,(4,18,28,255)),im,i/15)
    if name=='dress':
        u=i/172;lv=min(100,1+int(99*ease(u*1.06)));who=[q for l,q in TL if l<=lv][-1];word=WARDROBE[min(2,i//57)]
        j=i%57 if i<114 else i-114;text(im,word,100,612,'big',1,1+.25*(1-ease(j/5)));text(im,f'Level {lv}: {who}',54,80,'gold',1,1)
    dark=lambda t:min([1]+[max(0,(q-t)/d) if t<q else (t-q)/u for q,d,u in FADES if q-d<t<q+u])
    for a,b,s,size,y,k,*x in TX:
        if round(a*30)<=round(t*30)<round(b*30):
            u=t-a
            if k=='cap': text(im,s,size,y,k,min(1,u/.25,(b-t)/.15 if b<END else 1),1,*x)
            else: text(im,s,size,y,k,1,1+.3*(1-ease(u/.17)),*x)
    if dark(t)<1: im=Image.blend(Image.new('RGBA',im.size,(0,0,0,255)),im,dark(t))
    if t>END-.4: im=Image.blend(Image.new('RGBA',im.size,(4,18,28,255)),im,max(0,(END-t)/.4))
    return im.convert('RGB')
if __name__=='__main__':
    lo,hi,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];os.makedirs(out,exist_ok=True);step=int(sys.argv[4]) if len(sys.argv)>4 else 1
    for name,at,l,skip in cuts():
        for i in range(l):
            n=at+i
            if lo<=n<hi and n%step==0:
                try: frame(n,name,at,i,skip).save(f'{out}/{n:05d}.jpg',quality=96)
                except FileNotFoundError: sys.exit(f'{name} is not filmed yet: python3 film/make.py render {name}')
