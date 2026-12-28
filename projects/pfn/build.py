"""Voice cut into chapters (+0.7 s breaths), warp table + cues -> video/sync.js; voice/full.wav; captions .srt"""
import json,subprocess,numpy as np
from scipy.io import wavfile
SR=48000; GAP=.7; LEAD=.35; TAIL=2.6
x=np.frombuffer(subprocess.run("ffmpeg -v quiet -i voice/raw.mp3 -af loudnorm=I=-19:TP=-2 -ac 1 -ar 48000 -f f32le -".split(),capture_output=True).stdout,np.float32)
near=[20.9,40.8,65.3,84.8,107.7,127.5,149.4,170.8,195.0,218.7,242.0]
def quiet(c,r=.6):   # middle of the quietest 0.25 s near c
    k=int(.25*SR); a=int((c-r)*SR); e=np.convolve(x[a:int((c+r)*SR)]**2,np.ones(k)/k,'valid'); return (a+e.argmin()+k/2)/SR
B=[0]+[quiet(c) for c in near]+[len(x)/SR]; print([round(b,2) for b in B])
out=lambda v:LEAD+v+GAP*sum(v>=b for b in B[1:-1])
parts=[np.zeros(int(LEAD*SR),np.float32)]
for i in range(12):
    s=x[int(B[i]*SR):int(B[i+1]*SR)].copy(); f=int(.02*SR); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
    parts+=[s,np.zeros(int((GAP if i<11 else TAIL)*SR),np.float32)]
v=np.concatenate(parts); DUR=round(int(len(v)/SR*30)/30,3); wavfile.write('voice/full.wav',SR,(np.clip(v,-1,1)*32767).astype(np.int16))
ST=[0,28,56,86,112,144,170,204,238,268,294,314,330]
K={2:[(45.3,.0),(55.6,.75)],3:[(72.2,.1),(78.0,.65),(78.8,.85)],4:[(94.7,.1),(104.9,.15),(107.2,.85)],5:[(118.4,.05),(125,.8)],
   6:[(133.6,.02),(135.9,.03),(136.8,.04),(143.3,.72),(144.6,.76),(147.6,.92)],7:[(156,.01),(160.4,.72),(166.4,.85)],
   8:[(172.9,.01),(177.2,.3),(186,.4),(188.9,.6),(189.1,.65),(192.1,.7),(194.2,.9)],9:[(200.4,.01),(207,.45),(210.6,.9),(212.3,.95)],
   10:[(219.4,.05),(221,.18),(221.7,.2),(223.2,.4),(226.2,.45)]}
cs=[0]+[out(B[i])-GAP*.6 for i in range(1,12)]+[DUR]   # picture changes inside the breath
M=[]
for i in range(12):
    d=ST[i+1]-ST[i]; M.append([[round(cs[i],3),ST[i]]]+[[round(out(t),3),ST[i]+p*d] for t,p in K.get(i,[])]+[[round(cs[i+1],3),ST[i+1]-1e-4]])
cue=dict(sub=10.9,ccd=13.2,nail=18.2,post=23.8,add=30.2,carm=37.1,c1=245.98,c2=248.78,c3=252.3,c4=255.6,c5=258.0)
cue={k:round(out(t),3) for k,t in cue.items()}
ev={k:round(out(t),3) for k,t in dict(reduce=55.6,cut=74,wire=107.2,ream=118.4,nail=143.3,tip=160.4,tad=166.4,pin=177.2,lag=188.9,close=194.2,drill=204.1,bolt=210.6,cap=223.2,ok=230).items()}
json.dump(dict(dur=DUR,cs=cs,cue=cue,ev=ev),open('voice/sync.json','w'))
open('video/sync.js','w').write(f'window.__M={json.dumps(M)};window.__cue={json.dumps(cue)};window.__cs={json.dumps(cs)};\n')
print('dur',DUR,'frames',round(DUR*30))
# captions: the exact script words with whisper's times
import difflib,re
T=open('voice/script.txt').read().split(); W=json.load(open('voice/words.json')); n=lambda s:re.sub(r'\W','',s.lower())
t=[None]*len(T)
for a,b,k in difflib.SequenceMatcher(None,[n(w) for w in T],[n(w[0]) for w in W],False).get_matching_blocks():
    for j in range(k): t[a+j]=(W[b+j][1],W[b+j][2])
idx=[i for i in range(len(T)) if t[i]]; S=np.interp(range(len(T)),idx,[t[i][0] for i in idx]); E=np.interp(range(len(T)),idx,[t[i][1] for i in idx])
L=[];cur=[]
for i,w in enumerate(T):
    cur.append(i)
    if w[-1] in '.' or (w[-1] in ',:' and len(cur)>6) or len(' '.join(T[j] for j in cur))>62: L.append(cur);cur=[]
if cur:L.append(cur)
h=lambda s:'%02d:%02d:%06.3f'%(s//3600,s%3600//60,s%60)
with open('final/pfn_english.srt','w') as f:
    for q,c in enumerate(L):
        a=out(S[c[0]]); b=out(E[c[-1]])+.15
        if q+1<len(L): b=min(b,out(S[L[q+1][0]])-.02)
        f.write(f"{q+1}\n{h(a).replace('.',',')} --> {h(max(b,a+.3)).replace('.',',')}\n{' '.join(T[j] for j in c)}\n\n")
