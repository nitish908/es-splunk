import subprocess,numpy as np,sys
f=sys.argv[1]; H=60;W=270
a=np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",f,"-vf","crop=1080:240:0:1420,scale=270:60","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout,np.uint8).reshape(-1,H,W)
on=((a<25).sum((1,2))>250)&((a>200).sum((1,2))>250); fps=len(a)/float(subprocess.run(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout.strip().strip(","))
o=[];s=None
for i,x in enumerate(list(~on)+[False]):
    if x and s is None:s=i
    if not x and s is not None:o.append((round(s/fps,2),round(i/fps,2)));s=None
print(f.split("/")[-1][:28],o)
