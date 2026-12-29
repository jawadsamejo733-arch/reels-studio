import subprocess,json,numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;D='/home/user/reels-studio/projects/pfn';A='/home/user/reels-studio/assets';DUR=59.5;N=round(SR*DUR)
def load(p,af=None):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',p]+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
db=lambda x:10**(x/20); rms=lambda x:np.sqrt(np.mean(x**2))
v=load(D+'/reel/voice.wav','highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=2')[:N]; v=np.pad(v,((0,N-len(v)),(0,0)))
sp=maximum_filter1d(np.abs(v[:,0]),4801)>.02; vr=rms(v[sp])
m=load(A+'/music/tense.mp3'); L=len(m); X=4*SR; L2=L-2*SR; w=np.ones(L2); w[:X]=np.sin(np.linspace(0,np.pi/2,X)); w[-X:]=np.cos(np.linspace(0,np.pi/2,X)); seg=m[:L2]*w[:,None]
mu=np.zeros((N+L2,2)); i=0
while i<N: mu[i:i+L2]+=seg; i+=L2-X
mu=mu[:N]; mu*=vr*db(-19)/rms(mu); g=uniform_filter1d(np.where(sp,db(-5),1.),int(.5*SR)); t=np.arange(N)/SR
mu*=(g*np.minimum(1,t/.3)*np.clip((DUR-t)/2.5,0,1))[:,None]
fx=np.zeros((N,2))
def ev(n,at,gd,ml=2.5):
    x=load(f'{A}/sfx/{n}.mp3')[:int(ml*SR)]; k=np.flatnonzero(np.abs(x[:,0])>.05*np.abs(x).max())[0]; x=x[k:]; x=x/np.abs(x).max()*vr*db(gd); f=min(len(x),2400); x[-f:]*=np.linspace(1,0,f)[:,None]
    i=int(at*SR); x=x[:N-i]; fx[i:i+len(x)]+=x
for t0,n,g,l in [(0,'whoosh',-6,.6),(.55,'crack',3,1),(.6,'boom',2,2),(4.85,'whoosh',0,2),(6.2,'whoosh',-5,1.5),(7.4,'whoosh',-5,1.5),(14.75,'ding',-3,2),(15.4,'boom',-3,1.5),(23.75,'blip',-2,1),(24.75,'boom',-3,1.5),(30.2,'click',0,1),(35.4,'pop',-3,1),(36.95,'ding',-1,2.5),(42.85,'click',0,1),(44.7,'click',0,1),(47.0,'ding',-3,2),(50.0,'click',2,1),(50.46,'pop',-2,1),(51.64,'pop',-2,1),(52.56,'pop',-2,1),(55.82,'ding',-5,2)]: ev(n,t0,g,l)
for t0 in [9.05,18.4,25.9,31.35,40.85,47.3]: ev('whoosh',t0-.1,-5,1.2)
y=v+mu+fx; y/=max(1,np.abs(y).max()/.95); wavfile.write(D+'/audio/reel_pre.wav',SR,(y*32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/audio/reel_pre.wav','-af','loudnorm=I=-11:TP=-1.5:LRA=11','-ar',str(SR),'-t',str(DUR),D+'/audio/reel_mix.wav'],check=True); print('music len',L/SR)
