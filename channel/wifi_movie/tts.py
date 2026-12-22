# Voice: one clip per scene, placed at the storyboard start times. Writes voice.wav and timing.json.
import asyncio, json, subprocess, edge_tts
from edge_tts import communicate as C
C.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")      # sandbox proxy only
VOICE, RATE = "en-US-GuyNeural", "+8%"
# (earliest start of the line, text)
# (earliest start, text); line 4 waits for the run-and-jump to finish
LINES = [
 (0.15, "Your video just froze. But WiFi has no wires, so what's going on?"),
 (0.0, "WiFi is just radio. Your phone sends invisible waves across the room to the router."),
 (0.0, "Tiny packets of data ride those waves. The router sends them through a cable to the internet, and the answer comes back."),
 (0.0, "But walls and distance make the signal weak. So off you go, chasing it!"),
 (0.0, "Climbing on a chair? Not your best idea."),
 (0.0, "Just move closer to the router, and you're back to full bars!"),
 (0.0, "Like, share and subscribe!"),
]
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
async def one(i, text):
    words=[]
    with open(f"s{i}.mp3","wb") as f:
        async for ch in edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary").stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": words.append((ch["text"], ch["offset"]/1e7, (ch["offset"]+ch["duration"])/1e7))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"s{i}.mp3","-ar","48000","-ac","1",f"s{i}.wav"],check=True)
    return words
async def main():
    out=[]; end=0.0
    for i,(want,text) in enumerate(LINES):
        words=await one(i,text); d=dur(f"s{i}.wav")
        start=max(want, end-0.35)
        if i==4:
            go=next(w['s'] for w in out[3]['words'] if w['w'].lower()=='so'); start=max(start, go+5.4)
        if i==5: start=max(start, out[4]['start']+3.3)
        if i==6: start=max(start, end+0.3)
        last=words[-1][2]
        out.append({"text":text,"start":round(start,3),"dur":round(d,3),"speechEnd":round(start+last,3),
                    "words":[{"w":w,"s":round(start+s,3),"e":round(start+e,3)} for w,s,e in words]})
        end=start+last+0.6
    total=out[-1]["speechEnd"]+1.6
    args=["ffmpeg","-y","-loglevel","error"]; flt=[]
    for i,l in enumerate(out):
        args+=["-i",f"s{i}.wav"]; ms=int(l["start"]*1000); flt.append(f"[{i}:a]adelay={ms}[a{i}]")
    flt.append("".join(f"[a{i}]" for i in range(len(out)))+f"amix=inputs={len(out)}:normalize=0,apad,atrim=0:{total}[m]")
    subprocess.run(args+["-filter_complex",";".join(flt),"-map","[m]","voice.wav"],check=True)
    json.dump({"voice":VOICE,"total":round(total,3),"lines":out},open("timing.json","w"),indent=1)
    for l in out: print(l["start"], l["speechEnd"], l["text"])
    print("total", total)
asyncio.run(main())
