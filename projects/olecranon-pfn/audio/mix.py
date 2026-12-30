import subprocess,json,re,sys,numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;D='/home/user/reels-studio/projects/olecranon-pfn';A='/home/user/reels-studio/assets';REEL=len(sys.argv)>1;J={"dur":0,"cs":[]};W=json.loads(re.search(r'window.W=(\[.*?\]);window',open(D+('/video/reeldata.js' if REEL else '/video/data.js')).read())[1]);DUR=55.6 if REEL else J['dur'];N=round(SR*DUR)
def load(p,af=None):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',p]+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
db=lambda x:10**(x/20); rms=lambda x:np.sqrt(np.mean(x**2))
v=load(D+('/reel/voice.wav' if REEL else '/voice/full.wav'),'highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=2')[:N]; v=np.pad(v,((0,N-len(v)),(0,0)))
sp=maximum_filter1d(np.abs(v[:,0]),4801)>.02; vr=rms(v[sp])
m=load(A+('/music/tense.mp3' if REEL else '/music/mysterious.mp3')); L=len(m); X=4*SR; L2=L-2*SR; w=np.ones(L2); w[:X]=np.sin(np.linspace(0,np.pi/2,X)); w[-X:]=np.cos(np.linspace(0,np.pi/2,X)); seg=m[:L2]*w[:,None]
mu=np.zeros((N+L2,2)); i=0
while i<N: mu[i:i+L2]+=seg; i+=L2-X
mu=mu[:N]; mu*=vr*db(-19)/rms(mu); g=uniform_filter1d(np.where(sp,db(-5),1.),int(.5*SR)); t=np.arange(N)/SR
mu*=(g*np.minimum(1,t/(.3 if REEL else 1.5))*np.clip((DUR-t)/2.5,0,1))[:,None]
fx=np.zeros((N,2))
def ev(n,at,gd,ml=2.5):
    x=load(f'{A}/sfx/{n}.mp3')[:int(ml*SR)]; k=np.flatnonzero(np.abs(x[:,0])>.05*np.abs(x).max())[0]; x=x[k:]; x=x/np.abs(x).max()*vr*db(gd); f=min(len(x),2400); x[-f:]*=np.linspace(1,0,f)[:,None]
    i=int(at*SR); x=x[:N-i]; fx[i:i+len(x)]+=x
def q(c,w,k=1): return [x[1] for x in W if x[2]==c and x[0]==w][k-1]
if REEL:
    r=lambda w,k=1:q(0,w,k)
    for n,t0,g_,l in [('whoosh',0,-6,.5),('crack',.1,2,1),('boom',.24,0,2),('whoosh',r('mistake')-.1,-3,1.2),('boom',r('never')-.1,-5,1.5),('whoosh',r('here')-.1,-3,1.2),('scan',r('clamp'),-7,1.2),('click',r('smooth'),1,1),('scan',r('two',2)-.2,-7,1.2),('click',r('front')+.4,-1,1),('ding',r('front')+.45,-4,1.5),('boom',r('slide')-.1,-4,1.5),('scan',r('drill')-.2,-6,1.4),('pop',r('four')-.1,-3,1),('scan',r('cross')-.2,-7,1.2),('ding',r('eight'),-3,2),('click',r('twist')+.4,-1,1),('click',r('both')+.4,-1,1),('click',r('evenly')+.2,-1,1),('ding',r('gap'),-3,2),('click',r('bend')+.4,1,1),('click',r('bury')+.3,1,1),('scan',r('now'),-7,1.2),('ding',r('compression'),-3,2),('pop',r('grip'),-2,1),('pop',r('figure',2),-2,1),('pop',r('bury',2),-2,1),('ding',r('send'),-5,2)]: ev(n,max(0,t0),g_,l)
    RW=json.load(open(D+'/audio/rewind.json')); ev('scan',RW[0]+.1,-5,1.6); [ev('click',x,-6,.6) for x in RW[3:]]  # surgery runs backwards after the hook
    for w,k in (('one',1),('two',1),('three',1),('four',2),('five',1),('six',2)): ev('whoosh',r(w,k)-.2,-5,1.2)
else:
    for c in J['cs'][1:12]: ev('whoosh',c-.1,-3)
    for c,w,k in [(0,'fractures',1),(0,'shares',1),(0,'bend',1),(1,'knee',1),(1,'pulses',1),(1,'compartment',1),(1,'width',1),(2,'supine',1),(2,'triangle',1),(2,'carm',1),(3,'incision',1),(3,'tendon',1),(4,'awl',1),(4,'parallel',1),(4,'backward',1),(5,'pull',1),(5,'proximal',1),(6,'pass',1),(6,'stop',1),(7,'half',1),(7,'hold',1),(7,'chatter',1),(8,'push',1),(8,'hammer',1),(8,'watch',1),(9,'protect',1),(10,'aiming',1),(10,'long',1),(10,'cap',1),(11,'entry',1),(11,'reduce',1),(11,'center',1),(11,'ends',1),(11,'compare',1),(11,'compartments',1),(11,'movement',1)]: ev('pop',q(c,w,k),-6)
    for c,w,d in [(3,'medial',0),(3,'edge',0),(6,'center',0),(7,'ream',99),(9,'circle',0),(8,'sit',.4)]: ev('ding',q(c,w,2 if d==99 else 1)+(0 if d==99 else d),-5)
    for c,w,d in [(0,'locking',.8),(5,'clamp',.2),(9,'place',.9),(9,'tap',.1),(9,'tap',.4),(10,'place',.9)]: ev('click',q(c,w)+d,-1)
o='reel_' if REEL else ''
y=v+mu+fx; y/=max(1,np.abs(y).max()/.95); wavfile.write(f'{D}/audio/{o}pre.wav',SR,(y*32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/audio/{o}pre.wav','-af',f"loudnorm=I={-10.6 if REEL else -14}:TP=-1.2:LRA=11",'-ar',str(SR),'-t',str(DUR),f'{D}/audio/{o}mix.wav'],check=True)
