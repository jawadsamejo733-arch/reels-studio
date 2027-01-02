"""python3 phrase_times.py <voice> <phrases.txt> <times.json> : start/end of each phrase (text before the first |)"""
import sys,os,re,json,subprocess,difflib,numpy as np
from faster_whisper import WhisperModel
D=os.path.dirname(os.path.abspath(__file__));x=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',sys.argv[1],'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
s,_=WhisperModel('small.en' if os.environ.get('EN') else 'small',compute_type='int8',cpu_threads=4).transcribe(x,language='en',word_timestamps=True,beam_size=1)
W=[(w.word,w.start,w.end) for q in s for w in q.words];n=lambda v:re.sub(r'\W','',v.lower())
P=[l.split("|")[0].replace("LC-DCP","L C D C P").replace("DCP","D C P").replace("LCP","L C P").split() for l in open(sys.argv[2]) if l.strip()];T=[(i,w) for i,p in enumerate(P) for w in p];t=[None]*len(T)
for a,b,k in difflib.SequenceMatcher(None,[n(w) for _,w in T],[n(w[0]) for w in W],False).get_matching_blocks():
    for j in range(k):t[a+j]=W[b+j][1:]
ok=[i for i in range(len(T)) if t[i]];print('matched',len(ok),'/',len(T));print(' '.join(w[0].strip() for w in W))
S=np.interp(range(len(T)),ok,[t[i][0] for i in ok]);E=np.interp(range(len(T)),ok,[t[i][1] for i in ok]);o=[]
for i in range(len(P)):
    k=[j for j,(q,_) in enumerate(T) if q==i];a=S[k[0]];
    # sharpen the start: first loud moment near the word start
    e=np.abs(x[int(max(0,a-.15)*16000):int((a+.35)*16000)]);L=float(E[k[0]-1]) if k[0] else 0;h=np.where(e>.03)[0];a=max(L+.02,max(0,a-.15)+h[0]/16000) if len(h) else a
    o.append([round(float(a),2),round(float(E[k[-1]]),2)])
json.dump({'t':o,'dur':round(len(x)/16000,2)},open(sys.argv[3],'w'));print(o,len(x)/16000)
