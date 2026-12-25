# Builds the clay outro video with a spoken "Like, share, and subscribe!".
# usage: python clay_outro_make.py <frames_dir> <out.mp4> [voice.mp3]
# The button times (OT in the film code) are matched to the words: Like 0.44 s, share 0.65 s, subscribe 1.13 s, done 1.75 s.
import numpy as np, wave, subprocess, sys
frames_dir, out_mp4 = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "out/outro_voice.mp3"
SR=44100; D=2.8; N=int(D*SR); out=np.zeros(N)
def add(at,sig,g=1.0):
    i=int(at*SR); j=min(N,i+len(sig)); out[i:j]+=g*sig[:j-i]
def bloop(f0,f1,d=0.14):
    tt=np.arange(int(d*SR))/SR; ph=2*np.pi*(f0*tt+(f1-f0)*tt**2/(2*d)); return np.sin(ph)*np.exp(-tt*18)
def bell(f,d=0.5):
    tt=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*f*2.01*tt))*np.exp(-tt*7)
# voice, loudness-matched to the narration (about -15 LUFS speech)
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",voice,"-af","loudnorm=I=-15:TP=-1.5:LRA=7,aformat=sample_rates=44100:channel_layouts=mono","-f","f32le","-"],stdout=open("out/_v.f32","wb"),check=True)
v=np.fromfile("out/_v.f32",dtype=np.float32).astype(float)
add(0.35,v,1.0)
# soft pops under the words, a chime at the end (kept quiet so the voice stays clear)
for k,(a,b) in zip((0.38,0.58,1.06),((260,720),(300,820),(220,640))): add(k,bloop(a,b),0.14)
add(1.73,bloop(400,160,0.1),0.15)
for k,f in enumerate((523.3,659.3,784.0,1046.5)): add(1.82+0.1*k,bell(f),0.16)
out=np.tanh(out*1.1)*0.95
w=wave.open("out/clay_outro.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","10","-i",frames_dir+"/element-%02d.png","-i","out/clay_outro.wav","-vf","fps=30,scale=1080:1920","-t","2.8","-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-ar","44100","-ac","1",out_mp4],check=True)
print("outro ok")
