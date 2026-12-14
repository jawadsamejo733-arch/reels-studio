import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",compute_type="int8")
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","quiet","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout,np.float32)
    segs,_=m.transcribe(x,language="ur",word_timestamps=True,beam_size=5)
    W=[{"w":w.word.strip(),"s":round(w.start,2),"e":round(w.end,2)} for s in segs for w in s.words]
    json.dump(W,open(f.replace("take","w").replace(".mp3",".json"),"w"),ensure_ascii=False)
    print(f,len(W)); print(" ".join(f"{w['w']}|{w['s']}" for w in W))
