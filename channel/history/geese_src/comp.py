import subprocess,sys
from concurrent.futures import ProcessPoolExecutor as P
from PIL import Image
from overlay import overlay
def f(i):
    b=Image.open(f"../paper/full/f_{i:04d}.jpg").convert("RGB"); assert b.size==(1080,1920),(i,b.size)
    o=overlay(i/24); b.paste(o,(0,0),o); return b.tobytes()
if __name__=="__main__":
    ff=subprocess.Popen("ffmpeg -nostdin -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 24 -i pipe:0 -i audio.wav -af volume=-0.4dB -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 18 -maxrate 12M -bufsize 24M -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -movflags +faststart final.mp4".replace("-nostdin ","").split(),stdin=subprocess.PIPE)
    with P(2) as p:
        for k in range(0,1025,24):
            for x in p.map(f,range(k,min(1025,k+24))): ff.stdin.write(x)
    ff.stdin.close(); sys.exit(ff.wait())
