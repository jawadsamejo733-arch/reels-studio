"""Redraw the bone layers of a reel in the look of the PFN reel (see-through shaft, bright cortex, glossy joint surface, thin soft red fracture line).
python3 tools/pfn_style.py <femur|dcs|tbw|olecranon>   reads projects/<p>/video/x_*, writes projects/<p>-pfn/video/x_*"""
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as DT,gaussian_filter as G,zoom,binary_fill_holes
P='/home/user/reels-studio/projects/';S=4
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
SC=([0,.12,.28,.5],[0xcc,0xb2,0x8a,0x6d])
def rd(f): return np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
def thick(m):
    """local thickness (radius of the largest disc that holds the pixel), computed at 1 px/unit"""
    s=m[::S,::S]; d=DT(s); o=np.zeros(d.shape,np.float32); mx=np.ones(d.shape,bool)
    for ax in(0,1):
        for k in(-1,1): mx&=d>=np.roll(d,k,ax)-.35
    ys,xs=np.nonzero(mx&(d>2)); 
    for i in np.argsort(d[ys,xs]):
        y,x,r=ys[i],xs[i],d[ys[i],xs[i]]; R=int(r); a,b,c,e=max(0,y-R),y+R+1,max(0,x-R),x+R+1
        yy,xx=np.ogrid[a:min(b,d.shape[0]),c:min(e,d.shape[1])]; q=(yy-y)**2+(xx-x)**2<=r*r; o[a:b,c:e][q]=r
    w=G(o,5)/np.maximum(G((o>0).astype(np.float32),5),.05); w=zoom(w,S,order=1); return w[:m.shape[0],:m.shape[1]]
def bone(m,X,Y,shaft=None,art=(),head=None,orig=None,wmax=60):
    d=DT(m)/S; w=np.clip(thick(m),4,wmax); n=np.clip(d/np.maximum(w,1),0,1)
    c=np.interp(n*.5,*SC); gy,gx=np.gradient(G(d,6)); c*=1+.55*np.clip(gx*S,-1,1)*.16*(1-n)
    if orig is not None:
        l=orig[...,:3].mean(-1); k=ss(3,9,d); a=np.maximum(G(k,40),.02); hp=l-G(l*k,40)/a; c+=np.clip(hp,-40,40)*k*.5
    sh=np.zeros(m.shape) if shaft is None else shaft(X,Y)*m
    c=c*(1-sh*(.34*ss(.36,.46,n)*(1-.45*ss(.5,1,n)))); c+=(247-c)*.5*sh*ss(.06,.12,n)*(1-ss(.26,.34,n))
    if head:
        hx,hy,r=head; q=np.hypot(X-hx,Y-hy); u=np.hypot(X-hx+.24*r,Y-hy+.36*r)/(1.36*r); hc=np.interp(u,[0,.48,.82,1],[0x8f,0x8a,0x9c,0xcf]); a=ss(.4,-.4,q-r); c=c*(1-a)+hc*a
        ang=np.degrees(np.arctan2(Y-hy,X-hx)); arc=ss(-150,-120,ang)*ss(20,-10,ang); band=lambda R,W:np.clip(W/2+.35-abs(q-R),0,1)
        c+=(0x7e-c)*band(r,1.6)*.9; c+=(237-c)*.45*arc*ss(r-7,r-4,q)*(q<r-.6); c+=(255-c)*.5*arc*band(r-5,2); c+=(0xa8-c)*.45*band(r-8,1)*(np.sin(np.radians(ang)*r/2.2)>0)
    for f in art:
        a=f(X,Y)*m; c+=(240-c)*.42*a*ss(.8,1.6,d)*(1-ss(4,7,d)); c+=(255-c)*.5*a*np.clip(1.2-abs(d-4),0,1); s=np.clip(.85-abs(d-9),0,1)*(np.sin((X+Y*.6)*1.5)>0); c+=(0xb8-c)*.4*a*s
    e=np.clip(1.5-d,0,1); return c*(1-e)+0x7e*e
def part(ms,k=3.2):
    """smooth the borders between fragments; returns the new masks and the union"""
    u=np.any(ms,0); u=binary_fill_holes(DT(~u)<1.6*S); u=DT(u)>1.6*S; u|=np.any(ms,0); f=[G(DT(~q).astype(np.float32),k*S) for q in ms]; i=np.argmin(f,0); u=G(u.astype(np.float32),1.5*S)>.5; return [u&(i==j) for j in range(len(ms))],u,f
def aa(m): return np.clip(G(m.astype(np.float32),.9)*1.0,0,1)
def save(p,c,a): 
    os.makedirs(os.path.dirname(p),exist_ok=True); c=c if c.ndim==3 else np.repeat(c[...,None],3,2); Image.fromarray(np.dstack([np.clip(c,0,255),np.clip(a,0,255)]).astype(np.uint8)).save(p)
def group(src,dst,frs,x0,y0,own=(),extra=(),**kw):
    """frs: [(mask file, [output names])]; own: [(i,j)] red line on fragment i along its border with j"""
    im=[rd(f'{src}/{n}.png') for n,_ in frs]; ms=[a[...,3]>4 for a in im]; h,wd=ms[0].shape; Y,X=np.mgrid[0:h,0:wd].astype(np.float32); X=X/S+x0; Y=Y/S+y0
    fade=np.max([a[...,3] for a in im],0)/255.
    if len(ms)>1: ms,u,_=part(ms)
    else: # close hairline gaps, soften pixel steps
        u=~(DT(DT(~ms[0])<1.5*S)<1.5*S); u=G((u|ms[0]).astype(np.float32),1.5*S)>.5; ms=[u]
    ori=np.max([a*(m[...,None]) for a,m in zip(im,ms)],0) if kw.pop('detail',1) else None
    fy,fx=kw.pop('fady',0),kw.pop('fadx',0); cut=kw.pop('cut',0); fd=(1-ss(*cut,Y)) if cut else fade.max(1)[:,None] if fy else fade.max(0)[None] if fx else 1.; u0=u; u=u.copy()
    for ax,on in((0,fy),(1,fx)): # a faded end is a crop, not an edge: carry the outline on
        if on:
            q=u if ax==0 else u.T; f=fade.max(1-ax); i=np.nonzero(q.any(1))[0]; a,b=i[0],i[-1]
            if f[a+8]<.5: q[:a+12]=q[a+12]
            if f[b-8]<.5: q[b-12:]=q[b-12]
    c0=bone(u,X,Y,orig=ori,**kw); du=DT(u)/S
    for i,(m,(_,names)) in enumerate(zip(ms,frs)):
        c=np.repeat(c0[...,None],3,2)
        o=[q for j,q in enumerate(ms) if j!=i]
        if o:
            b=np.min([DT(~q) for q in o],0)/S; e=np.clip(1.5-b,0,1)[...,None]; c=c*(1-e)+0x7e*e
        for a,j in own:
            if a==i:
                b=DT(~ms[j])/S; e=(.86*np.clip(2.9-b,0,1)*ss(.3,1.2,du))[...,None]; c=c*(1-e)+np.array([239,68,68])*e
        for n in names: save(f'{dst}/{n}.png',c,255*aa(m)*fd)
def metal(src,dst,names):
    for n in names:
        a=rd(f'{src}/{n}.png'); c=255*(a[...,:3]/255)**.62; save(f'{dst}/{n}.png',c,a[...,3])
V=lambda a,b,c,d:(lambda X,Y:ss(a,b,Y)*(1-ss(c,d,Y)))
H=lambda a,b:(lambda X,Y:ss(a,b,X))
def main(p):
    v=P+p+'/video/'; o=P+p+'-pfn/video/'
    if p in('femur','dcs'):
        A,B=(v+'x_ap',o+'x_ap'); K=dict(shaft=V(70,150,330,400),art=[lambda X,Y:ss(432,446,Y)]); J=dict(shaft=V(520,550,900,950),art=[lambda X,Y:1-ss(476,482,Y)])
        yield lambda:group(A,B,[('knee',['knee'])],-180,-190,cut=(500,552),**J)
        if p=='femur':
            yield lambda:group(A,B,[('proxS',['prox','proxS']),('distS',['dist','distS'])],-180,-190,own=[(1,0)],head=(101.5,-26.5,46),detail=0,**K)
            for r in(4,8,12,16,20,24):
                def f(r=r):
                    a=rd(f'{A}/prox_r{r}.png')[...,3]>4; xs=np.nonzero(a.any(0))[0].max()/S-180; group(A,B,[(f'prox_r{r}',[f'prox_r{r}']),('distS',[])],-180,-190,head=(xs-46,-26.5,46),**K)
                yield f
            yield lambda:metal(A,B,['nail','scrP','scrD','sleeves','jig'])
            yield lambda:group(v+'x_lat',o+'x_lat',[('prox',['prox']),('dist',['dist'])],-180,-190,own=[(1,0)],shaft=V(70,150,330,400))
        else:
            yield lambda:group(A,B,[('proxS',['prox','proxS']),('distLS',['distL','distLS']),('distMS',['distM','distMS'])],-180,-190,own=[(0,1),(0,2),(1,2)],head=(101.5,-26.5,46),**K)
            yield lambda:metal(A,B,['lag','plate','scrD','scrS'])
            yield lambda:group(v+'x_lat',o+'x_lat',[('prox',['prox']),('distL',['distL'])],-180,-190,own=[(0,1)],shaft=V(70,150,330,400),art=[lambda X,Y:ss(425,440,Y)])
    if p=='tbw':
        F,T=v+'x_fr',o+'x_fr'; F2,T2=v+'x_sd',o+'x_sd'; fem=dict(shaft=V(100,140,330,400),fady=1); tib=dict(shaft=V(520,560,900,950),art=[lambda X,Y:1-ss(476,482,Y)],fady=1)
        yield lambda:group(F,T,[('femur0',['femur0'])],-180,150,art=[lambda X,Y:ss(432,446,Y)],**fem)
        yield lambda:group(F,T,[('tibia',['tibia'])],-180,150,**tib)
        yield lambda:group(F,T,[('patU',['patU']),('patL',['patL'])],-180,150,own=[(1,0)],art=[lambda X,Y:1-ss(375,400,Y)])
        yield lambda:group(F2,T2,[('femur0',['femur0'])],-180,150,art=[lambda X,Y:np.maximum(ss(430,446,Y),ss(20,30,X)*ss(385,400,Y))],**fem)
        yield lambda:group(F2,T2,[('tibia',['tibia'])],-180,150,**tib)
        yield lambda:group(F2,T2,[('patUS',['patU','patUS']),('patLS',['patL','patLS'])],-180,150,own=[(1,0)],art=[lambda X,Y:1-ss(52,60,X)])
    if p=='olecranon':
        F,T=v+'x_bk',o+'x_bk'; F2,T2=v+'x_sd',o+'x_sd'
        yield lambda:group(F,T,[('hum',['hum'])],-180,-110)
        yield lambda:group(F,T,[('rad',['rad'])],-180,-110,shaft=V(90,130,900,950),fady=1)
        yield lambda:group(F,T,[('ulU',['ulU']),('ulL',['ulL'])],-180,-110,own=[(1,0)],shaft=V(70,130,900,950),fady=1,detail=0)
        yield lambda:group(F2,T2,[('hum',['hum'])],-130,-230,shaft=V(-300,-290,-100,-50),fady=1,head=(0,0,26))
        yield lambda:group(F2,T2,[('rad',['rad'])],-130,-230,shaft=H(80,120),art=[lambda X,Y:1-ss(36,42,X)],fadx=1)
        yield lambda:group(F2,T2,[('ulUS',['ulU','ulUS']),('ulLS',['ulL','ulLS'])],-130,-230,own=[(1,0)],shaft=H(60,125),art=[lambda X,Y:1-ss(33,38,np.hypot(X,Y))],fadx=1)
if __name__=='__main__':
    from multiprocessing import Pool
    j=len(list(main(sys.argv[1])))
    def run(i): list(main(sys.argv[1]))[i]()
    with Pool(int(os.environ.get('N',4))) as q: q.map(run,range(j),chunksize=1)
