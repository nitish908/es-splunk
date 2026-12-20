# usage: python troy3_sfx.py <timeline.ts> <out.wav>   (needs numpy)
# Foley and ambience for the v3 Trojan Horse: footsteps, wood creaks, hatch slide, rope, gates, war horn, fire.
import numpy as np, wave, json, sys
SR=44100
s=open(sys.argv[1]).read()
tl=json.loads(s[s.index("{"):s.rindex("}")+1])
ST=tl["starts"]; TOT=tl["total"]; N=int((TOT+3)*SR); out=np.zeros(N); rng=np.random.default_rng(41)
def cw(i,w,occ=0):
    h=[x for x in tl["words"][i] if x["w"]==w]; return h[occ]["a"] if len(h)>occ else None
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
def clink(g=1.0):
    t=tt(0.05); f=rng.choice([2300,3100,4200]); return fade(g*np.sin(2*np.pi*f*t)*np.exp(-t*110))
def tock(f=520,g=1.0):
    t=tt(0.09); return fade(g*(np.sin(2*np.pi*(f*(1-0.3*t/0.09))*t)*np.exp(-t*55)+0.4*bp(noise(len(t)),600,3000)*np.exp(-t*80)*3))
def thud(g=1.0):
    t=tt(0.14); return fade(g*(np.sin(2*np.pi*110*t)*np.exp(-t*36)+0.6*bp(noise(len(t)),60,500)*np.exp(-t*45)*3))
def drum(f=70,d=0.5):
    t=tt(d); return fade(np.sin(2*np.pi*(f*(1+0.6*np.exp(-t*25)))*t)*np.exp(-t*9)+0.3*bp(noise(len(t)),200,900)*np.exp(-t*40)*3,0.002,0.05)
def whoosh(d=0.35):
    n=int(d*SR); return fade(bp(noise(n),500,5000)*np.hanning(n)**1.5*4,0.01,0.05)
def swell(d,lo,hi,g):
    n=int(d*SR); return fade(bp(noise(n),lo,hi)*np.hanning(n)*g*5,0.01,0.05)
def creak(d=1.2,f0=90,f1=190,g=1.0):      # wooden groan: pitched, stuttering friction
    n=int(d*SR); t=np.arange(n)/SR; f=f0+(f1-f0)*(t/d)**0.8+14*np.sin(2*np.pi*9*t)
    ph=2*np.pi*np.cumsum(f)/SR; x=(np.sin(ph)+0.5*np.sin(2*ph)+0.3*np.sin(3*ph))*(0.6+0.4*np.sin(2*np.pi*23*t+rng.random()))
    x=x*bp(noise(n),200,2200)*0+x*0.6+0.4*bp(noise(n),200,1800)*np.abs(np.sin(2*np.pi*13*t))
    return fade(g*x*np.hanning(n)**0.6,0.02,0.1)
def scrape(d,g=1.0):
    n=int(d*SR); return fade(bp(noise(n),300,2500)*(0.7+0.3*np.sin(2*np.pi*8*np.arange(n)/SR))*np.hanning(n)*g*3,0.02,0.05)
def rope(d=0.8,g=1.0):
    n=int(d*SR); t=np.arange(n)/SR; return fade(g*bp(noise(n),1200,6000)*(0.5+0.5*np.sin(2*np.pi*14*t))*np.hanning(n)*3,0.02,0.1)
def crack(g=1.0):
    n=int(0.2*SR); return fade(g*bp(noise(n),800,7000)*np.exp(-np.arange(n)/SR*20)*4,0.001,0.05)
def horn(f,d):
    t=tt(d); x=sum((1/k)*np.sin(2*np.pi*f*k*t) for k in range(1,9)); return x*np.clip(t/0.2,0,1)*np.clip((d-t)/0.35,0,1)
def bed(a,b,kind,g):
    n=int((b-a)*SR)
    if n<10: return
    t=np.arange(n)/SR; env=np.clip(t/0.7,0,1)*np.clip(((b-a)-t)/0.7,0,1)
    if kind=="wind":   x=bp(noise(n),120,1100)*(0.6+0.4*np.sin(2*np.pi*0.22*t))*2.5
    elif kind=="sea":  x=bp(noise(n),60,900)*(0.5+0.5*np.sin(2*np.pi*0.17*t+1)**2)*3
    elif kind=="night":
        x=bp(noise(n),100,600)*0.7; x+=0.1*np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*7.5*t)>0.85)+0.09*np.sin(2*np.pi*3900*t)*(np.sin(2*np.pi*6.3*t+2)>0.88)
    elif kind=="crowd": x=bp(noise(n),250,1800)*(0.6+0.4*np.sin(2*np.pi*0.7*t))*2.5
    elif kind=="fire":  x=bp(noise(n),40,420)*3*(0.8+0.2*np.sin(2*np.pi*0.3*t))
    else: x=np.zeros(n)
    add(a,x*env*g)
def crackles(a,b,k,g):
    for tt_ in np.sort(rng.uniform(a,b,k)): add(tt_,tock(300+rng.random()*900,0.6),g*(0.5+rng.random()))
def steps(t0,t1,omega,offs,g=0.5,jingle=False):
    for k in offs:
        m=np.ceil((omega*t0+k)/np.pi)
        while (m*np.pi-k)/omega<=t1:
            ts=(m*np.pi-k)/omega; add(ts,step(g*(0.8+0.4*rng.random())))
            if jingle and rng.random()<0.6: add(ts+0.02,clink(0.12))
            m+=1
for i in range(1,len(ST)-1): add(ST[i]-0.1,whoosh(0.28),0.12)
# 0 hook: torches and wind, push-in swell, hit on "destruction"
bed(0,ST[1],"wind",0.028)
def rise(d,f0,f1,g):                                    # soft pitched rise (no noise hiss) leading into the hit
    n=int(d*SR); t=np.arange(n)/SR; f=f0+(f1-f0)*(t/d)**2
    x=(np.sin(2*np.pi*np.cumsum(f)/SR)+0.4*np.sin(4*np.pi*np.cumsum(f)/SR))*np.hanning(n)**2
    return g*x
def impact(g=1.0):                                      # round cinematic hit: low body + warm mid thump, short dark tail
    t=tt(1.4); body=np.sin(2*np.pi*(78*(1+0.6*np.exp(-t*14)))*t)*np.exp(-t*4.2)
    thump=bp(noise(len(t)),90,700)*np.exp(-t*16)*3.0
    return fade(g*(body+0.5*thump),0.008,0.15)
c=cw(0,"destruction"); add(c-0.7,rise(0.7,180,420,1.0),0.12); add(c-0.04,impact(),0.46)
# 1 siege: marching, rocks on shields
bed(ST[1],ST[2],"wind",0.04)
b=cw(1,"break") or ST[1]+3; steps(ST[1]+0.1,b-0.1,7.0,[0,1,2],0.5,True)
for k in range(5): add(b-0.1+0.11*k,thud(0.8),0.3); add(b+0.1*k,tock(1300+120*k,1.0),0.2)
# 2 building, giant horse, sailing, the trick
bed(ST[2],ST[3],"sea",0.05)
for k in np.arange(0,(cw(2,"giant") or ST[2]+2)-ST[2]+0.5,0.36): add(ST[2]+k,tock(480+70*(int(k/0.36)%3),1.0),0.3)
c=cw(2,"giant"); add(c-0.2,creak(1.3,70,150,1.0),0.35); add(c,swell(0.9,80,500,0.5),0.3)
c=cw(2,"sail"); add(c-0.3,swell(2.4,150,1500,0.5),0.25)
c=cw(2,"trick"); add(c-0.15,drum(60,0.6),0.5); add(c,swell(0.4,2000,7000,0.4),0.15)
# 3 discovery: footsteps, gasp, creak
bed(ST[3],ST[4],"wind",0.04); steps(ST[3]+0.05,ST[3]+2.2,6.0,[0,1,2],0.35)
c=cw(3,"gift"); add(c-0.15,swell(0.5,500,3000,0.5),0.3); add(c,creak(0.9,100,170,0.8),0.2)
# 4 they circle it
steps(ST[4]+0.05,ST[5]-0.2,5.0,[0,1,2],0.32)
c=cw(4,"touched"); add(c,tock(220,1.0),0.35); add(c+0.05,creak(0.8,80,120,0.8),0.2)
c=cw(4,"inside"); add(c,creak(1.0,60,100,0.8),0.25)
# 5 the priest
bed(ST[5],ST[6],"crowd",0.04); steps(ST[5]+0.05,ST[5]+1.0,7.0,[0],0.5)
c=cw(5,"listened"); add(c,creak(1.1,60,110,0.9),0.3); add(c,drum(58,0.8),0.45)
# 6 dragged inside, party
sp=cw(6,"celebrated") or ST[6]+3
add(ST[6],creak(1.4,70,130,1.0),0.3)
for k in np.arange(0.0,sp-ST[6]-0.1,0.45): add(ST[6]+k,thud(0.9),0.25)
for k in np.arange(0.0,sp-ST[6],0.9): add(ST[6]+k,rope(0.7,0.8),0.12)
steps(ST[6]+0.1,sp-0.1,6.5,[0,1],0.35)
bed(sp-0.2,ST[7],"crowd",0.12)
add(sp-0.1,swell(2.2,400,2600,0.6),0.18)
# 7 night: crickets, wind, snoring, slow creaks, heartbeat
bed(ST[7],ST[8],"night",0.07); crackles(ST[7],ST[8],8,0.08)
n=int((ST[8]-ST[7])*SR); t_=np.arange(n)/SR; add(ST[7],bp(noise(n),60,280)*np.clip(np.sin(2*np.pi*0.28*t_),0,1)**2*2.0,0.09)
for k in np.arange(1.0,ST[8]-ST[7]-0.5,1.9): add(ST[7]+k,creak(0.7,70+rng.random()*30,110,0.7),0.16)
c=cw(7,"horse",1)
if c:
    for k in np.arange(0,ST[8]-c,0.95): add(c+k,drum(62,0.3),0.3)
# 8 hollow: creaks, breathing, eyes
bed(ST[8],ST[9],"night",0.06)
c=cw(8,"hollow"); add(c-0.05,creak(1.6,55,110,1.0),0.42); add(c,drum(48,1.0),0.7)
c=cw(8,"hidden"); add(c-0.2,swell(1.5,100,900,0.6),0.18)
for k in np.arange(0.4,ST[9]-ST[8]-0.3,0.95): add(ST[8]+k,drum(62,0.3),0.35)
# 9 hatch opens, soldiers climb out
bed(ST[9],ST[10],"night",0.05)
c=cw(9,"creak"); add(c-0.05,creak(1.7,50,140,1.0),0.5)
c=cw(9,"hatch"); add(c-0.1,scrape(0.9,1.0),0.4); add(c+0.3,thud(1.3),0.35)
t0=(cw(9,"one") or ST[9]+2.5)-0.1
for k,t_k in enumerate((t0,t0+0.3,t0+0.6)):
    add(t_k,rope(0.8,1.0),0.28); add(t_k+0.78,thud(1.1),0.32); add(t_k+0.8,clink(0.8),0.2)
outT=(cw(9,"out") or ST[9]+4)-0.02
steps(outT,ST[10]-0.1,5.0,[0,1.3,2.4],0.4,True)
add(outT,drum(55,0.8),0.4)
# 10 the gates: sneaking steps, bar lifted, doors groan, war horn, the army pours in
bed(ST[10],ST[11],"night",0.05); steps(ST[10]+0.05,ST[10]+1.6,6.0,[0,1.2],0.35,True)
c=cw(10,"gates"); add(c+0.1,thud(1.5),0.4); add(c+0.1,scrape(0.6,1.0),0.3)
c=cw(10,"let"); add(c-0.35,creak(1.7,50,120,1.2),0.5)
c=cw(10,"army"); add(c-0.35,horn(146.8,1.7),0.14); add(c+0.5,horn(110.0,1.3),0.1)
steps(c-0.3,ST[11]-0.05,9.0,[0,0.8,1.6,2.4],0.4,True)
for k in np.arange(0,ST[11]-c,0.5): add(c+k,swell(0.35,500,3000,0.5),0.05)
# 11 Troy burns: fire, collapses, the last hits
bed(ST[11],TOT,"fire",0.14); crackles(ST[11],TOT,40,0.14)
c=cw(11,"burned"); add(c-0.1,drum(50,1.2),0.8); add(c,swell(1.2,60,800,0.6),0.3)
for k in (0.6,1.7,2.8): add(ST[11]+k,thud(1.6),0.22)
c=cw(11,"wrong"); add(c-0.05,drum(46,1.4),0.9); add(c,crack(1.0),0.25)
out*=np.clip(np.arange(N)/SR/0.4,0,1)**1.5
out=np.tanh(out*1.1)*0.85
w=wave.open(sys.argv[2],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print("sfx ok")
