# clean X-ray layers: light rim on bone, dark rim on metal -> <out>/<name>.png
import sys,os
from PIL import Image
import numpy as np
from scipy.ndimage import distance_transform_edt as D,label
src,out,sc=sys.argv[1],sys.argv[2],float(sys.argv[3]); os.makedirs(out,exist_ok=True)
METAL={'nail','scrP','scrD','sleeves','awl','stem','ball','cup','cupcut','broach','cuptrial','jig','lag','plate','scrS'}; SOFT={'piriformis','rotators','nerve'}
def fill(b,k): # close pin holes in the long bones
    a=b[...,3]
    if not k.startswith(('dist','prox')): return a
    L,n=label(a<128); z=np.bincount(L.ravel())
    for i in range(1,n+1):
        if z[i]<60*sc*sc:
            m=L==i; ix=D(a<250,return_distances=False,return_indices=True) if False else D(m,return_distances=False,return_indices=True); b[m]=b[ix[0][m],ix[1][m]]; b[m,3]=255
    return b[...,3]
for f in sorted(os.listdir(src)):
    k=f[:-4]; b=np.asarray(Image.open(f'{src}/{f}').convert('RGBA')).astype(float); al=fill(b,k)/255; c=b[...,:3]; d=D(al>.5)/sc
    m=k.rstrip('0123456789W') in METAL
    if m: e=np.clip((1.5-d)/.5,0,1); c=c*(1-e[...,None])+18*e[...,None]
    elif k in SOFT: e=np.clip((1.2-d)/.6,0,1); c=c*(1-.6*e[...,None])
    else:
        e=np.clip((2.4-d)/1.0,0,1)*(.55 if k in('pelvis','femur','talus','patella') else .85); c=c*(1-e[...,None])+205*e[...,None]
    Image.fromarray(np.dstack([np.clip(c,0,255),b[...,3]]).astype('uint8'),'RGBA').save(f'{out}/{f}')
