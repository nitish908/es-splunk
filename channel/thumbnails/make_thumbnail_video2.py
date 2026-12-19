import engine as E
from lib import Ink, INK, RED, K
from PIL import Image, ImageDraw
w,h=1280,720
E.W,E.H=w,h; E.SPEC={"bg":"plain"}
img=Image.new("RGB",(w*K,h*K),(251,248,243)); d=ImageDraw.Draw(img); g=Ink(d,3); g.img=img
g.blob(720,380,640,330,(240,234,224),seed=11)
g.line([(0,650),(w,650)],4,(176,169,158),5)
spr=E.sprite("sheet2_19",480); img.paste(spr,(int(250*K-spr.width/2),int(675*K-spr.height)),spr); g.ell(250,679,110,12,(224,218,208))
g.txt(850,120,"HOW A WEBPAGE LOADS",64,INK)
g.txt(850,250,"IN 0.3",160,RED); g.txt(850,400,"SECONDS",120,INK)
g.line([(560,470),(720,462),(900,472),(1110,464)],10,RED,9,1.6)
E.icon(g,"laptop",640,590,0.95,0.5); g.line([(740,570),(1000,570)],6,INK,5,1.2)
g.poly([(1000,548),(1040,570),(1000,592)],INK,INK,2,6,0.2)
E.icon(g,"globe",1130,585,0.9,0.5)
img=img.resize((w,h),Image.LANCZOS); img.save("/home/user/es-splunk/channel/thumbnails/video2_webpage_thumbnail_1280x720.jpg",quality=92)
