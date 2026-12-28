from PIL import Image,ImageDraw,ImageFont
im=Image.open("../paper/st/th_00.10.jpg").convert("RGBA"); F="/usr/share/fonts/opentype/inter/Inter-Black.otf"
def line(t,y,size,fill,bg):
    f=ImageFont.truetype(F,size); w=f.getlength(t); p=Image.new("RGBA",(int(w)+100,size+70)); d=ImageDraw.Draw(p); d.rounded_rectangle((5,5,p.width-6,p.height-6),30,fill=bg,outline="#1b120c",width=10); d.text((p.width/2,p.height/2),t,font=f,fill=fill,anchor="mm"); p=p.rotate(2,expand=True,resample=3); im.alpha_composite(p,(540-p.width//2,y)); print(t,p.size,y)
line("ROME SAVED BY",130,104,"#3a1d12","#fff3d6"); line("GEESE?!",300,190,"#ffffff","#d8261c")
im.convert("RGB").save("thumb.jpg",quality=93)
