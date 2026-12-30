"""reel/raw.mp3 + words -> reel/voice.wav, video/reeldata.js"""
import json,subprocess,re,difflib,numpy as np
from scipy.io import wavfile
SR=48000; n=lambda s:re.sub(r'\W','',s.lower())
def dec(p): return np.frombuffer(subprocess.run(f"ffmpeg -v quiet -i {p} -af loudnorm=I=-19:TP=-2 -ac 1 -ar 48000 -f f32le -".split(),capture_output=True).stdout,np.float32)
def align(txt,js):
    T=txt.split(); W=json.load(open(js)); t=[None]*len(T)
    for a,b,k in difflib.SequenceMatcher(None,[n(w) for w in T],[n(w[0]) for w in W],False).get_matching_blocks():
        for j in range(k): t[a+j]=(W[b+j][1],W[b+j][2])
    ok=[i for i in range(len(T)) if t[i]]; print('matched',len(ok),'/',len(T))
    return T,np.interp(range(len(T)),ok,[t[i][0] for i in ok]),np.interp(range(len(T)),ok,[t[i][1] for i in ok])
def wav(p,v): wavfile.write(p,SR,(np.clip(v,-1,1)*32767).astype(np.int16))
x=dec('reel/raw.mp3'); wav('reel/voice.wav',np.concatenate([np.zeros(int(.1*SR),np.float32),x,np.zeros(int(1.8*SR),np.float32)]))
T,S,E=align(open('reel/script.txt').read(),'reel/words.json'); S=S+.1;E=E+.1; CH=[];c=[]
for i,w in enumerate(T):
    c.append(i); l=len(' '.join(T[j] for j in c))
    if w[-1] in '.:' or (w[-1]==',' and l>9) or (l>25 and not any(T[j][-1] in '.,:' for j in range(i+1,min(i+3,len(T))))): CH.append(c);c=[]
RED={'cut','cuts','cutout','mistake','never','varus','not','too','high','compress','under','center'}
caps=[[round(float(S[c[0]]),2),round(float(E[c[-1]]),2),' '.join(f'<i>{T[j]}</i>' if n(T[j]) in RED or (n(T[j])=='out' and n(T[j-1]) in('cut','cuts')) else T[j] for j in c)] for c in CH]
for q in range(len(caps)-1): caps[q][1]=round(min(caps[q+1][0],caps[q][1]+.45),2)
open('video/reeldata.js','w').write(f'window.W={json.dumps([[n(T[i]),round(float(S[i]),3),0] for i in range(len(T))])};window.CAPS={json.dumps(caps)};\n'); print('reel',len(x)/SR+1.9)
