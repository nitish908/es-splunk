# frames that differ from BOTH neighbours while the neighbours match each other = one-frame faults, checked per 12x8 block
import subprocess,numpy as np,sys
W,H=216,384; f=sys.argv[1]
a=np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",f,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(np.int16)
def blk(x): return np.abs(x).reshape(16,24,9,24).mean((1,3))
out=[]
for i in range(1,len(a)-1):
    p,n,s=blk(a[i]-a[i-1]),blk(a[i]-a[i+1]),blk(a[i+1]-a[i-1]); bad=(np.minimum(p,n)>14)&(s<4)
    if bad.any(): out.append((i,round(i/24,2),int(bad.sum())))
print(len(a),out)
