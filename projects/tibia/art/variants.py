# art/{ap,lat}/*.png -> video/lo_{ap,lat} (colour), video/grey_{ap,lat} (reel)
from PIL import Image
import numpy as np,os
g=lambda c:(c@[.3,.59,.11])[...,None]*np.ones(3)
def tint(im,f):
    a=np.asarray(im).astype(float); return Image.fromarray(np.dstack([np.clip(f(a[...,:3]/255),0,1)*255,a[...,3]]).astype('uint8'),'RGBA')
for v in('ap','lat'):
    for d in('lo','grey'): os.makedirs(f'video/{d}_{v}',exist_ok=True)
    for f in os.listdir('art/'+v):
        im=Image.open(f'art/{v}/{f}').convert('RGBA'); metal=f[:-4] in('nail','jig','scrP','scrD','sleeves','awl')
        im.resize((1260,3115),Image.LANCZOS).save(f'video/lo_{v}/{f}'); tint(im,lambda c:g(c)*(1. if metal else .8)).resize((1440,3560),Image.LANCZOS).save(f'video/grey_{v}/{f}')
