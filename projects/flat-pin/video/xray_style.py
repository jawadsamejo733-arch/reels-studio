"""render.html -> render_bw.html, hook.html -> hook_bw.html : black X-ray look, red as the only accent."""
import re, colorsys
def conv(r,g,b):
    h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255); h*=360
    if (h<12 or h>345) and s>.45 and l>.3: return None          # keep reds
    y=int(.3*r+.59*g+.11*b); return max(0,min(255,int((y-128)*1.12+124)))
def grey(s):
    def hx(m):
        v=m.group(1); v=''.join(c*2 for c in v) if len(v)==3 else v
        y=conv(*[int(v[i:i+2],16) for i in (0,2,4)]); return m.group(0) if y is None else '#%02x%02x%02x'%(y,y,y)
    def ra(m):
        y=conv(*map(int,m.group(1,2,3))); return m.group(0) if y is None else f'rgba({y},{y},{y},{m.group(4)})'
    s=re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])',hx,s)
    return re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)',ra,s)
def one(s,a,b,n=1):
    assert s.count(a)==n,(a,s.count(a)); return s.replace(a,b)
def grad(s,i,cols):
    m=re.search(r'(<(linear|radial)Gradient id="%s"[^>]*>)(.*?)(</\2Gradient>)'%i,s,re.S); assert m,i
    it=iter(cols); body=re.sub(r'stop-color="[^"]*"',lambda _:'stop-color="%s"'%next(it),m.group(3))
    return s[:m.start(3)]+body+s[m.end(3):]
s=open('render.html').read()
# metal/holes/pins in the fluoroscopy views follow X-ray convention: metal white, air black
HOLE='#2b2b2b'; PIN='fill="#ffffff" stroke="#000" stroke-width="1.6"'
s=grey(s)
G={'bgOR':['#000','#0b0b0b','#000'],'bgTeal':['#000','#0d0d0d','#000'],'bgSplit':['#000','#0a0a0a'],'bgSuccess':['#000','#0b0b0b','#000'],
 'bgRad':['#1a0004','#3d0009','#120003'],'fluoroScreen':['#1c1c1c','#0c0c0c','#000'],'boneOuter':['#a6a6a6','#6d6d6d','#8f8f8f'],
 'nailMetal':['#d9d9d9','#ffffff','#f4f4f4','#cfcfcf'],'hazardGrad':['#ff4a5a','#d5001c'],'cortexCream':['#efefef','#bdbdbd'],
 'marrowBrown':['#4a4a4a','#303030'],'softTissue':['#262626','#141414'],'monitorMetal':['#8a8a8a','#4a4a4a','#222'],'drapeGrad':['#3a3a3a','#1c1c1c']}
for k,v in G.items(): s=grad(s,k,v)
s=re.sub(r'<(circle|ellipse)([^>]*?(?:cx="(?:155|211)" cy="199" r="13\.5"|id="splitHole[12]")[^>]*?)fill="#[0-9a-f]+"',lambda m:f'<{m[1]}{m[2]}fill="{HOLE}"',s)
s=re.sub(r'(id="fluoroPinShaft"[^>]*?)fill="[^"]*"',lambda m:m[1]+PIN,s); s=re.sub(r'(id="fluoroPinTip"[^>]*?)fill="[^"]*"',lambda m:m[1]+PIN,s)
s=re.sub(r'(id="fluoroTipDot"[^>]*?)stroke="[^"]*" stroke-width="2"',r'\1stroke="#ff2a3d" stroke-width="2.6"',s)
s=re.sub(r'(<circle cx="212" cy="192" r="18" )fill="[^"]*" stroke="[^"]*"',r'\1fill="%s" stroke="#fff"'%HOLE,s)
s=re.sub(r'(<circle cx="212" cy="192" r="6" )fill="[^"]*" stroke="[^"]*"',r'\1fill="#fff" stroke="#ff2a3d"',s)
s=re.sub(r'(id="holeGlow"[^>]*?)stroke="[^"]*"',r'\1stroke="#ff2a3d"',s)
s=re.sub(r'(<circle cx="211" cy="199" r="4\.5" )fill="[^"]*" stroke="[^"]*"',r'\1fill="#fff" stroke="#ff2a3d"',s)
s=re.sub(r'(<circle cx="211" cy="199" r="19"[^>]*?)stroke="[^"]*"',r'\1stroke="#ff2a3d"',s)
s=re.sub(r'(<circle cx="180" cy="442" r="24" )fill="[^"]*"',r'\1fill="#ffffff"',s)
s=re.sub(r'(<path d="M 34 388 Q 180 374 326 388 L[^>]*?)fill="[^"]*"',r'\1fill="#1b1b1b"',s)
s=re.sub(r'(<rect x="34" y="418" width="292" height="24" )fill="[^"]*"',r'\1fill="#ffffff"',s)
s=re.sub(r'(<text x="50" y="434" )fill="[^"]*"',r'\1fill="#111"',s)
s=re.sub(r'(id="peckArrow(?:Down|Up)".*?stroke=)"[^"]*"',r'\1"#ff2a3d"',s,flags=re.S)
open('render_bw.html','w').write(s)

h=open('hook.html').read()
h=one(h,"$('bull').setAttribute('fill',g?'#10b981':'#ef4444')","$('bull').setAttribute('fill',g?'#ffffff':'#ef4444')")
h=one(h,'fill="none" stroke="#10b981"','fill="none" stroke="#ff2a3d" style="filter:drop-shadow(0 0 9px #ff2a3d)"')
h=grad(h,'scr',['#262626','#101010','#000']); h=grad(h,'nail',['#bdbdbd','#ffffff','#f2f2f2','#b5b5b5']); h=grad(h,'st',['#8a8a8a','#fff','#f0f0f0','#6a6a6a'])
h=one(h,'fill="#76808d"/>','''fill="#858585"/><path d="M-60 175Q180 160 420 185V478Q180 500 -60 485Z" filter="url(#tr)" opacity=".75"/>
<path d="M-60 175Q180 160 420 185M-60 485Q180 500 420 478" fill="none" stroke="#e6e6e6" stroke-width="9" opacity=".85" filter="url(#bl)"/>''')
h=one(h,'<radialGradient id="scr"','''<filter id="bl"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="tr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035 .16" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .1  2.6 0 0 0 -1"/><feComposite operator="in" in2="SourceGraphic"/></filter>
<radialGradient id="scr"''')
h=one(h,'fill="#64748b" opacity=".4"','fill="#fff" opacity=".6"')
h=one(h,'r="80" fill="#d7dee6" stroke="#0f172a"','r="80" fill="#1f1f1f" stroke="#050505"')
h=one(h,'<g id="cross" stroke="#22d3ee"','<g id="cross" stroke="#cfcfcf"')
h=h.replace('stroke="#334155" stroke-width="1"','stroke="#000" stroke-width="2.5"')
h=one(h,'stroke="#fbbf24"','stroke="#ff2a3d"')
h=one(h,'<rect x="118" y="500"','<rect x="118" y="478"'); h=one(h,'y="537"','y="515"'); h=one(h,'y="555"','y="533"'); h=one(h,'fill="#0f172a" fill-opacity','fill="#000" fill-opacity')
h=one(h,'<g id="cnt">','<text x="34" y="516" font-size="34" font-weight="800" fill="#eee" opacity=".9">R</text><g id="cnt">')
h=one(h,'top:44px','top:90px')
h=one(h,"34,'#0f172a','#fff'","34,'#ffffff','#1a0508'"); h=one(h,"26,'#3ddc84','#06281a'","26,'#ffb53a','#1a0508'")
h=one(h,'background:#050b14','background:#000'); h=h.replace('rgba(8,18,31,.55)','rgba(0,0,0,.55)')
open('hook_bw.html','w').write(h)
