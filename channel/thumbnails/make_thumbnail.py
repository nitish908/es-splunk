import sys, math
import engine as E
from lib import Ink, INK, RED, GREY, WHITE, K
from PIL import Image, ImageDraw
def build(w,h,layout,out,size):
    E.W,E.H=w,h
    img=Image.new("RGB",(w*K,h*K),(251,248,243)); d=ImageDraw.Draw(img); g=Ink(d,3); g.img=img
    E.SPEC={"bg":"plain"}
    if layout=="l":
        g.blob(700,380,640,330,(240,234,224),seed=7)
        # floor line
        g.line([(0,650),(w,650)],4,(176,169,158),5)
        # character (thinking pose)
        spr=E.sprite("sheet2_01",520); img.paste(spr,(int(215*K-spr.width/2),int(675*K-spr.height)),spr)
        g.ell(215,679,115,12,(224,218,208))
        # text
        g.txt(840,140,"HOW DOES CHATGPT",68,INK); g.txt(840,235,"ACTUALLY",88,INK); g.txt(840,380,"THINK?",175,RED)
        g.line([(520,490),(680,482),(860,492),(1000,484)],10,RED,9,1.6)
        E.icon(g,"robot",1170,585,0.85,0.5)
    else:
        g.blob(540,1000,520,760,(240,234,224),seed=9)
        g.line([(0,1640),(w,1640)],5,(176,169,158),5)
        g.txt(540,260,"HOW DOES",96,INK); g.txt(540,390,"CHATGPT",150,INK); g.txt(540,540,"ACTUALLY",110,INK); g.txt(540,740,"THINK?",260,RED)
        g.line([(160,880),(420,870),(700,884),(920,872)],14,RED,9,2)
        spr=E.sprite("sheet2_01",780); img.paste(spr,(int(300*K-spr.width/2),int(1830*K-spr.height)),spr); g.ell(300,1834,150,16,(224,218,208))
        E.icon(g,"robot",830,1560,2.0,0.5)
    img=img.resize(size,Image.LANCZOS); img.save(out,quality=92) if out.endswith(".jpg") else img.save(out)
build(1280,720,"l","/home/user/es-splunk/channel/thumbnails/video1_chatgpt_thumbnail_1280x720.jpg",(1280,720))
build(1080,1920,"p","/home/user/es-splunk/channel/thumbnails/video1_chatgpt_thumbnail_1080x1920.jpg",(1080,1920))
