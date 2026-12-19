B=(360,600,330,420)
SAY=[
 "Ever wondered how ChatGPT actually thinks? The truth is simpler, and stranger.",
 "During training, it read a huge amount of text: books, websites, and code.",
 "It doesn't memorize pages. It learned patterns in how words fit together.",
 "When you ask something, your words are split into small pieces called tokens.",
 "Then it predicts the next token, using the patterns it learned in training. And it repeats that, one token at a time.",
 "Those tokens add up to a sentence, and that sentence is your answer.",
 "So ChatGPT isn't thinking like you. It's predicting the next token, extremely well.",
]
SPEC=dict(id="short_ai",ori="p",bg="room",title_xy=(360,125),title_sz=54,cap_y=960,cap_sz=50,cap_words=4,
scenes=[
 dict(say=SAY[0],title="How does ChatGPT think?",blob=B,
  els=[dict(t="char",pose="sheet2_01",x=190,base=900,h=470,at=0.1),dict(t="icon",kind="robot",x=530,y=640,s=1.25,at=0.3),
       dict(t="bubble",s="How does\nit think?",x=40,y=300,w=270,h=110,tail=190,sz=30,at=0.9),dict(t="bubble",s="Simpler than\nyou'd guess...",x=350,y=360,w=330,h=110,tail=100,side="r",sz=28,at=2.4)]),
 dict(say=SAY[1],title="First: training",blob=B,
  els=[dict(t="char",pose="sheet2_28",x=200,base=900,h=330,at=0.2),dict(t="icon",kind="robot",x=520,y=720,s=1.3,at=0.3),
       dict(t="packet",path=[(80,300),(520,640)],s="books",kind="r",sz=26,at=0.5,dur=1.8,loop=True),dict(t="packet",path=[(640,300),(520,640)],s="web",kind="d",sz=26,at=1.1,dur=1.8,loop=True),dict(t="packet",path=[(360,260),(520,640)],s="code",kind="w",sz=26,at=1.7,dur=1.8,loop=True),
       dict(t="text",s="a huge amount of text",x=360,y=215,sz=42,c="red",at=0.4)]),
 dict(say=SAY[2],title="It learns patterns",blob=B,
  els=[dict(t="char",pose="sheet2_09",x=170,base=780,h=440,at=0.2,gesture=False),dict(t="text",s="The cat sat",x=262,y=552,sz=27,at=0.9),dict(t="text",s="on the ___",x=262,y=588,sz=27,c="red",at=0.9),
       dict(t="bar",label="mat",pct=0.82,x=410,y=470,w=230,col="red",f=0.2),dict(t="bar",label="roof",pct=0.12,x=410,y=600,w=230,col="ink",f=0.4),dict(t="bar",label="moon",pct=0.01,x=410,y=730,w=230,col="grey",f=0.6),
       dict(t="text",s="(example)",x=525,y=380,sz=28,c="grey",f=0.3)]),
 dict(say=SAY[3],title="Words become tokens",blob=B,
  els=[dict(t="char",pose="sheet2_07",x=190,base=880,h=300,at=0.2)]+[dict(t="chip",s=w,x=480,y=290+95*k,kind=["d","r","w","d","r","w"][k],sz=38,f=0.2+0.1*k) for k,w in enumerate(["How","does","Chat","GPT","think","?"])]+[dict(t="text",s="token = a small piece of text",x=480,y=870,sz=30,c="red",f=0.8)]),
 dict(say=SAY[4],title="Predict the next token",blob=B,
  els=[dict(t="icon",kind="robot",x=360,y=295,s=0.9,at=0.2),dict(t="char",pose="sheet1_09",x=120,base=900,h=250,at=0.4)]+
       [dict(t="chip",s=w,x=170+190*(k%3),y=470+80*(k//3),kind=["d","w","d","w","d","r"][k],sz=34,f=0.1+0.06*k) for k,w in enumerate(["The","cat","sat","on","the","?"])]+
       [dict(t="arrow",a=(360,585),b=(360,640),dur=0.4,f=0.45,w=5),dict(t="chip",s="mat",x=360,y=690,kind="r",sz=44,f=0.5),dict(t="text",s="next token",x=400,y=760,sz=32,c="red",f=0.55),
        dict(t="text",s="repeat, one token at a time",x=410,y=820,sz=34,f=0.8)]),
 dict(say=SAY[5],title="Tokens become your answer",blob=B,
  els=[dict(t="card",x=50,y=200,w=620,h=300,lines=["ChatGPT predicts","one token at a time","to build your answer."],sz=44,lh=85,pad=70,red=[2],typed=2.6,f=0.1),dict(t="char",pose="sheet2_00",x=170,base=900,h=400,at=0.3),dict(t="icon",kind="robot",x=540,y=720,s=1.0,at=0.4)]),
 dict(say=SAY[6],blob=B,
  els=[dict(t="icon",kind="robot",x=530,y=330,s=1.25,at=0.2),dict(t="char",poses=["sheet2_02","sheet1_11"],rate=2.5,x=170,base=660,h=370,at=0.1,hop=True),
       dict(t="text",s="Not thinking.",x=360,y=770,sz=62,c="ink",f=0.35),dict(t="text",s="Predicting.",x=360,y=850,sz=70,c="red",f=0.6)]),
])
