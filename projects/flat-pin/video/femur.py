"""Synthetic distal-femur radiograph with an intramedullary nail: attenuation line integrals, no patient image."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
W,H=1440,2560; rng=np.random.default_rng(4)
Y,X=np.mgrid[0:H,0:W].astype(np.float32); y=Y/H; x=(X-W/2)
def sm(a,b,t): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)
def chord(d,R): return 2*np.sqrt(np.clip(R*R-d*d,0,None))
flare=sm(.52,.80,y); end=np.sqrt(np.clip(1-np.clip((y-.80)/.135,0,1)**3.2,0,1))
c=14*np.sin(y*2.2)-6
yb=.915-.075*np.exp(-((x-c)/95)**2)-.02*((np.abs(x-c)-215)/170)**2*(np.abs(x-c)>215)
cut=1/(1+np.exp((y-yb)/.0022)); rim=np.exp(-((y-yb+.004)/.0032)**2)*(np.abs(x-c)<385)
R=(172+215*flare**1.25)*end; cort=(50-36*flare)
notch=np.exp(-((x-c)/70)**2)*sm(.86,.905,y)
outer=chord(x-c,R); inner=chord(x-c,np.clip(R-cort,0,None))
n=lambda sy,sx: (lambda a:(a-a.mean())/a.std())(gf(rng.standard_normal((H,W)).astype(np.float32),(sy,sx)))
trab=.55*n(16,2.2)+.35*n(3,3)+.5*n(7,2)
bone=(outer-inner)*1.0+inner*(.30+.16*flare)*(1+.13*trab*(.35+.65*flare))
bone=bone*cut+85*rim*(R>40)
bone+=R*.0+ 26*np.exp(-((np.abs(x-c)-(R-7))/7)**2)*(R>30)
# tibial plateau below the joint space
ty=np.clip((y-.93-.008*np.cos((x-c)/62))/.065,0,1); TR=330*np.sqrt(np.clip(ty*3,0,1)); tib=chord(x-c,TR)*(.34*(1+.12*trab))+75*np.exp(-((y-.938-.008*np.cos((x-c)/62))/.0035)**2)*(np.abs(x-c)<325)
soft=chord(x-10,660+40*np.sin(y*5))*.10*(1+.05*n(60,60))
mu=soft+gf(bone+tib,1.6)*.85
film=1-np.exp(-mu/215)
# nail (dense) with two through holes seen end-on, plus rounded tip
nr=74; tip=.795*H; HOLES=[.60*H,.71*H]; nx=x-c
nail=(np.abs(nx)<nr)&((Y<tip-nr)|((nx**2+(Y-(tip-nr))**2)<nr*nr))
hr=43; holes=np.zeros_like(nail)
for h in HOLES: holes|=(nx**2+(Y-h)**2)<hr*hr
m=gf((nail&~holes).astype(np.float32),1.6)
shade=.90+.10*np.sqrt(np.clip(1-(nx/nr)**2,0,1))-.05*(np.abs(nx)<14)
img=film*.86*(1-m)+m*shade
img+=.10*gf(m,14)*(1-m)                       # scatter bloom
img*=1-.45*((np.abs(x)/(W/2))**3)*.8
img=np.clip(img+rng.standard_normal((H,W))*.016,0,1)**1.12
Image.fromarray((img*255).astype(np.uint8)).save('femur.jpg',quality=93)
print([ (round((W/2+14*np.sin(h/H*2.2)-6)/W*360,1), round(h/H*640,1)) for h in HOLES], hr/W*360)
