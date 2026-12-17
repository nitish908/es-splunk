import sys; sys.path.insert(0,"/tmp/claude-0/s/751393510594/scratchpad/sh")
from script import S
B=(360,600,330,420)
SPEC=dict(id="short_ai",ori="p",bg="room",title_xy=(360,125),title_sz=54,cap_y=960,cap_sz=50,cap_words=4,
scenes=[
 dict(say=S[0],title="How does AI work?",blob=B,
  els=[dict(t="char",pose="sheet2_01",x=190,base=900,h=470,at=0.2),dict(t="icon",kind="robot",x=530,y=640,s=1.25,at=0.4),
       dict(t="bubble",s="Explain gravity",x=40,y=300,w=300,h=90,tail=200,sz=30,at=0.9),dict(t="bubble",s="Gravity pulls\nthings together.",x=350,y=360,w=340,h=110,tail=100,side="r",sz=28,at=1.9),
       dict(t="text",s="2 seconds",x=360,y=215,sz=34,c="red",at=2.6)]),
 dict(say=S[1],title="It reads the internet",blob=B,
  els=[dict(t="char",pose="sheet2_28",x=200,base=900,h=330,at=0.2),dict(t="icon",kind="robot",x=520,y=720,s=1.3,at=0.3),
       dict(t="packet",path=[(80,300),(520,640)],s="books",kind="r",sz=26,at=0.5,dur=1.8,loop=True),dict(t="packet",path=[(640,300),(520,640)],s="web",kind="d",sz=26,at=1.1,dur=1.8,loop=True),dict(t="packet",path=[(360,260),(520,640)],s="code",kind="w",sz=26,at=1.7,dur=1.8,loop=True),
       dict(t="text",s="billions of words",x=360,y=215,sz=44,c="red",at=0.4)]),
 dict(say=S[2],title="It learns patterns",blob=B,
  els=[dict(t="char",pose="sheet2_09",x=170,base=780,h=440,at=0.2),dict(t="text",s="The cat sat",x=262,y=552,sz=27,at=0.9),dict(t="text",s="on the ___",x=262,y=588,sz=27,c="red",at=0.9),
       dict(t="bar",label="mat",pct=0.82,x=410,y=470,w=230,col="red",f=0.2),dict(t="bar",label="roof",pct=0.12,x=410,y=600,w=230,col="ink",f=0.4),dict(t="bar",label="moon",pct=0.01,x=410,y=730,w=230,col="grey",f=0.6)]),
 dict(say=S[3],title="Words become tokens",blob=B,
  els=[dict(t="char",pose="sheet2_07",x=190,base=880,h=300,at=0.2)]+[dict(t="chip",s=w,x=430,y=330+100*k,kind=["d","r","w","d","r"][k],sz=40,f=0.2+0.12*k) for k,w in enumerate(["How","does","AI","work","?"])]+[dict(t="text",s="#"+str(i),x=580,y=330+100*k,sz=30,anchor="lm",f=0.25+0.12*k) for k,i in enumerate([2437,1620,9552,670,30])]),
 dict(say=S[4],title="Guess the next piece",blob=B,
  els=[dict(t="char",pose="sheet1_09",x=150,base=900,h=400,at=0.2),dict(t="icon",kind="robot",x=510,y=330,s=1.0,at=0.3)]+[dict(t="chip",s=w,x=415+(k%2)*185,y=520+(k//2)*90,kind=["r","d","w"][k%3],sz=34,f=0.12+0.12*k) for k,w in enumerate(["AI","predicts","words","one","by","one"])]+[dict(t="text",s="next? ...",x=520,y=850,sz=44,c="red",f=0.7),dict(t="text",s="x thousands of times",x=520,y=905,sz=30,f=0.75)]),
 dict(say=S[5],title="Pieces join up",blob=B,
  els=[dict(t="card",x=50,y=200,w=620,h=300,lines=["AI predicts words","one by one to build","your answer."],sz=44,lh=85,pad=70,red=[2],typed=2.6,f=0.1),dict(t="char",pose="sheet2_00",x=170,base=900,h=400,at=0.3),dict(t="icon",kind="robot",x=540,y=720,s=1.0,at=0.4)]),
 dict(say=S[6],blob=B,
  els=[dict(t="icon",kind="robot",x=530,y=330,s=1.25,at=0.2),dict(t="char",poses=["sheet2_02","sheet1_11"],rate=2.5,x=170,base=660,h=370,at=0.1,hop=True),dict(t="text",s="Super-powered",x=360,y=745,sz=56,at=0.4),dict(t="text",s="guessing machine",x=360,y=812,sz=56,at=0.5),dict(t="box",s="FOLLOW",x=360,y=887,w=330,h=75,fill="r",sz=44,at=1.0)]),
])
