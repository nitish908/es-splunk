import numpy as np, wave, subprocess
SR=44100; D=2.8; N=int(D*SR); t=np.arange(N)/SR; out=np.zeros(N)
def add(at,sig,g=1.0):
    i=int(at*SR); j=min(N,i+len(sig)); out[i:j]+=g*sig[:j-i]
def bloop(f0,f1,d=0.14):
    tt=np.arange(int(d*SR))/SR; ph=2*np.pi*(f0*tt+(f1-f0)*tt**2/(2*d)); return np.sin(ph)*np.exp(-tt*18)
def bell(f,d=0.7):
    tt=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*f*2.01*tt))*np.exp(-tt*5)
for k,(a,b) in zip((0.25,0.5,0.75),((260,720),(300,820),(220,640))): add(k,bloop(a,b),0.5)
add(1.4,bloop(500,180,0.1),0.4); add(1.97,bloop(400,160,0.1),0.4)
for k,f in enumerate((523.3,659.3,784.0,1046.5)): add(2.05+0.1*k,bell(f),0.35)
rng=np.random.default_rng(2); n=int(0.6*SR); add(2.0,rng.standard_normal(n)*np.exp(-np.arange(n)/SR*7)*0.06)
out=np.tanh(out*1.3)*0.9
w=wave.open("out/clay_outro.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
seq="/tmp/claude-0/s/751393510594/scratchpad/clay/proj/out/seqO/element-%02d.png"
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","10","-i",seq,"-i","out/clay_outro.wav","-vf","fps=30,scale=1080:1920","-t","2.8","-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-ar","44100","-ac","1","out/outro_clay_9x16.mp4"],check=True)
print("outro ok")
