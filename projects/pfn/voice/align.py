import json,subprocess,sys,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",compute_type="int8")
x=np.frombuffer(subprocess.run(["ffmpeg","-v","quiet","-i",sys.argv[1],"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout,np.float32)
segs,_=m.transcribe(x,language="en",word_timestamps=True,beam_size=3)
W=[[w.word.strip(),round(w.start,2),round(w.end,2)] for s in segs for w in s.words]
json.dump(W,open('voice/words.json','w'))
print(" ".join(f"{a}|{b}" for a,b,c in W))
