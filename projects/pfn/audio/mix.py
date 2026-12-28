import subprocess,json,numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;D='/home/user/reels-studio/projects/pfn';A='/home/user/reels-studio/assets';J=json.load(open(D+'/voice/sync.json'));DUR=J['dur'];N=round(SR*DUR)
def load(p,af=None):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',p]+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
db=lambda x:10**(x/20); rms=lambda x:np.sqrt(np.mean(x**2))
v=load(D+'/voice/full.wav','highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=2')[:N]; v=np.pad(v,((0,N-len(v)),(0,0)))
sp=maximum_filter1d(np.abs(v[:,0]),4801)>.02; vr=rms(v[sp])
m=load(A+'/music/mysterious.mp3'); L=len(m); X=4*SR; L2=L-2*SR; w=np.ones(L2); w[:X]=np.sin(np.linspace(0,np.pi/2,X)); w[-X:]=np.cos(np.linspace(0,np.pi/2,X)); seg=m[:L2]*w[:,None]
mu=np.zeros((N+L2,2)); i=0
while i<N: mu[i:i+L2]+=seg; i+=L2-X
mu=mu[:N]; mu*=vr*db(-19)/rms(mu); g=uniform_filter1d(np.where(sp,db(-5),1.),int(.5*SR)); t=np.arange(N)/SR
mu*=(g*np.minimum(1,t/1.5)*np.clip((DUR-t)/2.5,0,1))[:,None]
fx=np.zeros((N,2))
def ev(n,at,gd,ml=2.5):
    x=load(f'{A}/sfx/{n}.mp3')[:int(ml*SR)]; k=np.flatnonzero(np.abs(x[:,0])>.05*np.abs(x).max())[0]; x=x[k:]; x=x/np.abs(x).max()*vr*db(gd); f=min(len(x),2400); x[-f:]*=np.linspace(1,0,f)[:,None]
    i=int(at*SR); x=x[:N-i]; fx[i:i+len(x)]+=x
for c in J['cs'][1:12]: ev('whoosh',c-.1,-3)
e=J['ev']
for k in ('reduce','tip','close','ok'): ev('ding',e[k],-4)
for k in ('nail','pin','lag','bolt','cap'): ev('click',e[k],-1)
for k in ('sub','ccd','nail','post','add','carm','c1','c2','c3','c4','c5'): ev('pop',J['cue'][k],-5)
y=v+mu+fx; y/=max(1,np.abs(y).max()/.95); wavfile.write(D+'/audio/pre.wav',SR,(y*32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/audio/pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),'-t',str(DUR),D+'/audio/mix.wav'],check=True); print('music len',L/SR)
