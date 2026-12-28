import asyncio, json, os, subprocess, edge_tts
from edge_tts import communicate as C
C.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")      # sandbox proxy only
VOICE, RATE = "en-US-AndrewMultilingualNeural", "+0%"
# (text, silence after the line for the action)
LINES=[("This giant was paid for with an enemy's weapons.",0.3),
 ("Twenty three hundred years ago, forty thousand men attacked the island of Rhodes.",0.3),
 ("They rolled in a siege tower, a hundred and thirty feet tall. Rhodes held out.",0.35),
 ("The army sailed home, and left its weapons behind.",0.3),
 ("So Rhodes sold them, and used the money to build a bronze sun god, over a hundred feet tall.",0.4),
 ("And no, he never stood across the harbor. That's a myth.",0.35),
 ("Just fifty four years later, an earthquake snapped him at the knees.",0.6),
 ("But people still came to see him. One thumb was so big, few men could wrap their arms around it.",0.35),
 ("He lay there for eight hundred years. Then, the story goes, nine hundred camels carried him off as scrap.",0.35),
 ("Paid for with scrap. Sold as scrap.",0.8),
 ("Like, share and subscribe!",1.4)]
SPEED=1.12
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
async def one(i,text):
    if os.path.exists(f"w{i}.json"): return json.load(open(f"w{i}.json"))
    for k in range(40):
        try:
            words=[]
            with open(f"s{i}.mp3","wb") as f:
                async for ch in edge_tts.Communicate(text,VOICE,rate=RATE,boundary="WordBoundary").stream():
                    if ch["type"]=="audio": f.write(ch["data"])
                    elif ch["type"]=="WordBoundary": words.append((ch["text"],ch["offset"]/1e7,(ch["offset"]+ch["duration"])/1e7))
            subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"s{i}.mp3","-af",f"atempo={SPEED}",f"q{i}.wav"],check=True)
            words=[(w,a/SPEED,b/SPEED) for w,a,b in words]
            json.dump(words,open(f"w{i}.json","w")); print("line",i,"ok",flush=True); return words
        except Exception as e:
            print("retry",i,type(e).__name__); await asyncio.sleep(3)
    raise SystemExit("voice service unavailable")
async def main():
    got=await asyncio.gather(*[one(i,x) for i,(x,_) in enumerate(LINES)])
    t=0.12; out=[]
    for i,(text,gap) in enumerate(LINES):
        words=got[i]; end=t+words[-1][2]
        out.append({"text":text,"start":round(t,3),"speechEnd":round(end,3),"words":[{"w":w,"s":round(t+s,3),"e":round(t+e,3)} for w,s,e in words]})
        t=end+gap
    total=round(t,2); args=["ffmpeg","-y","-loglevel","error"]; flt=[]
    for i,l in enumerate(out):
        args+=["-i",f"q{i}.wav"]; flt.append(f"[{i}:a]adelay={int(l['start']*1000)}:all=1[a{i}]")
    flt.append("".join(f"[a{i}]" for i in range(len(out)))+f"amix=inputs={len(out)}:normalize=0,apad,atrim=0:{total}[m]")
    subprocess.run(args+["-filter_complex",";".join(flt),"-map","[m]","-ar","48000","voice.wav"],check=True)
    json.dump({"voice":VOICE,"total":total,"lines":out},open("timing.json","w"),indent=1)
    for l in out: print(l["start"],l["speechEnd"],[w["w"] for w in l["words"]])
    print(total)
asyncio.run(main())
