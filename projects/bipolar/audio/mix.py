import subprocess,json,re,sys,numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;D='/home/user/reels-studio/projects/bipolar';A='/home/user/reels-studio/assets';REEL=len(sys.argv)>1;J=json.load(open(D+'/voice/sync.json'));W=json.loads(re.search(r'window.W=(\[.*?\]);window',open(D+('/video/reeldata.js' if REEL else '/video/data.js')).read())[1]);DUR=55.2 if REEL else J['dur'];N=round(SR*DUR)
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
    for n,t0,g_,l in [('whoosh',0,-6,.5),('crack',.3,3,1),('boom',.42,2,2),('whoosh',r('bipolar')-.1,0,1.5),('click',r('bipolar')+.5,1,1),('ding',r('bipolar')+1.2,-4,2),('scan',r('protect'),-6,1.2),('pop',r('tag'),-3,1),('whoosh',r('release'),-6,1),('pop',r('out',2)+.2,0,1),('click',r('measure')+.5,-1,1),('ding',r('exactly'),-3,2),('crack',r('cut')+1.2,-4,1),('click',r('snap'),2,1),('whoosh',r('snap')+.7,-5,1),('click',r('snap')+1.3,1,1),('ding',r('two',2),-3,2),('ding',r('bone'),-1,2.5),('pop',r('protect',2),-2,1),('pop',r('match',2),-2,1),('pop',r('repair',2),-2,1),('ding',r('send'),-5,2)]: ev(n,max(0,t0),g_,l)
    for i in range(4): ev('boom',r('broach')+.15+i*.43,-8,.5)
    RW=json.load(open(D+'/audio/rewind.json')); ev('scan',RW[0]+.1,-5,1.6); [ev('click',x,-6,.6) for x in RW[3:]]  # surgery runs backwards after the hook
    for w,k in (('one',1),('two',1),('three',1),('four',1),('five',1),('and',5)): ev('whoosh',r(w,k)-.2,-5,1.2)
else:
    for c in J['cs'][1:12]: ev('whoosh',c-.1,-3)
    for c,w in [(0,'garden'),(0,'two'),(1,'pubic'),(1,'sacral'),(1,'axillary'),(1,'pad'),(2,'ten'),(2,'curves'),(3,'below'),(3,'extended'),(4,'tag'),(5,'cartilage'),(6,'one'),(7,'back'),(8,'shuck'),(8,'leg'),(9,'cemented'),(9,'dry'),(10,'drill'),(11,'sciatic'),(11,'tag'),(11,'match'),(11,'fifteen'),(11,'repair'),(11,'deep'),(11,'crossing'),(11,'internal')]: ev('pop',q(c,w),-6)
    for c,w,d in [(5,'fortyseven',0),(7,'fifteen',1.2),(9,'both',0),(10,'bone',.3)]: ev('ding',q(c,w)+d,-5)
    for c,w,d in [(5,'caliper',.8),(8,'reduce',.9),(9,'seat',1.3),(9,'impact',0),(9,'snap',.2),(9,'reduce',1.2)]: ev('click',q(c,w)+d,-1)
    b,e=q(7,'broach'),q(7,'tight')
    for u in (0,.25,.5,.75): ev('boom',b+(e-b)*u+.75,-9,.5)
o='reel_' if REEL else ''
y=v+mu+fx; y/=max(1,np.abs(y).max()/.95); wavfile.write(f'{D}/audio/{o}pre.wav',SR,(y*32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/audio/{o}pre.wav','-af',f"loudnorm=I={-10.6 if REEL else -14}:TP=-1.2:LRA=11",'-ar',str(SR),'-t',str(DUR),f'{D}/audio/{o}mix.wav'],check=True)
