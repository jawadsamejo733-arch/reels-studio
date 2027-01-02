"""python3 mix.py [en voice.mp3] -> mix.wav / mix_en.wav (cues warped onto the English phrases): Ahmad voice, soft music, cartoon sounds on the picture cues"""
import os,sys,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
SR,DUR=48000,51.0;D=os.path.dirname(os.path.abspath(__file__));EN=len(sys.argv)>1;WP=lambda t:t
VO=D+'/../voice/raw.mp3';OUT=D+'/mix.wav'
if EN:
    J=json.load(open(D+'/../en/times.json'));VO=sys.argv[2];OUT=D+'/mix_en.wav';DUR=round(J['t'][-1][1]+1.9,1)
    UR=[0,2.07,4.04,5.97,7.61,9.87,11.46,13.87,15.37,17.14,19.75,21.92,23.03,24.5,25.37,27.42,28.86,29.63,31.27,33.48,34.32,35.86,37.58,39.26,40.08,41.55,42.99,44.76,46.47,48.07,51]
    JT=[q[0] for q in J['t']]
    if 'rw' in J:UR[3:3]=[4.6,5.7];JT[3:3]=[JT[2]+.56,JT[3]-.27]
    WP=lambda t:float(np.interp(t-.1,UR,JT+[DUR-.1]))+.1 if t>.1 else t
N=int(SR*DUR);A=D+'/../../../assets';db=lambda x:10**(x/20)
def load(p,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',p,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def add(b,x,at,g):i=int(at*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=g*x
V=np.zeros((N,2));v=load(VO,'highpass=f=70,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=4:release=120:makeup=4');add(V,v,.1,db(-3)/abs(v).max())
e=(abs(V[:,0])>.02).astype(float);duck=np.convolve(np.minimum(1,np.convolve(e,np.ones(2400)/2400,'same')*3),np.ones(9600)/9600,'same');t=np.arange(N)/SR
m=load(A+'/music/mysterious.mp3');M=np.zeros((N,2));
for k in range(0,int(DUR),max(1,int(len(m)/SR))):add(M,m,k,1)
M*=(np.minimum(1,t/.3)*np.clip((DUR-.2-t)/1.5,0,1)*(1-.85*duck))[:,None]*db(-25)/(np.sqrt((m**2).mean())*4)
F=np.zeros((N,2));c={}
def ev(n,at,g,mx=None):
    if n not in c:x=load(f'{A}/sfx/{n}.mp3');c[n]=x/(np.sqrt((x**2).mean())*8+1e-9)
    x=c[n][:int(mx*SR)] if mx else c[n];add(F,x,max(0,WP(at)),db(g))
def noise(a,b,g,lp):
    a,b=WP(a),WP(b)
    n=int((b-a)*SR);x=lfilter([1-lp],[1,-lp],np.random.default_rng(3).standard_normal(n));x/=abs(x).max();w=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(.12*SR));add(F,np.repeat((x*w)[:,None],2,1),a,db(g))
for a in [5.92,7.56,13.87,17.09,19.7,21.87,24.45,28.81,33.43,37.53,44.71,46.42]:ev('whoosh',a-.08,-13)
ev('boom',.0,-9);ev('whoosh',2.5,-9);ev('crack',2.98,-9,.3);ev('boom',4.12,-5);ev('pop',6.0,-9);ev('pop',6.2,-9)
for i in range(7):ev('pop',10+i*.13,-15)
ev('crack',15.55,-6,.4);ev('boom',15.55,-7);ev('pop',17.5,-8);ev('pop',18.1,-8)
for i in range(9):ev('pop',19.75+i*.13,-12)
for i in range(3):ev('pop',23.13+i*.16,-7)
for a in (26,30.3):ev('ding',a,-9)
for a in (27.5,31.37,31.87):ev('blip',a,-9)
ev('ding',36.3,-10)
for a in (38.08,39.36,40.18,41.65,43.09):ev('blip',a,-7)
ev('boom',44.86,-5)
for i in range(3):ev('whoosh',46.7+i*.35,-12)
ev('ding',49.4,-9)
if EN and 'rw' in J:   # tape rewind
    wp,WP=WP,lambda t:t;ra=J['rw'][0]+.1;rb=J['t'][3][0]-.05;ev('whoosh',ra-.05,-4);ev('scan',ra,-4,rb-ra)
    for i in range(5):ev('click',ra+(rb-ra)*i/5,-5)
    WP=wp
noise(25.1,27.45,-27,.93);noise(27.45,28.75,-25,.9)
for a in np.arange(44.9,46.3,.5):   # two-tone siren
    n=int(.25*SR);q=np.arange(n)/SR;w=np.sin(np.pi*q/.25)**.3
    for j,f in enumerate((960,770)):add(F,np.repeat((np.sin(2*np.pi*f*q)*w)[:,None],2,1),WP(44.9)+(a-44.9)+.25*j,db(-27))
x=V*db(5)+M+np.clip(F,-1.5,1.5)*db(-7);x/=max(1,abs(x).max()/db(-1))
wavfile.write(D+'/pre%d.wav'%EN,SR,(np.clip(x,-1,1)*32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/pre%d.wav'%EN,'-af','loudnorm=I=-11:TP=-1.5:LRA=7,alimiter=limit=0.8:level=false','-ar','48000',OUT],check=True);os.remove(D+'/pre%d.wav'%EN)
