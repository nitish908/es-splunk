from PIL import Image,ImageDraw,ImageFont
im=Image.open("t.png").convert("RGB"); d=ImageDraw.Draw(im); F="/usr/share/fonts/opentype/inter/Inter-Black.otf"
def line(t,y,fill,W):
    s=60
    while ImageFont.truetype(F,s+2).getlength(t)<W: s+=2
    d.text((540,y),t,font=ImageFont.truetype(F,s),fill=fill,anchor="mm",stroke_width=16,stroke_fill="#120b06")
line("PAID FOR WITH",150,"#fff",860); line("ENEMY WEAPONS",312,"#ffd21f",960)
im.save("thumb.jpg",quality=93); print(im.size)
