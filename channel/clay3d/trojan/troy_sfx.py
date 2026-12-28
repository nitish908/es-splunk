# usage: python troy_sfx.py <timeline.ts> <out.wav>   (needs numpy)
# Foley + ambience, all dry and short (no reverb, no ringing tails). The pipeline ducks it under the narrator.
import numpy as np, wave, json, sys
SR=44100
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR); out=np.zeros(N); rng=np.random.default_rng(11)
def cue(sc,w,occ=0):
    h=[x for x in tl["words"][sc+1] if x["w"]==w]; return h[occ]["a"] if len(h)>occ else None
def add(at,sig,g=1.0):
    if at is None or at<0: return
    i=int(at*SR); j=min(N,i+len(sig))
    if i<N: out[i:j]+=g*sig[:j-i]
def bp(x,lo,hi):                       # FFT band-pass with smooth edges
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    m=np.clip((f-lo)/(lo*0.3+1),0,1)*np.clip((hi-f)/(hi*0.3+1),0,1); return np.fft.irfft(X*m,len(x))
def noise(n): return rng.standard_normal(n)
def fade(x,a=0.003,b=0.02):
    x=x.copy(); na=max(1,int(a*SR)); nb=max(1,int(b*SR)); x[:na]*=np.linspace(0,1,na); x[-nb:]*=np.linspace(1,0,nb); return x
def tt(d): return np.arange(int(d*SR))/SR
# ---- one-shots
def step(g=1.0):                       # footstep on sand/dirt
    t=tt(0.11); return fade(g*(bp(noise(len(t)),140,900)*np.exp(-t*45)*3.2+bp(noise(len(t)),1500,4500)*np.exp(-t*90)*0.5))
def clink(g=1.0):                      # armour jingle, very short
    t=tt(0.05); f=rng.choice([2300,3100,4200]); return fade(g*np.sin(2*np.pi*f*t)*np.exp(-t*110))
def tock(f=520,g=1.0):                 # hammer on wood
    t=tt(0.09); return fade(g*(np.sin(2*np.pi*(f*(1-0.3*t/0.09))*t)*np.exp(-t*55)+0.4*bp(noise(len(t)),600,3000)*np.exp(-t*80)*3))
def shield(g=1.0):
    t=tt(0.08); return fade(g*(np.sin(2*np.pi*1100*t)*np.exp(-t*70)+0.7*bp(noise(len(t)),800,5000)*np.exp(-t*60)*3))
def rock(g=1.0):
    t=tt(0.16); return fade(g*(np.sin(2*np.pi*70*t)*np.exp(-t*30)+bp(noise(len(t)),100,700)*np.exp(-t*30)*4))
def drum(f=75,g=1.0,d=0.5):            # frame drum "dum"
    t=tt(d); return fade(g*(np.sin(2*np.pi*(f*(1+0.6*np.exp(-t*25)))*t)*np.exp(-t*9)+0.3*bp(noise(len(t)),200,900)*np.exp(-t*40)*3),0.002,0.05)
def whoosh(d=0.35,g=1.0):
    n=int(d*SR); x=bp(noise(n),500,5000)*np.hanning(n)**1.5; return fade(g*x*4,0.01,0.05)
def swell(d,lo,hi,g):
    n=int(d*SR); return fade(bp(noise(n),lo,hi)*np.hanning(n)*g*5,0.01,0.05)
def cheer(d,g):
    n=int(d*SR); t=np.arange(n)/SR; am=0.6+0.4*np.sin(2*np.pi*5.5*t)+0.2*np.sin(2*np.pi*3.1*t)
    return fade(bp(noise(n),450,2600)*am*np.hanning(n)*g*5,0.02,0.1)
def creak(d=1.1,g=1.0):
    n=int(d*SR); t=np.arange(n)/SR; f=95+55*t/d; return fade(g*bp(noise(n),70,400)*np.sin(2*np.pi*np.cumsum(f)/SR)*np.hanning(n)*9)
def bed(a,b,kind,g,fi=0.6,fo=0.6):     # quiet ambience bed between times a..b
    n=int((b-a)*SR)
    if n<10: return
    t=np.arange(n)/SR; env=np.clip(t/fi,0,1)*np.clip(((b-a)-t)/fo,0,1)
    if kind=="sea":     x=bp(noise(n),60,900)*(0.5+0.5*np.sin(2*np.pi*0.17*t+1)**2)*3
    elif kind=="crowd": x=bp(noise(n),250,1800)*(0.6+0.4*bp(noise(n),0.5,3)*0+0.4*np.sin(2*np.pi*0.7*t))*2.5
    elif kind=="wind":  x=bp(noise(n),120,1100)*(0.6+0.4*np.sin(2*np.pi*0.22*t))*2.5
    elif kind=="fire":  x=bp(noise(n),40,420)*3+bp(noise(n),1200,6000)*0.25*(rng.random(n)>0.9993)*40
    elif kind=="night": x=bp(noise(n),100,700)*0.6; x+=0.12*np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*7.5*t)>0.85)+0.1*np.sin(2*np.pi*3900*t)*(np.sin(2*np.pi*6.3*t+2)>0.88)
    elif kind=="battle":x=bp(noise(n),300,1200)*(0.5+0.5*np.sin(2*np.pi*0.5*t)**2)*2
    else: x=np.zeros(n)
    add(a,x*env*g,1.0)
def steps(t0,t1,omega,offsets,g=0.5,jingle=False):    # footsteps at the zero crossings of sin(omega*t+k)
    for k in offsets:
        m=np.ceil((omega*t0+k)/np.pi)
        while True:
            ts=(m*np.pi-k)/omega
            if ts>t1: break
            add(ts,step(g*(0.8+0.4*rng.random()))); 
            if jingle and rng.random()<0.6: add(ts+0.02,clink(0.12))
            m+=1
# ---- scene cuts: short whoosh
for i in range(1,len(ST)-1): add(ST[i]-0.12,whoosh(0.3,0.14))
# ---- hook (scene 0): drum hit, riser, impacts on words
hw=tl["words"][0]
def hc(w): return [x["a"] for x in hw if x["w"]==w][0]
add(0.0,drum(60,1.0,0.9),0.9); add(0.05,swell(1.3,300,4000,0.35),0.5)
add(hc("ended")-0.05,drum(70,1.0,0.6),0.6); add(hc("exist")-0.05,drum(52,1.0,1.0),0.9); add(hc("exist")-0.05,whoosh(0.5,1.0),0.2)
for k in (3.7,4.0): add(k,tock(900,0.8),0.1)
# ---- scene 1 (old 0): the march, rocks on shields
bed(ST[1],ST[2],"battle",0.05)
b=cue(0,"break") or ST[1]+3
steps(ST[1]+0.3,b-0.1,7.0,[0,1,2],0.5,True)
for k in range(5): add(b-0.1+0.11*k,rock(0.8),0.35); add(b+0.0+0.1*k,shield(0.8),0.3)
add(b,drum(65,1.0,0.5),0.5)
# ---- scene 2 (old 1): building and sailing away
bed(ST[2],ST[3],"sea",0.05)
h0=cue(1,"built") or ST[2]
for k in np.arange(0,3.4,0.42): add(h0+k,tock(480+70*(int(k/0.42)%3),1.0),0.3)
add(cue(1,"giant"),swell(0.9,80,500,0.5),0.4)
add(cue(1,"sail"),swell(2.2,100,900,0.4),0.2)
# ---- scene 3 (old 2): Trojans walk out, cheer
bed(ST[3],ST[4],"sea",0.04)
steps(ST[3]+0.1,ST[3]+3.2,6.0,[0,1,2],0.35)
add(cue(2,"gift"),swell(0.6,300,1500,0.4),0.2)
add(cue(2,"victory"),cheer(1.3,0.5),0.3)
# ---- scene 4 (old 3): the priest
bed(ST[4],ST[5],"wind",0.04)
steps(ST[4]+0.1,ST[4]+1.5,7.0,[0],0.5)
add(cue(3,"begged"),drum(80,1.0,0.4),0.3)
# ---- scene 5 (old 4): pulling the horse, party
bed(ST[5],ST[6],"crowd",0.05)
steps(ST[5]+0.2,ST[5]+3.1,6.0,[0,1,2],0.4)
for k in np.arange(0.2,3.0,0.55): add(ST[5]+k,tock(110,1.0),0.22)      # wheels on stones
add(cue(4,"celebrated"),cheer(2.4,0.4),0.22)
# ---- scene 6 (old 5): inside the horse, heartbeat
bed(ST[6],ST[7],"night",0.05)
add(cue(5,"hollow"),drum(48,1.0,1.0),0.8)
for k in np.arange(0.6,ST[7]-ST[6]-0.4,0.95): add(ST[6]+k,drum(62,1.0,0.3),0.25); add(ST[6]+k+0.22,drum(62,1.0,0.3),0.15)
# ---- scene 7 (old 6): descending, gates, army
bed(ST[7],ST[8],"night",0.05)
for k in (0.0,0.45,0.9): add((cue(6,"climbed") or ST[7])+k,step(0.6),0.4); add((cue(6,"climbed") or ST[7])+k,clink(0.5),0.25)
o=cue(6,"opened") or ST[7]+3
add(o,creak(1.1,1.0),0.4)
steps(o+0.3,o+3.0,9.0,[0,1,2,3],0.35,True)
# ---- scene 8 (old 7): the city burns
bed(ST[8],ST[9],"fire",0.1)
for tt_ in np.sort(rng.uniform(ST[8]+0.3,ST[9]-0.2,22)): add(tt_,tock(300+rng.random()*900,0.6),0.12)
# ---- scene 9 (old 8): the dig
bed(ST[9],ST[10],"wind",0.04)
for k in np.arange(0.3,5.0,0.14): add(ST[9]+k,bp(noise(int(0.05*SR)),2500,7000)*np.hanning(int(0.05*SR))*3,0.08*(1+np.sin(k*7)))   # brushing
add(cue(8,"no"),drum(60,1.0,0.6),0.5)
# ---- scene 10: quiet close
bed(ST[10],TOT,"wind",0.03)
out=np.tanh(out*1.1)*0.85
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print("ok")
