import asyncio, json, subprocess, edge_tts
from edge_tts import communicate as C
C.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")      # sandbox proxy only
VOICE="en-US-AndrewMultilingualNeural"
LINES=["Who really built the pyramids? Not who you think.",
 "Many people picture slaves, driven by the whip. The evidence tells another story.",
 "At Giza, archaeologists found the workers' town, with bakeries and piles of animal bones.",
 "Crews dragged huge stones on sledges, probably wetting the sand so they would slide.",
 "The crews even had names, painted on the stones, like Friends of Khufu.",
 "They ate bread and meat, and some were buried in tombs right beside the pyramids.",
 "So, not slaves. Organised workers serving their king, though for many it was probably a duty.",
 "Like, share and subscribe!"]
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
async def main():
    t=0.3; out=[]
    for i,text in enumerate(LINES):
        words=[]
        with open(f"s{i}.mp3","wb") as f:
            async for ch in edge_tts.Communicate(text,VOICE,rate="+0%",boundary="WordBoundary").stream():
                if ch["type"]=="audio": f.write(ch["data"])
                elif ch["type"]=="WordBoundary": words.append((ch["text"],ch["offset"]/1e7,(ch["offset"]+ch["duration"])/1e7))
        end=t+words[-1][2]
        out.append({"text":text,"start":round(t,3),"end":round(end,3),"words":[{"w":w,"a":round(t+s,3),"b":round(t+e,3)} for w,s,e in words]})
        t=end+(0.8 if i==6 else 0.45)
    total=round(out[-1]["end"]+1.8,2)
    args=["ffmpeg","-y","-loglevel","error"]; flt=[]
    for i,l in enumerate(out):
        args+=["-i",f"s{i}.mp3"]; flt.append(f"[{i}:a]adelay={int(l['start']*1000)}:all=1[a{i}]")
    flt.append("".join(f"[a{i}]" for i in range(len(out)))+f"amix=inputs={len(out)}:normalize=0,apad,atrim=0:{total}[m]")
    subprocess.run(args+["-filter_complex",";".join(flt),"-map","[m]","-ar","48000","voice.wav"],check=True)
    json.dump({"total":total,"lines":out},open("timing.json","w"),indent=1)
    for l in out: print(l["start"],l["end"],l["text"])
    print(total)
asyncio.run(main())
