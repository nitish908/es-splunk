import sys,json,subprocess
sys.path.insert(0,"/home/user/doorlessai/explainer-video/core/audio")
from mix_master import build_master_mix as M
T=json.load(open("timing.json"))["total"]
print(M(duration=T,out_wav="/tmp/claude-0/s/751393510594/scratchpad/hack/main.wav",bgm_style="finance_drive",bgm_gain=.12,events=json.load(open("events.json")),voice_path="voice.wav",voice_offset=0.0))
f="[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=0dB,apad,atrim=0:9.2[a];[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:%.3f[b];[a][b]concat=n=2:v=0:a=1,loudnorm=I=-14.2:TP=-1.8:LRA=11,aresample=192000,alimiter=limit=0.79:attack=2:release=60:level=disabled,aresample=48000[o]"%T
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","../ms/sound2.wav","-i","main.wav","-filter_complex",f,"-map","[o]","audio.wav"],check=True)
