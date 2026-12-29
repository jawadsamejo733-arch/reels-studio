"""voice -> voice/full.wav (breaths between chapters), video/data.js (word times), final/bipolar_english.srt; reel -> reel/voice.wav, video/reeldata.js"""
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
raw=open('voice/script.txt').read(); x=dec('voice/raw.mp3'); T,S,E=align(raw,'voice/words.json')
cnt=np.cumsum([0]+[len(p.split()) for p in raw.strip().split('\n\n')]); GAP,LEAD,TAIL=.7,.4,3.
def quiet(c):
    k=int(.2*SR); a=int((c-.7)*SR); e=np.convolve(x[a:int((c+.35)*SR)]**2,np.ones(k)/k,'valid'); return (a+e.argmin()+k/2)/SR
B=[0]+[quiet(S[i]) for i in cnt[1:-1]]+[len(x)/SR]; print([round(b,2) for b in B])
parts=[np.zeros(int(LEAD*SR),np.float32)]
for i in range(12):
    s=x[int(B[i]*SR):int(B[i+1]*SR)].copy(); f=int(.015*SR); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); parts+=[s,np.zeros(int((GAP if i<11 else TAIL)*SR),np.float32)]
v=np.concatenate(parts); DUR=int(len(v)/SR*30)/30; wav('voice/full.wav',v)
ch=np.searchsorted(cnt,range(len(T)),'right')-1; O=lambda i,t:LEAD+t+GAP*ch[i]
cs=[0]+[round(LEAD+B[i]+GAP*(i-.6),3) for i in range(1,12)]+[round(DUR,3)]
W=[[n(T[i]),round(O(i,S[i]),3),int(ch[i])] for i in range(len(T))]
open('video/data.js','w').write(f'window.W={json.dumps(W)};window.CS={json.dumps(cs)};\n'); json.dump(dict(dur=DUR,cs=cs),open('voice/sync.json','w')); print('long',DUR,round(DUR*30),'frames')
L=[];c=[]
for i,w in enumerate(T):
    c.append(i)
    if w[-1]=='.' or (w[-1] in ',:' and len(c)>6) or len(' '.join(T[j] for j in c))>62 or i+1 in cnt: L.append(c);c=[]
h=lambda s:('%02d:%02d:%06.3f'%(s//3600,s%3600//60,s%60)).replace('.',',')
with open('final/bipolar_english.srt','w') as f:
    for q,c in enumerate(L):
        a=O(c[0],S[c[0]]); b=O(c[-1],E[c[-1]])+.15
        if q+1<len(L): b=min(b,O(L[q+1][0],S[L[q+1][0]])-.02)
        f.write(f"{q+1}\n{h(a)} --> {h(max(b,a+.3))}\n{' '.join(T[j] for j in c)}\n\n")
x=dec('reel/raw.mp3'); wav('reel/voice.wav',np.concatenate([np.zeros(int(.1*SR),np.float32),x,np.zeros(int(1.6*SR),np.float32)]))
T,S,E=align(open('reel/script.txt').read(),'reel/words.json'); S=S+.1;E=E+.1; CH=[];c=[]
for i,w in enumerate(T):
    c.append(i); l=len(' '.join(T[j] for j in c))
    if w[-1] in '.:' or (w[-1]==',' and l>9) or (l>25 and not any(T[j][-1] in '.,:' for j in range(i+1,min(i+3,len(T))))): CH.append(c);c=[]
RED={'out','missing','nerve','exactly'}
caps=[[round(float(S[c[0]]),2),round(float(E[c[-1]]),2),' '.join(f'<i>{T[j]}</i>' if n(T[j]) in RED and not(n(T[j])=='out' and n(T[j-1])!='straight') else T[j] for j in c)] for c in CH]
for q in range(len(caps)-1): caps[q][1]=round(min(caps[q+1][0],caps[q][1]+.45),2)
open('video/reeldata.js','w').write(f'window.W={json.dumps([[n(T[i]),round(float(S[i]),3),0] for i in range(len(T))])};window.CAPS={json.dumps(caps)};\n'); print('reel',len(x)/SR+1.7)
