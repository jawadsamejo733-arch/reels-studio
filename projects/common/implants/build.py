"""python3 build.py <project> : voice/times.json + phrases.txt -> video/data.js ; audio/cues.json -> audio/mix.wav"""
import sys,os,json,subprocess,numpy as np
from scipy.io import wavfile
H=os.path.dirname(os.path.abspath(__file__));D=f'{H}/../../{sys.argv[1]}';A=H+'/../../../assets';J=json.load(open(D+'/voice/times.json'));DUR=round(J['t'][-1][1]+2,1)
c=[[x.strip() for x in l.split('|')] for l in open(D+'/phrases.txt') if l.strip()];assert len(c)==len(J['t'])
open(D+'/video/data.js','w').write('const DATA='+json.dumps({'t':J['t'],'dur':DUR,'c':[[q[1],q[2],int(len(q)>3)] for q in c]},ensure_ascii=False)+';\n');print('dur',DUR,'frames',round(DUR*30))
if len(sys.argv)>2:sys.exit()
SR=48000;N=int(SR*DUR);db=lambda x:10**(x/20)
def load(f,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def add(b,x,at,g):i=int(max(0,at)*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=g*x
V=np.zeros((N,2));v=load(D+'/voice/tight.mp3','highpass=f=70,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=4:release=120:makeup=4');add(V,v,.1,db(-3)/abs(v).max())
e=(abs(V[:,0])>.02).astype(float);duck=np.convolve(np.minimum(1,np.convolve(e,np.ones(2400)/2400,'same')*3),np.ones(9600)/9600,'same');t=np.arange(N)/SR
m=load(A+'/music/mysterious.mp3');M=np.zeros((N,2))
for k in range(0,int(DUR),max(1,int(len(m)/SR))):add(M,m,k,1)
M*=(np.minimum(1,t/.3)*np.clip((DUR-.2-t)/1.5,0,1)*(1-.85*duck))[:,None]*db(-25)/(np.sqrt((m**2).mean())*4)
F=np.zeros((N,2));S={}
for n,i,o,g,*mx in json.load(open(D+'/audio/cues.json')):   # [sound, phrase index, offset s, dB, max length]
    if n not in S:x=load(f'{A}/sfx/{n}.mp3');S[n]=x/(np.sqrt((x**2).mean())*8+1e-9)
    add(F,S[n][:int(mx[0]*SR)] if mx else S[n],J['t'][i][0]+.1+o,db(g))
x=V*db(5)+M+np.clip(F,-1.5,1.5)*db(-7);x/=max(1,abs(x).max()/db(-1));wavfile.write(D+'/audio/pre.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/audio/pre.wav','-af','loudnorm=I=-11:TP=-1.5:LRA=7,alimiter=limit=0.8:level=false','-ar','48000',D+'/audio/mix.wav'],check=True);os.remove(D+'/audio/pre.wav')
