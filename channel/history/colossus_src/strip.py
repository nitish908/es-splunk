import sys; from overlay import overlay; from PIL import Image
from concurrent.futures import ProcessPoolExecutor as P
d,out,cols,W=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); fr=[int(x) for x in sys.argv[5:]]
def f(i): b=Image.open(f"{d}/f_{i:04d}.png").convert("RGB").resize((W,W*16//9)); o=overlay(i/24).resize(b.size,Image.LANCZOS); b.paste(o,(0,0),o); return b
if __name__=="__main__":
    with P(3) as p: im=list(p.map(f,fr))
    s=Image.new("RGB",(cols*W,-(-len(im)//cols)*im[0].height)); [s.paste(x,((k%cols)*W,k//cols*x.height)) for k,x in enumerate(im)]; s.save(out)
