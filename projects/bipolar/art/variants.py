# art/png -> video/lo (colour, 2.5x), video/grey (reel, bones/metal grey), video/xr (X-ray look)
from PIL import Image,ImageOps
import numpy as np,os
os.makedirs('video/xr',exist_ok=True)
def tint(im,f):
    a=np.asarray(im).astype(float); return Image.fromarray(np.dstack([np.clip(f(a[...,:3]/255),0,1)*255,a[...,3]]).astype('uint8'),'RGBA')
g=lambda c:(c@[.3,.59,.11])[...,None]*np.ones(3)
P={k[:-4]:Image.open('art/png/'+k).convert('RGBA') for k in os.listdir('art/png')}
P['cuptrial']=tint(P['cup'],lambda c:g(c)*[.35,.72,1.05])
for k,im in P.items():
    metal=k in('stem','ball','cup','cupcut','broach','cuptrial'); soft=k in('piriformis','rotators','nerve')
    im.resize((1395,1700),Image.LANCZOS).save(f'video/lo/{k}.png')
    (im if soft else tint(im,(lambda c:g(c)*(1.0 if metal else .80)))).resize((1953,2380),Image.LANCZOS).save(f'video/grey/{k}.png')
    if not soft: tint(im,(lambda c:.62+.38*g(c)) if metal else (lambda c:np.clip(g(c)-.12,0,1)**1.3*.72*np.array([.95,1,1.04]))).resize((837,1020),Image.LANCZOS).save(f'video/xr/{k}.png')
