import asyncio, json, os, subprocess, sys, edge_tts
from edge_tts import communicate as C
C.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")
VOICE = sys.argv[1]; RATE = sys.argv[2]
lines = [l.strip() for l in open("narration.txt") if l.strip()]
async def one(i, text):
    words = []; mp3 = f"s{i}.mp3"
    with open(mp3, "wb") as f:
        async for ch in edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary").stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary": words.append((ch["text"], ch["offset"]/1e7, (ch["offset"]+ch["duration"])/1e7))
    return mp3, words
async def main():
    res = [await one(i, t) for i, t in enumerate(lines)]
    out = []; t0 = 0.0; parts = []
    for i, (mp3, words) in enumerate(res):
        wav = f"s{i}.wav"
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",mp3,"-ar","48000","-ac","1",wav],check=True)
        d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",wav]))
        pre = words[0][1] if words else 0
        out.append({"text": lines[i], "start": round(t0,3), "dur": round(d,3), "words": [{"w": w, "s": round(t0+max(0,s-pre*0),3), "e": round(t0+e,3)} for w,s,e in words]})
        parts.append(wav); t0 += d + 0.35
    open("list.txt","w").write("".join(f"file '{p}'\nfile 'gap.wav'\n" for p in parts))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","lavfi","-i","anullsrc=r=48000:cl=mono","-t","0.35","gap.wav"],check=True)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i","list.txt","voice.wav"],check=True)
    json.dump({"voice":VOICE,"total":t0,"lines":out}, open("timing.json","w"), indent=1)
    print(t0)
asyncio.run(main())
