"""reel_bw.html + en/times.json -> video/reel_en.html (English text, phrase timing from the English voice)"""
import json,re,os
D=os.path.dirname(os.path.abspath(__file__));J=json.load(open(D+'/times.json'));T=J['t'];DUR=round(T[-1][1]+1.9,1);s=open(D+'/../video/reel_bw.html').read()
L=[("Itching inside","a plaster cast",0),("And they pushed","a PENCIL in!",1),("Don't do it","NEVER do this",1),("Why does","it itch?",0),("Less air","gets inside",0),("Sweat","gets trapped",0),("And dead skin","builds up",0),("Now push","a pencil in",0),("And it can","CUT the skin",1),("The wound stays","HIDDEN inside",1),("And it can get","INFECTED",1),("So what","should you do?",0),("Do these","3 easy things",0),("","One",0),("Hair dryer:","COOL air",0),("Hot air?","NEVER",1),("","Two",0),("Keep the cast","DRY",0),("Powder or oil?","NOT inside",1),("","Three",0),("If the itch","won't stop",0),("Ask your doctor","for medicine",0),("If the fingers","go NUMB",0),("Or turn","BLUE",0),("Or swell up","BADLY",1),("Pain keeps","GETTING WORSE",1),("Or the cast","SMELLS BAD",0),("Go to the","HOSPITAL now!",1),("Send this","to someone",0),("Who is","wearing a cast",0)]
L[2]=("This mistake:","NEVER do this",1)
C=[[a,b,x,y,'@R' if r else '@W'] for (a,b),(x,y,r) in zip(T,L)]
s,n=re.subn(r"const O=\.1,C=\[\[.*?\]\]\.map",lambda m:"const O=.1,C="+json.dumps(C).replace('"@R"','R').replace('"@W"','W')+".map",s,count=1,flags=re.S);assert n
H=["PENCIL IN A CAST? 😱","NEVER DO THIS ⚠️","WHY DOES IT ITCH?","WHAT THE PENCIL DOES","NOBODY SEES THE WOUND","INFECTION RISK","3 EASY THINGS ✅","<b>1</b>COOL AIR","<b>2</b>KEEP IT DRY","<b>3</b>ASK YOUR DOCTOR","5 DANGER SIGNS 🚨","HOSPITAL NOW 🏥","SEND IT TO SOMEONE 📩","FOLLOW @jawadsamejo"]
a=s.index('const H=[[');b=s.index(']];',a)+3;h=s[a:b];i=iter(H);h,n=re.subn(r"(,)'([^']*)'(,[A-Z]+,[A-Z]+,)\d+",lambda m:m[1]+json.dumps(next(i),ensure_ascii=False)+m[3]+'19',h);assert n==14,n
s=s[:a]+h+s[b:]
def r(x,y,k=1):
    global s
    assert s.count(x)>=k,x; s=s.replace(x,y)
r("['؟','؟']","['?','?']"); r('>؟</text>','>?</text>'); r('باہر: سب ٹھیک','OUTSIDE: OK'); r('اندر: زخم','INSIDE'); r('ایمرجنسی','EMERGENCY')
r('font-family="Noto Nastaliq Urdu" font-weight="700"','font-family="Inter,Arial" font-weight="900"',3); r("direction:rtl;font-family:'Noto Nastaliq Urdu';font-weight:700","font-family:Inter,Arial;font-weight:900;letter-spacing:-.2px")
r('font-size="17" fill="${q[3]}"','font-size="14" fill="${q[3]}"'); r('<text y="-108"','<text y="-109"')
r('#top div{line-height:1.95;padding:0 18px 5px','#top div{line-height:1.25;padding:9px 16px'); r('margin-left:9px','margin-right:9px'); r('#cap{top:446px;line-height:1.72}','#cap{top:456px;line-height:1.14}')
r("y[3].length>15?28:32","y[3].length>13?33:38"); r("100*t/51","100*t/%s"%DUR)
if 'rw' in J:   # rewind after the hook: later scenes play backwards under the overview line
    a0,m0,b0=[x+.1 for x in J['rw']]
    r("window.__seek=t=>{let h=scene(t);","""const RW={a:%.2f,m:%.2f,b:p(3)-.15,s:[[p(10)+1.3,p(10)+.1,'INFECTION RISK',R],[p(8)+1.1,p(7)+.1,'WHAT THE PENCIL DOES'],[p(21)+1,p(20),'<b>3</b>ASK YOUR DOCTOR'],[p(18)+.9,p(16)+.2,'<b>2</b>KEEP IT DRY'],[p(15)-.1,p(13)+.3,'<b>1</b>COOL AIR']]};
const rewFX=(t,u)=>N(0,5).map(i=>`<rect y="${((i*137+t*-900)%%640+640)%%640}" width="360" height="${2+3*rnd(i)}" fill="#fff" opacity=".16"/>`).join('')+(u<.12?`<rect width="360" height="640" fill="#fff" opacity="${.55*(1-u/.12)}"/>`:'')+g(180,436,1,0,N(0,3).map(i=>`<path d="M${i*24-20} -11L${i*24-38} 0L${i*24-20} 11Z" fill="${R}" stroke="#000" stroke-width="2" opacity="${.35+.65*(((2-i)+Math.floor(t*9))%%3==0)}"/>`).join(''));
window.__seek=t=>{const inR=t>=RW.a&&t<RW.b,ru=inR?(t-RW.a)/(RW.b-RW.a)*RW.s.length:0,ri=Math.floor(ru),rs=RW.s[ri];let h=inR?scene(L(rs[0],rs[1],io(ru-ri)))+rewFX(t,ru-ri):scene(t);"""%(a0,m0))
    r("k++;const q=H[k],e=E('c');","k++;let q=H[k];const e=E('c');if(inR){k='r'+ri;q=[RW.a+ri*(RW.b-RW.a)/RW.s.length,rs[2],rs[3]||W,W,19]}")
    r("const y=C.find(","const y=inR?(t<RW.m?[RW.a,0,'What really happens','INSIDE',W]:[RW.m,0,'And 3 safe ways','to STOP the itch',W]):C.find(")
left=re.findall(r'[\u0600-\u06ff]+',s);assert not left,left
open(D+'/../video/reel_en.html','w').write(s);print('dur',DUR,'frames',round(DUR*30))
