# usage: python cleo_sfx.py <timeline.ts> <out.wav>   (needs numpy)
# Foley + ambience for "Cleopatra vs the Pyramid": dry, short sounds, ducked under the voice by the pipeline.
import numpy as np, wave, json, sys
SR=44100
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR); out=np.zeros(N); rng=np.random.default_rng(21)
def cue(sc,w,occ=0):
    ws=tl["words"][sc+1] if sc>=0 else tl["words"][0]
    h=[x for x in ws if x["w"]==w]; return h[occ]["a"] if len(h)>occ else None
def add(at,sig,g=1.0):
    if at is None or at<0: return
    i=int(at*SR); j=min(N,i+len(sig))
    if i<N: out[i:j]+=g*sig[:j-i]
def bp(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    m=np.clip((f-lo)/(lo*0.3+1),0,1)*np.clip((hi-f)/(hi*0.3+1),0,1); return np.fft.irfft(X*m,len(x))
def noise(n): return rng.standard_normal(n)
def fade(x,a=0.003,b=0.02):
    x=x.copy(); na=max(1,int(a*SR)); nb=max(1,int(b*SR)); x[:na]*=np.linspace(0,1,na); x[-nb:]*=np.linspace(1,0,nb); return x
def tt(d): return np.arange(int(d*SR))/SR
def step(g=1.0):
    t=tt(0.11); return fade(g*(bp(noise(len(t)),140,900)*np.exp(-t*45)*3.2+bp(noise(len(t)),1500,4500)*np.exp(-t*90)*0.5))
def drum(f=75,d=0.5):
    t=tt(d); return fade(np.sin(2*np.pi*(f*(1+0.6*np.exp(-t*25)))*t)*np.exp(-t*9)+0.3*bp(noise(len(t)),200,900)*np.exp(-t*40)*3,0.002,0.05)
def whoosh(d=0.35):
    n=int(d*SR); return fade(bp(noise(n),500,5000)*np.hanning(n)**1.5*4,0.01,0.05)
def swell(d,lo,hi,g):
    n=int(d*SR); return fade(bp(noise(n),lo,hi)*np.hanning(n)*g*5,0.01,0.05)
def rumble(d,g):
    n=int(d*SR); return fade(bp(noise(n),30,180)*np.hanning(n)*g*8,0.02,0.1)
def tick(f=1800,g=1.0):
    t=tt(0.04); return fade(g*np.sin(2*np.pi*f*t)*np.exp(-t*120))
def bell(f,d=0.45):
    t=tt(d); return fade((np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*8),0.002,0.05)
def thud(g=1.0):
    t=tt(0.14); return fade(g*(np.sin(2*np.pi*120*t)*np.exp(-t*38)+0.6*bp(noise(len(t)),60,500)*np.exp(-t*45)*3))
def scrape(d,g):                      # sled dragged over sand
    n=int(d*SR); return fade(bp(noise(n),300,2500)*(0.6+0.4*np.sin(2*np.pi*7*np.arange(n)/SR))*np.hanning(n)*g*3,0.02,0.05)
def wind(a,b,g):
    n=int((b-a)*SR)
    if n<10: return
    t=np.arange(n)/SR; add(a,bp(noise(n),120,1100)*(0.6+0.4*np.sin(2*np.pi*0.22*t))*np.clip(t/0.6,0,1)*np.clip(((b-a)-t)/0.6,0,1)*g*2.5)
def steps(t0,t1,omega,offs,g=0.5):
    for k in offs:
        m=np.ceil((omega*t0+k)/np.pi)
        while (m*np.pi-k)/omega<=t1: add((m*np.pi-k)/omega,step(g*(0.8+0.4*rng.random()))); m+=1
for i in range(1,len(ST)-1): add(ST[i]-0.12,whoosh(0.3),0.14)
# hook: drum hit, riser, impact on "impossible"
add(0.0,drum(58,0.9),0.9); add(0.05,swell(1.4,300,4000,0.35),0.5)
add(cue(-1,"pyramid"),whoosh(0.3),0.2); add(cue(-1,"moon"),whoosh(0.3),0.2)
add((cue(-1,"impossible") or 6)-0.05,drum(50,1.0),0.85); add((cue(-1,"impossible") or 6)-0.05,swell(0.5,200,3000,0.4),0.3)
wind(0,ST[1],0.04)
# pyramid built: stone grind while it grows, sled scrape, hauling steps
g0=cue(0,"built") or ST[1]+1
add(g0-0.3,rumble(2.8,0.5),0.35)
for k in np.arange(0.3,2.8,0.55): add(g0-0.3+k,thud(0.9),0.22)
add(ST[1]+0.1,scrape(4.5,0.5),0.3); steps(ST[1]+0.1,ST[1]+5.0,6.0,[0,1,2],0.35)
wind(ST[1],ST[2],0.04)
# timeline walks: steps, counter ticks speeding up, stings
for si,a_w in ((2,"about"),(3,"about")):
    a=cue(si-1,a_w) or ST[si]+3; b=ST[si+1]-0.5
    steps(ST[si]+0.3,ST[si+1]-0.4,6.5,[0],0.45)
    k=0.0
    while a+k<b: add(a+k,tick(1500+500*(k/(b-a))),0.12); k+=max(0.04,0.14-0.1*(k/(b-a)))
    add(b,bell(1046),0.22); add(b+0.08,bell(1318),0.18)
add(cue(1,"bc"),drum(70,0.5),0.4)
add(cue(2,"1969"),bell(1568),0.22); add(cue(2,"1969"),bell(2093),0.14)
wind(ST[2],ST[4],0.04)
# comparison bars grow
add(cue(3,"pyramid"),swell(1.5,100,1200,0.5),0.3); add(cue(3,"moon"),swell(1.3,150,1500,0.5),0.3)
add(cue(3,"further"),drum(60,0.6),0.6)
wind(ST[4],ST[5],0.04)
# ancient: dust and a low drum
add(cue(4,"ancient"),drum(55,0.8),0.55); add(cue(4,"ancient"),swell(1.0,200,2500,0.3),0.15)
wind(ST[5],ST[6],0.04)
# finale: chime when everyone waves, hop landings
f0=cue(5,"feels") or ST[6]+2
for k in (0.0,0.33,0.66): add(f0-0.2+k,thud(0.8),0.2)
for k,f in enumerate((523.3,659.3,784.0,1046.5)): add(f0+0.5+0.1*k,bell(f),0.18)
wind(ST[6],TOT,0.03)
out=np.tanh(out*1.1)*0.85
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print("ok")
