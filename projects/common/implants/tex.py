"""X-ray bone textures: shaft.jpg (long bone lying flat), cort.jpg (dense), spong.jpg (trabecular)"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
r=np.random.default_rng(7);S=3
def n(h,w,s):x=gf(r.standard_normal((h,w)),s);return x/x.std()
def save(f,a):Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(f,quality=92)
h,w=112*S,420*S;y=(np.arange(h)/S-56)[:,None]/56;t=lambda R:np.sqrt(np.maximum(R*R-y*y,0));ri=.66+.02*n(1,w,40)
m=2*(t(1.0)-np.sqrt(np.maximum(ri**2-y*y,0)))*1.25+.5*np.sqrt(np.maximum(ri**2-y*y,0))*(1+.12*n(h,w,(2,7))+.06*n(h,w,1.2))
save('shaft.jpg',(1-np.exp(-.62*gf(m,1.2)))*(1+.02*n(h,w,1))+.02)
h=w=420*S;save('cort.jpg',.56+.03*n(h,w,(2,26))+.018*n(h,w,1.1))
a=np.zeros((h,w))
for s in ((9,9),(7,14),(15,7)):a=np.maximum(a,np.exp(-(n(h,w,s)/.2)**2)*(.75+.2*n(h,w,20)))
save('spong.jpg',.2+.44*gf(a,1.6)+.02*n(h,w,1.2)+.02*n(h,w,40))
