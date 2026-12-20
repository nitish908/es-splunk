# usage: python anti_sfx.py <timeline.ts> <out.wav>   (needs numpy)
import numpy as np, wave, json
SR=44100
import sys
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR)
t=np.arange(N)/SR; out=np.zeros(N)
rng=np.random.default_rng(3)
def add(at,sig,g=1.0):
    i=int(at*SR); j=min(N,i+len(sig)); 
    if i<N: out[i:j]+=g*sig[:j-i]
# drone with slow tremolo, fades
dr=(0.5*np.sin(2*np.pi*55*t)+0.3*np.sin(2*np.pi*82.7*t)+0.25*np.sin(2*np.pi*110.4*t))*(0.7+0.3*np.sin(2*np.pi*0.12*t))
env=np.clip(t/3,0,1)*np.clip((TOT+0.4-t)/3,0,1)
out+=0.07*dr*env
def boom(dur=0.9,f0=100,f1=38):
    tt=np.arange(int(dur*SR))/SR; ph=2*np.pi*(f1*tt+(f0-f1)*(1-np.exp(-tt*6))/6)
    return np.sin(ph)*np.exp(-tt*4.5)
def noise_lp(n,k):
    x=rng.standard_normal(n); c=np.cumsum(x); return (c[k:]-c[:-k])[:n]/k**0.5/3
def thunder(dur=2.0):
    n=int(dur*SR); x=noise_lp(n+400,60)[:n]; return x*np.exp(-np.arange(n)/SR*1.6)*4
def tick(f=1800):
    tt=np.arange(int(0.05*SR))/SR; return (np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*2.7*tt))*np.exp(-tt*110)
# scene 1: storm rumble + thunder at lightning flashes
a,b=ST[1],ST[2]
n=int((b-a)*SR); rum=noise_lp(n+400,200)[:n]*np.clip(np.arange(n)/SR/0.3,0,1); add(a,rum,0.9)
add(a+0.4,thunder(),0.5); add(a+1.4,thunder(1.5),0.4)
# bass booms at reveals
for si in (1,2,4,5,8,10): add(ST[si],boom(),0.55 if si in (5,8) else 0.4)
# bubbles in scenes 2-3
for tt in np.arange(ST[2]+0.5,ST[4]-0.3,0.55):
    d=np.arange(int(0.08*SR))/SR; add(tt,np.sin(2*np.pi*(500+rng.random()*600)*d)*np.exp(-d*45),0.05)
# gear ticks scene 5,6,7 (faster as gears grow)
for si,step,g in ((5,0.2,0.13),(6,0.25,0.1),(7,0.5,0.07),(10,0.3,0.07)):
    for tt in np.arange(ST[si]+0.2,(ST[si+1] if si<10 else TOT)-0.1,step): add(tt,tick(1700+rng.random()*400),g)
# metallic whoosh when gears pop
for k in (0.2,0.9,1.6,2.2,2.7,3.2):
    d=np.arange(int(0.35*SR))/SR; add(ST[5]+k,np.sin(2*np.pi*(300+900*d/0.35)*d)*np.exp(-d*9),0.12)
# mystery: low pulse
for tt in np.arange(ST[8]+0.3,ST[9],0.9): add(tt,boom(0.5,70,45),0.22)
# final chord swell
for f in (220,277.2,329.6):
    d=np.arange(int(5*SR))/SR; add(ST[10]-0.2,np.sin(2*np.pi*f*d)*np.clip(d/1.5,0,1)*np.clip((5-d)/1.5,0,1),0.05)
out=np.tanh(out*1.2)*0.8
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print("sfx ok",TOT)
