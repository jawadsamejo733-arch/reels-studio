"""Simulated forearm radiograph: tube thickness -> absorption. Writes arm.jpg, cast.jpg (screen-blend layers).
Units = page px; canvas x -60..420, y -20..760, 3 px per unit."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates
S=3;X,Y=np.meshgrid(np.arange(480*S)/S-60,np.arange(780*S)/S-20);X=X.astype(np.float32);Y=Y.astype(np.float32);DY=25
rng=np.random.default_rng(4);wob=gf(rng.standard_normal(X.shape),14);wob/=wob.std();fine=gf(rng.standard_normal(X.shape),1.6);fine/=fine.std();mid=gf(rng.standard_normal(X.shape),(5,2.4));mid/=mid.std()
def dist(P):
    """smallest d/r over a chain of (x,y,r) -> d, r there"""
    bd=np.full(X.shape,9e9,np.float32);bq=np.full(X.shape,99,np.float32);br=np.ones(X.shape,np.float32)
    for (x0,y0,r0),(x1,y1,r1) in zip(P[:-1],P[1:]):
        vx,vy=x1-x0,y1-y0;u=np.clip(((X-x0)*vx+(Y-y0)*vy)/(vx*vx+vy*vy+1e-9),0,1);u2=u*u*(3-2*u)
        d=np.hypot(X-x0-u*vx,Y-y0-u*vy);r=r0+(r1-r0)*u2;q=d/r;m=q<bq;bq[m]=q[m];bd[m]=d[m];br[m]=r[m]
    return bd,br
th=lambda d,r:2*np.sqrt(np.maximum(r*r-d*d,0))
off=lambda P:[(x,y+DY,r) for x,y,r in P]
def bone(P,c=2.2,mar=.34,mask=None):
    d,r=dist(off(P));d=d+.35*wob*np.clip(r/12,0,1);o=th(d,r);i=th(d,np.maximum(r-c*np.clip(9/r,.45,1.15),.1));t=(o-i)+mar*i*(1+.16*fine+.12*mid)
    return t if mask is None else t*mask
def lng(a,b,w,e0,e1):  # long bone with flared ends
    a=np.array(a,float);b=np.array(b,float);p=lambda u:tuple(a+(b-a)*u)
    return [(*p(0),e0),(*p(.13),e0*.86),(*p(.33),w),(*p(.62),w),(*p(.86),e1*.84),(*p(1),e1)]
B=np.zeros_like(X);soft=[]
# radius in two parts with an oblique break, ulna
cut=Y-(415+.45*(X-155)+2.2*np.sin(X*.9)+1.2*np.sin(X*2.3))
sm=lambda v:np.clip(v*1.2+.5,0,1)
B+=bone([(150,800,11),(147,600,9.6),(147,500,9.2),(149,390,9.4),(150,340,10)],3.2,.2,sm(cut-1.6))
B+=bone([(159,410,9.4),(160,372,9.8),(161,335,11.5),(162,312,15.5),(163,299,18),(164,292,17)],2.7,.36,sm(-cut-1.6))
B+=bone([(206,800,14),(209,640,10),(210,520,8.2),(207,400,7.2),(205,330,7.4),(203,308,9.4),(203,299,9)],2.8,.2)+.8*bone([(209,299,3.2),(210,290,2.4)],1.2)
for P in [[(152,277,7.6),(162,269,8.2),(165,264,7)],[(175,277,8.6),(181,276,8.4)],[(195,273,8),(200,268,7)],[(202,265,4.6),(203,266,4.6)],[(147,261,8),(152,256,7.6)],[(163,255,6.2),(165,250,6)],[(177,266,7.2),(177,257,8.4),(176,249,7.4)],[(190,260,7),(194,250,8.4)]]:B+=.95*bone(P,1.7,.46)
def finger(a,b,L,w):
    global B
    a=np.array(a,float);b=np.array(b,float);u=(b-a)/np.hypot(*(b-a));B+=bone(lng(a,b,w*.72,w*1.1,w*1.18),2.3,.26);p=b
    for k,l in enumerate(L):
        p=p+u*(w*.6+2.6);q=p+u*l;f=[.96,.84,.7][k] if len(L)==3 else [.96,.78][k];last=k==len(L)-1
        B+=bone(lng(p,q,w*.7*f,w*1.12*f,w*(.72 if last else .95)*f),2.1,.26);p=q
    soft.append([(*a,15),(*b,14),(*(b+u*30),12),(*(p+u*3),9.5)])
finger((159,241),(145,187),[34,20,13],8);finger((176,240),(171,181),[38,24,14],8.2);finger((189,240),(196,187),[35,22,14],7.6);finger((201,245),(217,199),[28,16,12],6.9);finger((139,250),(113,218),[26,18],8.2)
F=np.zeros_like(X)
for P in soft:d,r=dist(off(P));F=np.maximum(F,th(d,r))
d,r=dist(off([(181,800,56),(180,560,50),(181,420,43),(181,330,35),(180,290,33),(178,255,38),(179,215,37),(179,200,30)]));F=np.maximum(F,np.minimum(th(d,r),62)*.9)
F=gf(F,3)*(1+.045*wob+.02*mid)
mu=B*.088+F*.0072
arm=1-np.exp(-gf(mu,1.1))
# plaster: hollow tube + wrapped bandage texture
R=np.interp(Y,[225+DY,262+DY,300+DY,420+DY,560+DY,800],[60,56,53,58,66,76]);cx=np.interp(Y,[225+DY,300+DY,800],[177,180,182]);dx=np.abs(X-cx)+.5*wob
shell=th(dx,R)-th(dx,R-9.5);top=Y-(240+DY+5*np.sin((X-cx)*.045)-6*np.cos((X-cx)/38));edge=np.clip(top/1.6,0,1)
ph=(Y+.34*(X-cx)+2.5*wob)/46%1;wrap=.86+.2*ph+.13*np.exp(-((ph-.02)/.03)**2)
weave=1+.05*fine+.05*np.sin((X*.8+Y*.9)*1.6)*np.sin((X*.8-Y*.9)*1.6)
C=shell*wrap*weave*edge*(1+.25*np.exp(-(top/6)**2));cast=1-np.exp(-gf(C,.9)*.0125)
g=rng.standard_normal(X.shape)*.012
Image.fromarray((np.clip(arm**.95+g*(arm+.15),0,1)*255).astype(np.uint8)).save('arm.jpg',quality=93)
Image.fromarray((np.clip(cast+g*cast,0,1)*255).astype(np.uint8)).save('cast.jpg',quality=93)
# wrist split (so the hand can move / swell): complementary fade in absorption, no seam
a=-np.log(1-np.clip(np.array(Image.open('arm.jpg')).astype(float)/255,0,.995));y=np.arange(a.shape[0])/3-20
w=np.clip((y-258)/28,0,1);w=(w*w*(3-2*w))[:,None]
for n,k in (('arm_lo',w),('arm_hi',1-w)):Image.fromarray(((1-np.exp(-a*k))*255).round().astype(np.uint8)).save(n+'.jpg',quality=93)
