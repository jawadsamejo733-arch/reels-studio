precision highp float; uniform vec4 R; uniform float S; uniform int LAYER; uniform float AA;
const vec3 C=vec3(364.,204.,-14.); const vec3 A=vec3(.76,-.638,-.12); // neck axis toward the head
const vec3 OP=vec3(318.,283.,0.); const vec3 ON=vec3(.786,-.619,0.);
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*ns(p)+.27*ns(p*2.1)+.15*ns(p*4.3)+.08*ns(p*8.7);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.y,-s*p.x+c*p.y,p.z);}
float femur(vec3 p){
 float d=cap(p,vec3(262,335,0),vec3(259,760,0),31.,29.);
 d=smin(d,cap(p*vec3(1,1,1.12),vec3(273,284,0),vec3(261,452,0),38.,29.),30.);
 d=smin(d,cap(vec3(p.xy,p.z*1.12),vec3(284,274,-2),C-A*20.,34.,27.),30.);
 d=smin(d,ell(rz(p-vec3(241,242,8),-.12),vec3(24,44,29)),18.);
 d=smin(d,ell(rz(p-vec3(249,213,12),.5),vec3(15,18,19)),12.);
 d=smax(d,-(ell(rz(p-vec3(277,222,24),.6),vec3(13,20,20))),14.);
 d=smin(d,cap(p,vec3(252,232,32),vec3(296,306,24),6.,7.),22.);
 d=smin(d,ell(rz(p-vec3(302,317,19),-.5),vec3(13,17,14)),16.);
 d=smin(d,cap(p,vec3(272,350,25),vec3(263,740,24),4.,4.),22.);
 float hd=length(p-C)-46.; d=smin(d,hd,7.);
 d=smax(d,-(length(p-C-46.*normalize(vec3(.86,.12,.5)))-6.),5.);
 return d;}
float jag(vec3 p){return 9.*(ns(p*.085)-.5)+5.*(ns(p*.24+7.)-.5)+3.*abs(fract(p.y*.045+p.z*.03)-.5);}
float frac(vec3 p){return dot(p-C,A)+43.+jag(p);}
float canal(vec3 p){return smin(cap(p,vec3(277,262,0),vec3(262,372,0),21.,17.),cap(p,vec3(262,372,0),vec3(259,760,0),17.,17.),10.);}
float pelvis(vec3 p){
 float d=length(p-C-vec3(23,-14,-12))-60.;
 d=smin(d,cap(p*vec3(1,1,1.7),vec3(396,150,-14),vec3(432,84,-14),40.,48.),34.);
 float b=ell(rz(p-vec3(452,36,-14),-.32),vec3(128,88,15)); d=smin(d,b,34.);
 d=smin(d,cap(p,vec3(300,-30,-14),vec3(560,-20,-6),13.,17.),20.);
 d=smax(d,-ell(rz(p-vec3(520,160,0),.35),vec3(44,30,90)),16.);
 float s=min(length(p-C)-50.5,cap(p,C,C+vec3(0,0,220),50.5,50.5));
 d=smax(d,-(dot(p-C,normalize(vec3(.76,-.638,.0)))+12.),5.);
 d=smin(d,cap(p,vec3(436,214,4),vec3(468,221,12),19.,5.),20.);
 d=smin(d,cap(p*vec3(1,1,1.2),vec3(424,250,-4),vec3(432,338,6),30.,21.),24.);
 d=smin(d,ell(rz(p-vec3(430,356,10),-.25),vec3(25,35,22)),16.);
 d=smin(d,cap(p,vec3(405,214,-36),vec3(600,262,-60),21.,15.),22.);
 d=smin(d,cap(p,vec3(438,374,2),vec3(600,312,-50),15.,12.),16.);
 d+=1.6*(fbm(p*.05)-.5);
 d=smax(d,-s,3.);
 return d;}
float poly8(vec2 p,float g){ vec2 v[8];
 v[0]=vec2(241.-g,268.);v[1]=vec2(250.-g,247.-g);v[2]=vec2(267.,239.-g);v[3]=vec2(306.+g,284.);v[4]=vec2(293.+g,320.);v[5]=vec2(280.+g,384.);v[6]=vec2(271.+g,462.);v[7]=vec2(254.-g,462.);
 float d=dot(p-v[0],p-v[0]),s=1.; vec2 vj=v[7];
 for(int i=0;i<8;i++){vec2 vi=v[i];vec2 e=vj-vi,w=p-vi;vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));
  bool c1=p.y>=vi.y,c2=p.y<vj.y,c3=e.x*w.y>e.y*w.x; if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s; vj=vi;}
 return s*sqrt(d);}
float stemBody(vec3 p,float g){float w=mix(13.,7.,smoothstep(250.,462.,p.y))+g*.6; vec2 q=vec2(poly8(p.xy,g)+4.,abs(p.z)-w+4.);return min(max(q.x,q.y),0.)+length(max(q,0.))-4.;}
float stem(vec3 p){float d=stemBody(p,0.);
 vec3 b=C-A*96.; float n=cap(p,b,C-A*24.,12.,8.6); d=smin(d,n,10.);
 d=min(d,cap(p,C-A*30.,C-A*4.,7.6,6.8)); 
 return d;}
float cup(vec3 p){vec3 q=p-C;float r=length(q);float d=r-46.; d=smax(d,-(dot(q,A)+17.),2.2);
 float hole=max(r-27.8,-1e3); d=max(d,-hole);
 vec3 ax=-A; float t=dot(q,ax); float rad=length(q-ax*t); d=smax(d,-(max(rad-(15.+max(t,0.)*.55),-t)),1.5); return d;}
float tube(float x,vec2 q,float x0,float x1,vec2 yy,float r0,float r1,float e){float t=clamp((x-x0)/(x1-x0),0.,1.);
 float r=mix(r0,r1,smoothstep(.08,.62,t))*(1.-.75*smoothstep(.86,1.,t)); vec2 c=vec2(mix(yy.x,yy.y,pow(t,e)),36.+24.*sin(3.14*t));
 float d=length((q-c)*vec2(1.,1.45))-r; return max(d*.62,max(x0-x,x-x1));}
float map(vec3 p){
 if(LAYER==0)return pelvis(p);
 if(LAYER==1)return max(femur(p),frac(p)+1.);
 if(LAYER==2)return max(femur(p),-frac(p)+1.);
 if(LAYER==3)return smax(femur(p),min(dot(p-OP,ON),p.x-274.),1.2);
 if(LAYER==4){float d=smax(femur(p),min(dot(p-OP,ON),p.x-274.),1.2);d=max(d,p.z-1.);return max(d,-canal(p));}
 if(LAYER==5)return stem(p);
 if(LAYER==6)return length(p-C)-27.4;
 if(LAYER==7)return cup(p);
 if(LAYER==8)return max(cup(p),p.z-C.z);
 if(LAYER==9){float d=stemBody(p,1.5); d+=.6*(.5+.5*sin((p.y+p.x*.2)*.72))*step(258.,p.y); d=smin(d,cap(p,vec3(262,250,0),vec3(262,206,0),7.,7.),5.);
  d=min(d,cap(p,vec3(262,200,0),vec3(262,92,0),10.,10.)); d=min(d,max(length(p.xz-vec2(262,0))-25.,abs(p.y-80.)-5.)); d=min(d,max(length(p.xz-vec2(262,0))-14.,abs(p.y-204.)-4.));return d;}
 if(LAYER==10)return tube(p.x,p.yz,250.,640.,vec2(213,108),4.2,25.,1.15)+.9*(ns(vec3(p.x*.03,(p.y+p.x*.25)*.55,p.z*.5))-.5);
 if(LAYER==11){float d=tube(p.x,p.yz,254.,474.,vec2(225,213),3.4,10.5,1.);d=min(d,tube(p.x,p.yz,256.,520.,vec2(238,237),4.,14.,1.));d=min(d,tube(p.x,p.yz,262.,452.,vec2(251,274),3.4,10.5,1.));
  return d+.9*(ns(vec3(p.x*.03,p.y*.55,p.z*.5))-.5);}
 float t=(p.y-90.)/670.,u=smoothstep(0.,.42,t); vec2 c=vec2(mix(512.,402.,1.-(1.-u)*(1.-u*.55))+7.*sin(p.y*.012),62.); return max((length(p.xz-c)-8.)*.72,154.-p.y);}
vec3 nor(vec3 p){vec2 e=vec2(.35,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=float(i)*5.;o+=(h-map(p+n*h))*s/h;s*=.72;}return clamp(1.-.28*o,.25,1.);}
vec3 env(vec3 r){ // studio: big softbox upper-left, strip right, dark floor
 float u=-r.y; vec3 c=mix(vec3(.05,.06,.075),vec3(.52,.56,.62),smoothstep(-.6,.9,u));
 c+=1.25*smoothstep(.62,.9,dot(r,normalize(vec3(-.55,-.62,.56)))); c+=.55*smoothstep(.12,.0,abs(r.x-.72))*smoothstep(-.7,.2,u)*step(0.,r.z+.4);
 c+=.25*smoothstep(.10,.0,abs(r.x+.86)); c*=mix(.45,1.,smoothstep(-.14,.06,u+.22*r.x)); return c;}
vec3 shade(vec3 p){
 vec3 n=nor(p),v=vec3(0,0,1),L=normalize(vec3(-.55,-.68,.62)),H=normalize(L+v); float a=ao(p,n);
 float df=max(dot(n,L),0.),fr=pow(1.-max(n.z,0.),3.);
 bool bone=LAYER<=4;
 if(bone){
  float d0=LAYER==0?-1e3:femur(p); vec3 b=vec3(.90,.80,.62); float g=fbm(p*.045),f=fbm(p*vec3(.5,.13,.5));
  b*=.86+.24*g; b=mix(b,vec3(.76,.60,.42),smoothstep(.52,.78,f)*.38); float sp=.16; float rough=26.;
  n=normalize(n+.10*(vec3(ns(p*.7),ns(p*.7+9.),ns(p*.7+21.))-.5));
  if(LAYER==0){float r=length(p-C); if(r<53.&&n.z>-.2){b=mix(vec3(.80,.88,.92),vec3(.93,.95,.95),g);sp=.5;rough=50.;} }
  if(LAYER==1||LAYER==2){float r=length(p-C); if(r>44.&&dot(p-C,A)>-24.+3.*ns(p*.1)&&d0>-1.5){b=mix(vec3(.82,.88,.90),vec3(.95,.96,.95),.4+.6*g);sp=.55;rough=60.;}}
  if(d0<-1.6&&LAYER>=1){ // cut / fractured surface
   float th=mix(3.6,10.5,smoothstep(300.,400.,p.y)); float t=fbm(p*.34);
   vec3 can=mix(vec3(.62,.30,.20),vec3(.93,.76,.55),smoothstep(.32,.62,t)); b=mix(vec3(.96,.91,.78),can,smoothstep(th-1.2,th+1.2,-d0)); sp=.1;
   if(LAYER==4&&p.z<.4){b=mix(vec3(.50,.20,.13),vec3(.78,.50,.34),smoothstep(.35,.7,t));a*=clamp(1.+p.z/26.,.35,1.);}
   if(LAYER<=2){b=mix(b,vec3(.62,.10,.09),.42*smoothstep(.35,.65,fbm(p*.12+3.)));} }
  df=max(dot(n,L),0.); float wr=max((dot(n,L)+.35)/1.35,0.);
  vec3 c=b*(vec3(1.06,1.0,.92)*wr*.98*mix(.55,1.,a)+vec3(.20,.24,.32)*a*(.55+.45*-n.y)); c+=b*vec3(.5,.22,.1)*.16*(1.-wr)*a;
  c+=sp*pow(max(dot(n,H),0.),rough)*a; c+=vec3(.35,.45,.6)*fr*.16*a; return c;}
 if(LAYER==10||LAYER==11){float tend=1.-smoothstep(276.,322.,p.x+16.*ns(vec3(1.,p.y*.7,p.z*.5))); float st=ns(vec3(p.x*.035,(p.y+p.x*(LAYER==10?.28:.03))*.85,p.z*.5));
  vec3 b=mix(mix(vec3(.42,.08,.07),vec3(.72,.25,.20),st),mix(vec3(.80,.78,.74),vec3(.98,.97,.94),st),tend);
  if(LAYER==11){}
  float w=max((dot(n,L)+.3)/1.3,0.);return b*(w*1.05*mix(.6,1.,a)+.2*a)+.35*pow(max(dot(n,H),0.),34.)+.1*fr;}
 if(LAYER==12){float st=ns(vec3((p.x+p.y*.35)*.9,p.y*.03,p.z*.9));vec3 b=mix(vec3(.80,.58,.12),vec3(1.,.90,.48),st);float w=max((dot(n,L)+.3)/1.3,0.);return b*(w*1.05+.2)+.35*pow(max(dot(n,H),0.),40.);}
 // metals
 float r=length(p-C); bool poly=(LAYER==7||LAYER==8)&&r<42.6;
 if(poly){vec3 b=vec3(.93,.94,.92);float w=max((dot(n,L)+.4)/1.4,0.);return b*(w*.86*mix(.6,1.,a)+.24*a)+.12*pow(max(dot(n,H),0.),30.);}
 bool porous=LAYER==5&&p.y>246.&&p.y<342.+3.*ns(p*.3)&&dot(p-(C-A*96.),A)<2.&&n.z<2.;
 if(porous){float g=fbm(p*.75);n=normalize(n+.75*(vec3(ns(p*1.2),ns(p*1.2+5.),ns(p*1.2+11.))-.5));n=normalize(n+vec3((p.x-268.)*.012,0,0));vec3 b=vec3(.54,.55,.57)*(.5+.9*g);return b*(max(dot(n,L),0.)*1.15+.3*a)+.28*pow(max(dot(n,H),0.),18.);}
 if(LAYER==5){float k=smoothstep(10.,-10.,dot(p-(C-A*96.),A))*smoothstep(246.,262.,p.y);n=normalize(n+k*vec3((p.x-264.)*.035,-.16+(p.y-400.)*.004,0));}
 if(LAYER==5||LAYER==9)n=normalize(n+vec3(0,.04,0)*(ns(vec3(p.x*.06,p.y*1.2,p.z))-.5));
 vec3 e=env(reflect(-v,n)); vec3 tint=LAYER==6?vec3(.86,.92,1.):LAYER==9?vec3(.74,.76,.80):vec3(.97,.98,1.);
 if(LAYER==8&&p.z>C.z-.6)e=vec3(.72,.75,.80)*(.85+.3*ns(vec3(p.x*.1,p.y*2.,0)));
 vec3 c=tint*(e*.95+.10+.16*df)*mix(.55,1.,a)+vec3(.6,.7,.85)*fr*.3; return c;}
void main(){vec4 o=vec4(0);int nA=int(AA);
 for(int i=0;i<4;i++){if(i>=nA*nA)break; vec2 j=nA==1?vec2(.5):vec2(mod(float(i),2.),floor(float(i)/2.))*.5+.25;
  vec2 f=vec2(gl_FragCoord.x-.5,R.w-gl_FragCoord.y-.5)+j; vec3 p=vec3(R.xy+f/S,130.); bool hit=false;
  for(int k=0;k<150;k++){float d=map(p);if(d<.06){hit=true;break;}p.z-=max(d*.72,.05);if(p.z<-120.)break;}
  if(hit){vec3 c=shade(p);c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.));c=pow(clamp(c,0.,1.),vec3(.88));o+=vec4(c,1);} }
 gl_FragColor=o/float(nA*nA);}
