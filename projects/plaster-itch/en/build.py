"""reel_bw.html + en/times.json -> video/reel_en.html (English text, phrase timing from the English voice)"""
import json,re,os
D=os.path.dirname(os.path.abspath(__file__));J=json.load(open(D+'/times.json'));T=J['t'];DUR=round(T[-1][1]+1.9,1);s=open(D+'/../video/reel_bw.html').read()
L=[("Itching inside","a plaster cast",0),("And they pushed","a PENCIL in!",1),("Don't do it","NEVER do this",1),("Why does","it itch?",0),("Less air","gets inside",0),("Sweat","gets trapped",0),("And dead skin","builds up",0),("Now push","a pencil in",0),("And it can","CUT the skin",1),("The wound stays","HIDDEN inside",1),("And it can get","INFECTED",1),("So what","should you do?",0),("Do these","3 easy things",0),("","One",0),("Hair dryer:","COOL air",0),("Hot air?","NEVER",1),("","Two",0),("Keep the cast","DRY",0),("Powder or oil?","NOT inside",1),("","Three",0),("If the itch","won't stop",0),("Ask your doctor","for medicine",0),("If the fingers","go NUMB",0),("Or turn","BLUE",0),("Or swell up","BADLY",1),("Pain keeps","GETTING WORSE",1),("Or the cast","SMELLS BAD",0),("Go to the","HOSPITAL now!",1),("Send this","to someone",0),("Who is","wearing a cast",0)]
L[2]=("This mistake:","NEVER do this",1)
C=[[a,b,x,y,'@R' if r else '@W'] for (a,b),(x,y,r) in zip(T,L)]
s,n=re.subn(r"const O=\.1,C=\[\[.*?\]\]\.map",lambda m:"const O=.1,C="+json.dumps(C).replace('"@R"','R').replace('"@W"','W')+".map",s,count=1,flags=re.S);assert n
H=["PENCIL IN A CAST? 😱","NEVER DO THIS ❌","WHY DOES IT ITCH?","WHAT THE PENCIL DOES","NOBODY SEES THE WOUND","INFECTION RISK","3 EASY THINGS ✅","<b>1</b>COOL AIR","<b>2</b>KEEP IT DRY","<b>3</b>ASK YOUR DOCTOR","5 DANGER SIGNS 🚨","HOSPITAL NOW 🏥","SEND IT TO SOMEONE 📩","FOLLOW @jawadsamejo"]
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
left=re.findall(r'[\u0600-\u06ff]+',s);assert not left,left
open(D+'/../video/reel_en.html','w').write(s);print('dur',DUR,'frames',round(DUR*30))
