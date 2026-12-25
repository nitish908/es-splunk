import numpy as np,subprocess,wave
R=48000; D=9.2; n=int(R*D); g=np.random.default_rng(5); t=np.arange(n)/R; o=np.zeros(n)
def put(x,at,k): i=int(at*R); m=min(len(x),n-i); o[i:i+m]+=x[:m]*k
def lp(x,f): X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/R); return np.fft.irfft(X/(1+(q/f)**4),len(x))
def T(d): return np.arange(int(R*d))/R
air=lp(g.standard_normal(n),260); o+=air/np.abs(air).max()*.05                                   # room
def tick(k): x=T(.05); return (np.sin(2*np.pi*k*x)+.5*g.standard_normal(len(x)))*np.exp(-x*160)
for i in range(16):
    at=.3+i*.5
    if at<7.3: put(tick(2100+90*(i%2)),at,.05)                                                    # clock stops when the phone goes dark
for a in (1.55,1.91): x=T(.26); put((np.sin(2*np.pi*165*x)+.5*np.sign(np.sin(2*np.pi*165*x))+.3*np.sin(2*np.pi*330*x))*np.minimum(1,np.minimum(x/.012,(.26-x)/.03)),a,.17)
x=T(.5); put((np.sin(2*np.pi*880*x)+.6*np.sin(2*np.pi*1320*x))*np.exp(-x*9),1.62,.06)
for a in (3.5,5.0): put(tick(900),a,.4)
x=T(.09)
for a in (5.12,5.2): put(np.sin(2*np.pi*1500*x)*np.exp(-x*45),a,.16)
x=T(1.45); f=np.cumsum(70+130*(x/1.45)**2)/R; put((np.sin(2*np.pi*f)+.4*np.sin(2*np.pi*f*1.5))*(.25+.75*x/1.45)*np.minimum(1,(1.45-x)/.01),5.85,.16)
for i in range(12): x=T(.05); put(np.sin(2*np.pi*(700+45*i)*x)*np.exp(-x*60),5.95+i*.108,.09)
x=T(.7); put(np.sin(2*np.pi*(48*x+4*(1-np.exp(-x*18))))*np.exp(-x*5.5),5.85,.5); put(np.sin(2*np.pi*(40*x+5*(1-np.exp(-x*20))))*np.exp(-x*5),7.3,.75)
for a in (7.95,8.2,8.75,9.0): x=T(.2); put(np.sin(2*np.pi*52*x)*np.exp(-x*20),a,.35)
for i,a in enumerate((.02,3.2,7.7)):
    raw=subprocess.run(["ffmpeg","-loglevel","error","-i",f"s{i}.mp3","-af","atempo=1.12","-ar","48000","-ac","1","-f","f32le","-"],capture_output=True).stdout; put(np.frombuffer(raw,np.float32).astype(float),a,1.5)
o*=np.minimum(1,(D-t)/.25); w=wave.open("raw.wav","wb"); w.setparams((1,2,R,0,"NONE","")); w.writeframes((np.clip(o/max(1,np.abs(o).max()),-1,1)*32000).astype("<i2").tobytes()); w.close()
subprocess.run("ffmpeg -y -loglevel error -i raw.wav -af loudnorm=I=-14.5:TP=-1.8:LRA=9,aresample=48000 -ac 2 sound.wav",shell=True,check=True)
