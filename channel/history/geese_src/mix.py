import sys,json,subprocess
sys.path.insert(0,"/home/user/doorlessai/explainer-video/core/audio")
from mix_master import build_master_mix as M
T=json.load(open("timing.json"))["total"]
M(duration=T,out_wav="/tmp/claude-0/s/751393510594/scratchpad/geese/raw.wav",bgm_style=sys.argv[1] if len(sys.argv)>1 else "finance_drive",bgm_gain=.12,events=json.load(open("events.json")),voice_path="voice.wav",voice_offset=0.0)
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","raw.wav","-i","fx.wav","-filter_complex",f"[1]volume=0.75[f];[0][f]amix=2:normalize=0,volume={sys.argv[2]},atrim=0:{T},aresample=192000,alimiter=limit=0.79:attack=2:release=60:level=disabled,aresample=48000","audio.wav"],check=True)
