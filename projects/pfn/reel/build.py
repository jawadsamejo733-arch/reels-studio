import re,json,colorsys,difflib
h=open('video/render.html').read()
def R(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:90]); h=h.replace(a,b)
def conv(r,g,b):
    H,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255); H*=360
    if (H<12 or H>345) and s>.45 and l>.3: return None
    return int(.3*r+.59*g+.11*b)
def hx(m):
    v=m[1]; v=''.join(c*2 for c in v) if len(v)==3 else v; y=conv(*[int(v[i:i+2],16) for i in (0,2,4)])
    return m[0] if y is None else '#%02x%02x%02x'%(y,y,y)
def ra(m):
    y=conv(int(m[1]),int(m[2]),int(m[3])); return m[0] if y is None else f'rgba({y},{y},{y},{m[4]})'
h=re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])',hx,h); h=re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)',ra,h)
def grad(i,cols):
    global h
    m=re.search(r'(<(linear|radial)Gradient id="%s"[^>]*>)(.*?)(</\2Gradient>)'%i,h,re.S); it=iter(cols)
    h=h[:m.start(3)]+re.sub(r'stop-color="[^"]*"',lambda _:'stop-color="%s"'%next(it),m[3])+h[m.end(3):]
grad('shaftSculpt',['#d8d8d8','#b9b9b9','#8b8b8b','#6d6d6d','#8b8b8b','#b9b9b9','#d8d8d8'])
grad('headSphere',['#8f8f8f','#8a8a8a','#9c9c9c','#cfcfcf']); grad('canalGrad',['#000','#111','#000'])
grad('titanium',['#cfcfcf','#ffffff','#f4f4f4','#bdbdbd']); grad('carbonJig',['#3a3a3a','#5c5c5c','#2c2c2c'])
m=re.search(r'<g id="proxFragment".*?<path d="(.*?)"',h,re.S)[1]
h=h.replace('<clipPath id="panelClip">','<clipPath id="boneClip"><path d="%s"/></clipPath><clipPath id="panelClip">'%m)
i=h.index('stroke-linecap="round" opacity="0.28" transform="rotate(-15.2,258,264)">'); a=h.rindex('<g ',0,i); e=h.index('</g>',i)+4
h=h[:a]+'<g clip-path="url(#boneClip)">'+h[a:e]+'</g>'+h[e:]
i=h.index('M 221 200 C 228 186'); h=h[:i]+h[i:].replace('opacity="0.65"','opacity="0.2"',1)
i=h.index('id="softEnvelope"'); h=h[:i]+re.sub(r'stroke="[^"]*"','stroke="none"',h[i:],count=1)
# longer shaft so the vertical frame is filled
R('<g id="distalShaft">','<g id="distalShaft"><rect x="224" y="466" width="68" height="400" fill="url(#shaftSculpt)" stroke="#8a8a8a" stroke-width="2"/><rect x="238" y="466" width="40" height="400" fill="url(#canalGrad)"/>')
R('<g id="layerMainSurg" clip-path="url(#panelClip)">','<g id="layerMainSurg">')
R('<g clip-path="url(#clipLatFluoro)">','<g id="latG" clip-path="url(#clipLatFluoro)">')
R('<script src="sync.js"></script>','<script>window.__cs=Array(12).fill(0);window.__cue={};</script>'); R('  playing=false;','  playing=false; window.__R=render;'); R('__seek(0);\n',';\n')
css='''<style>
html,body{background:#000!important;width:360px;height:640px;overflow:hidden!important}.app{position:fixed;left:-4000px;top:0;width:1400px}
.exit-clean{display:none!important}
#layerMainSurg text,#layerMainSurg rect[rx="10"][fill^="rgba"],#layerMainSurg rect[rx="12"][fill^="rgba"],#layerMainSurg rect[rx="18"],#layerMainSurg rect[rx="6"][fill^="rgba"],#anatomyLabels,#telemetryHud,#incisionOverlay,#ccdOverlay,#tadBox,#latG text{display:none}
#wrongEntryDot text{display:inline!important}
#v{position:absolute;inset:0;width:360px;height:640px;overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#1d1d1d,#070707 62%,#000);font-family:Inter,sans-serif}
#v>*{position:absolute}#cam{inset:0;width:360px;height:640px}
#fade{left:0;right:0;bottom:0;height:215px;background:linear-gradient(transparent,rgba(0,0,0,.88) 45%,#000)}#top{left:0;right:0;top:0;height:170px;background:linear-gradient(#000 25%,rgba(0,0,0,.6) 65%,transparent)}
#red{inset:0;background:radial-gradient(ellipse at 50% 46%,transparent 30%,rgba(255,20,45,.75) 105%);opacity:0}
#chip{left:0;right:0;top:92px;display:flex;justify-content:center}#chip div{display:flex;align-items:center;gap:10px;font-weight:900;letter-spacing:-.02em;padding:9px 16px;border-radius:15px;border:3px solid #120305;box-shadow:0 8px 24px rgba(0,0,0,.7);white-space:nowrap}
#chip b{display:inline-flex;width:34px;height:34px;border-radius:99px;background:#ff2a3d;color:#fff;align-items:center;justify-content:center;font-size:21px;margin:-4px 0 -4px -5px}
#cap{text-wrap:balance;left:14px;right:14px;top:468px;text-align:center;font-weight:800;font-size:22px;line-height:1.18;color:#fff;letter-spacing:-.01em;text-shadow:0 0 6px #000,0 2px 3px #000}#cap i{font-style:normal;color:#ff4a5c}
#num{left:0;right:0;top:398px;text-align:center;font-weight:900;font-size:44px;color:#fff;letter-spacing:-.03em;text-shadow:0 0 12px #000,0 0 5px #000}#num small{font-size:16px;font-weight:800;letter-spacing:.04em;opacity:.85;margin-right:9px;vertical-align:9px}
#lat{right:14px;top:330px;width:150px;border:2px solid #777;border-radius:10px;overflow:hidden;background:#000;opacity:0}#lat svg{display:block;width:150px;height:44px;background:#1b1b1b}#lat p{font:800 9px Inter;color:#ddd;padding:3px 7px;letter-spacing:.06em}
#rec{left:44px;right:44px;top:286px}#rec div{font-weight:900;font-size:24px;color:#fff;background:rgba(0,0,0,.78);border:2px solid #fff;border-radius:13px;padding:8px 14px;margin-bottom:9px;letter-spacing:-.02em}#rec span{color:#ff2a3d;margin-right:10px}
#bar{left:20px;right:20px;top:74px;display:flex;gap:5px}#bar u{flex:1;height:4px;border-radius:9px;background:rgba(255,255,255,.22);overflow:hidden}#bar u s{display:block;height:100%;background:#ff2a3d}
#foot{bottom:14px;left:50%;transform:translateX(-50%);font:600 10.5px Inter;color:rgba(241,241,241,.8);white-space:nowrap}
</style></head>'''
R('</head>',css)
T=open('reel/script.txt').read().split(); W=json.load(open('reel/words.json')); n=lambda s:re.sub(r'\W','',s.lower())
t=[None]*len(T)
for a,b,k in difflib.SequenceMatcher(None,[n(w) for w in T],[n(w[0]) for w in W],False).get_matching_blocks():
    for j in range(k): t[a+j]=(W[b+j][1],W[b+j][2])
import numpy as np
ok=[i for i in range(len(T)) if t[i]]; S=np.interp(range(len(T)),ok,[t[i][0] for i in ok]); E=np.interp(range(len(T)),ok,[t[i][1] for i in ok])
RED={'cutout','cut','out','mistake','never','varus','not','lateral','no','hammering','twentyfive','five_'}
CH=[];c=[]
for i,w in enumerate(T):
    c.append(i); L=len(' '.join(T[j] for j in c))
    if w[-1] in '.:' or (w[-1]==',' and L>9) or (L>25 and not any(T[j][-1] in '.,:' for j in range(i+1,min(i+3,len(T))))): CH.append(c);c=[]
caps=[[round(float(S[c[0]]),2),round(float(E[c[-1]]),2),' '.join(f'<i>{T[j]}</i>' if n(T[j]) in RED and not(n(T[j])=='out' and n(T[j-1])!='cut') else T[j] for j in c)] for c in CH]
for q in range(len(caps)-1): caps[q][1]=round(min(caps[q+1][0],caps[q][1]+.45),2)
print('\n'.join(f'{a} {b} {x}' for a,b,x in caps))
body='''<div id="v"><svg id="cam"><g id="shake"><use href="#layerMainSurg"/><g id="burst" opacity="0"><circle r="15" fill="none" stroke="#ff2a3d" stroke-width="3"/><circle r="5" fill="#ff2a3d" opacity=".85"/></g></g></svg>
<div id="red"></div><div id="top"></div><div id="fade"></div><div id="bar"></div><div id="chip"><div id="c"></div></div><div id="lat"><p>LATERAL VIEW</p><svg viewBox="634 388 260 76"><use href="#latG"/></svg></div>
<div id="num"></div><div id="rec"><div><span>✓</span>Reduce well</div><div><span>✓</span>Enter right</div><div><span>✓</span>TAD under 25 mm</div></div><div id="cap"></div><div id="foot">@jawadsamejo · Illustration, educational only</div></div>
<script>const CAPS=%s;
const $=i=>document.getElementById(i),cl=x=>Math.max(0,Math.min(1,x)),io=x=>{x=cl(x);return x*x*(3-2*x)},bk=x=>{x=cl(x);return 1+2.9*(x-1)**3+1.9*(x-1)**2},L=(a,b,u)=>a+(b-a)*u;
$('bar').innerHTML='<u><s></s></u>'.repeat(6);
// [voice s, code s]; pairs with equal voice time are hard step changes
const M=[[0,293.9],[4.9,293.9],[8.4,57],[8.41,56],[11.1,56],[14.8,78.6],[18.35,85.9],[18.35,112],[23.5,115.1],[23.8,115.4],[25.95,116.8],[26.75,139.3],[26.88,140],[26.88,145.1],[27.1,145.3],[28.35,164.9],[28.35,171.36],[30.2,194.6],[31.35,195.2],[31.35,204],[32.3,204.34],[35.3,228.5],[40.85,232.8],[40.85,238],[41.8,238.3],[42.9,247],[43.6,250],[44.7,256],[44.85,257.5],[45.7,259],[47,265],[47.3,265.3],[47.3,268],[48,268.3],[49.3,279.7],[50.05,291.4],[50.35,292.4],[50.35,302],[60,302.6]];
const warp=t=>{let i=1;while(i<M.length-1&&t>=M[i][0])i++;const[a,b]=M[i-1],[c,d]=M[i];return b+(d-b)*(t-a)/(c-a||1)};
// camera [t, cx, cy, zoom]
const C=[[0,338,205,1.5],[.6,345,200,1.75],[1.8,345,196,1.95],[4.8,338,200,1.8],[6,262,265,1.0],[9,262,250,1.12],[15,288,245,1.2],[18.3,290,245,1.24],[19.6,262,220,1.75],[23.4,258,215,1.95],[25.9,262,225,1.7],[26.9,262,235,1.5],[28.3,262,250,1.4],[28.9,245,235,1.08],[31.3,245,260,1.12],[32.4,275,250,1.18],[35.3,325,222,1.55],[40.8,330,215,1.7],[41.9,265,250,1.18],[44.7,280,250,1.3],[47.2,290,262,1.5],[48.1,245,335,1.3],[50.3,255,345,1.5],[51.2,300,235,1.02],[60,300,232,1.1]];
const cam=t=>{let i=1;while(i<C.length-1&&t>=C[i][0])i++;const a=C[i-1],b=C[i],u=io((t-a[0])/(b[0]-a[0]));return[1,2,3].map(k=>L(a[k],b[k],u))};
const A='#ffb53a',D='#120305',H=[[0,'This screw CUT OUT 😳',25,'#ff2a3d','#fff'],[1.88,'The mistake came earlier',23,'#fff',D],[4.9,'PFN done right: 6 steps',23,A,D],[9.08,'<b>1</b>Reduce first',26,'#fff',D],[15.3,'Never accept VARUS',25,'#ff2a3d','#fff'],[18.48,'<b>2</b>Entry point',26,'#fff',D],[23.56,'Too lateral = varus',25,'#ff2a3d','#fff'],[25.96,'<b>3</b>Ream, then nail',25,'#fff',D],[30.4,'No hammering!',26,'#ff2a3d','#fff'],[31.42,'<b>4</b>Guide wire',26,'#fff',D],[35.52,'Tip-Apex Distance',25,A,D],[40.96,'<b>5</b>Pin, then lag screw',23,'#fff',D],[44.84,'Release the traction!',24,A,D],[47.34,'<b>6</b>Lock both cortices',23,'#fff',D],[50.46,'Remember these 3',25,A,D],[53.54,'Save it for your next case 🔖',20,A,D],[55.82,'Send it to a resident 📩',22,A,D]];
const STEP=[9.08,18.48,25.96,31.42,40.96,47.34,50.4];
window.__seek=t=>{__R(warp(t),t);
 // --- cut-out hook: the head falls into varus around the fixed screw
 const hook=t<5.3; let rot=0;
 if(hook){rot=L(5,21,io((t-.3)/.42))+1.2*Math.exp(-Math.max(0,t-.72)*7)*Math.sin((t-.72)*45)*(t>.72)+.35*Math.max(0,t-.8);rot*=1-io((t-4.8)/.45);
  $('arPinSlide').setAttribute('opacity',0);$('aimingJigGroup').setAttribute('opacity',cl((t-4.8)/.4)*.78);}
 const bump=(a,b)=>io((t-a)/.35)*(1-io((t-b)/.3)); const v1=bump(15.4,17.35),v2=bump(24.6,25.75); rot+=15*v1+13*v2;
 if(rot>.01)$('proxFragment').setAttribute('transform',`rotate(${rot},260,260)`);
 $('fractureLine').setAttribute('opacity',hook||v1>.05||v2>.05?0:(t>50.35?.9:.8));
 if(t>14.8&&t<18.35&&v1<.05)$('fractureLine').setAttribute('stroke','#ffffff');
 const hit=t>.6?Math.exp(-(t-.6)*5):0; $('burst').setAttribute('opacity',hook?cl((t-.55)/.1)*(1-io((t-4.7)/.3)):0);
 $('burst').setAttribute('transform',`translate(${258+172*Math.cos(38.7*Math.PI/180)},${264-172*Math.sin(38.7*Math.PI/180)}) scale(${1+.18*Math.sin(t*6)+hit*1.3})`);
 $('red').style.opacity=Math.max(hook&&t>.55?.85*Math.exp(-(t-.6)*1.3)+.22*(1-io((t-4.6)/.4)):0,.6*v1,.6*v2);
 let[cx,cy,z]=cam(t); z*=1+.05*hit; const sh=hit*6; $('cam').setAttribute('viewBox',`${cx-180/z+sh*Math.sin(t*70)/z} ${cy-300/z+sh*Math.cos(t*61)/z} ${360/z} ${640/z}`);
 // --- text
 let k=0;while(k<H.length-1&&t>=H[k+1][0])k++;const c=H[k],e=$('c');if(e.dataset.k!=k){e.dataset.k=k;e.innerHTML=c[1];}
 e.style.cssText=`font-size:${c[2]}px;background:${c[3]};color:${c[4]};transform:scale(${c[0]?.7+.3*bk((t-c[0])/.2):1})`;
 const s=CAPS.find(c=>t>=c[0]&&t<c[1]);$('cap').innerHTML=s?s[2]:'';
 [...$('bar').children].forEach((u,i)=>u.firstChild.style.width=100*cl((t-STEP[i])/(STEP[i+1]-STEP[i]))+'%%');$('bar').style.opacity=t<8.9?0:1;
 $('lat').style.opacity=cl((t-34.3)/.2)*(1-cl((t-40.7)/.15));$('lat').style.display=t>34&&t<41?'':'none';
 const tad=$('tadReadout').textContent.match(/= (\\d+)/),gap=$('gapText').textContent.match(/([\\d.]+) mm/);
 const n4=t>32.9&&t<40.85,n5=t>44.85&&t<47.3;$('num').innerHTML=n4?`<small>TAD</small><span style="color:${+tad[1]<25?'#fff':'#ff4a5c'}">${tad[1]} mm${+tad[1]<25?' ✓':''}</span>`:n5?`<small>GAP</small>${gap[1]} mm${+gap[1]<.3?' ✓':''}`:'';
 $('num').style.transform=`scale(${1+.18*Math.exp(-Math.max(0,t-36.9)*5)*(t>36.9&&n4)})`;
 $('rec').style.display=t>50.4?'':'none';[50.46,51.64,52.56].forEach((q,i)=>{const d=$('rec').children[i];d.style.opacity=cl((t-q)/.15);d.style.transform=`translateY(${14*(1-io((t-q)/.25))}px)`;});
};__seek(0);</script></body>'''%json.dumps(caps)
R('</body>',body)
open('video/reel.html','w').write(h)
