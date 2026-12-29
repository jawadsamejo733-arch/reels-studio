precision highp float; uniform vec4 R; uniform float S,AA,FY; uniform int LAYER,VIEW;
// right tibia. x: + medial (viewer right from the front), y: down, z: + anterior. 1.72 units = 1 mm. VIEW 1 = from the medial side (anterior on the left)
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*ns(p)+.27*ns(p*2.1)+.15*ns(p*4.3)+.08*ns(p*8.7);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float wx(float y){return 65.-21.*ss(14.,66.,y)-16.*ss(50.,150.,y)-6.*ss(130.,300.,y)+7.*ss(470.,545.,y)+13.*ss(535.,602.,y);}
float wz(float y){return 45.-8.*ss(20.,80.,y)-10.*ss(70.,190.,y)-4.*ss(200.,430.,y)+4.*ss(480.,545.,y)+6.*ss(540.,602.,y);}
float zc(float y){return -10.*(1.-ss(10.,140.,y));}
float tibia(vec3 p){
 float w=wx(p.y),d=wz(p.y); vec2 q=vec2(p.x,p.z-zc(p.y)); float th=atan(q.x,q.y); float tri=.13*ss(60.,170.,p.y)*(1.-ss(470.,560.,p.y));
 float k=length(q/vec2(w,d))/(1.+tri*cos(3.*th)); float e=(k-1.)*min(w,d)*.78;
 float notch=smoothstep(12.,0.,abs(p.x))*smoothstep(-20.,-56.,p.z)*12.*(1.-ss(10.,50.,p.y)); e+=notch;
 float top=-p.y+2.5*exp(-pow((abs(p.x)-34.)/17.,2.))*exp(-pow((p.z+8.)/24.,2.)); float r=smax(e,top,9.);
 r=smax(r,p.y-602.+3.*(1.-pow(p.x/34.,2.)),7.);
 r=smin(r,min(cap(p,vec3(8,4,-8),vec3(6,-7,-10),7.,2.5),cap(p,vec3(-8,4,-10),vec3(-7,-6,-12),7.,2.5)),7.);
 r=smin(r,ell(p-vec3(-4,64,31),vec3(15,24,13)),18.);
 r=smin(r,ell(p-vec3(37,614,2),vec3(11,30,17)),12.); return r;}
float fibula(vec3 p){float d=ell(p-vec3(-61,40,-32),vec3(14,19,14));d=smin(d,cap(p,vec3(-60,56,-32),vec3(-57,300,-24),7.5,8.5),14.);d=min(d,cap(p,vec3(-57,300,-24),vec3(-51,590,-12),8.5,8.5));d=smin(d,ell(p-vec3(-51,618,-8),vec3(11,38,14)),14.);return d;}
float jag(vec3 p){return 9.*(ns(p*.11)-.5)+6.*(ns(p*.31+7.)-.5);}
float frT(vec3 p){return p.y-FY-.55*p.x+.25*p.z-jag(p);}
float frF(vec3 p){return p.y-FY+46.-.5*(p.x+57.)-.6*jag(p);}
float axz(float y){return max(150.-y,0.)*.1944;} // Herzog bend, 11 deg
float canal(vec3 p){float r=mix(13.5,9.2,ss(110.,240.,p.y))+3.*ss(430.,520.,p.y);float o=max(max(124.-p.y,p.y-530.),0.);return (length(vec3(p.xz,o*.75))-r)*.75;}
float nail(vec3 p){vec2 q=vec2(p.x,p.z-axz(p.y));float r=8.3-.0*p.y; float th=atan(q.x,q.y);float d=(length(q)-r+.5*smoothstep(.75,1.,cos(4.*th))*ss(170.,200.,p.y)*(1.-ss(490.,505.,p.y)));
 d=smax(d,9.-p.y,1.2);d=smax(d,p.y-582.+min(dot(q,q),90.)*.036,3.);
 d=smax(d,-(length(vec2(p.y-38.,p.z-axz(38.)))-3.9),.7);d=smax(d,-(max(length(vec2(p.y-clamp(p.y,58.,66.),p.z-axz(62.)))-3.9,0.-99.)),.7);
 d=smax(d,-(length(vec2(p.y-538.,p.z))-3.9),.7);d=smax(d,-(length(vec2(p.y-562.,p.z))-3.9),.7);d=smax(d,-(length(vec2(p.y-516.,p.x))-3.9),.7);return d*.9;}
float screw(vec3 p,float y,float a,float b){vec3 q=p-vec3(0,y,axz(y));float th=atan(q.y,q.z);float r=2.9+.75*abs(fract((q.x+th*.45)/2.9)-.5)*2.;float l=length(q.yz);float d=max(l-r,max(a-q.x,q.x-b));d=smax(d,(l*.9+(a-q.x)-3.2),.5);
 float hd=max(l-5.6,abs(q.x-b-2.6)-2.8);hd=max(hd,-(max(l-2.6,b+3.-q.x)));return min(d,hd)*.75;}
float map3(vec3 p){
 if(LAYER==0||LAYER==2){return max(min(max(tibia(p),frT(p)+1.),max(fibula(p),frF(p)+1.)),-999.);}
 if(LAYER==1||LAYER==3){return min(max(tibia(p),-frT(p)+1.),max(fibula(p),-frF(p)+1.));}
 if(LAYER==4){return nail(p);}
 if(LAYER==5){ // femur, flexed ~105 deg
  float d=ell(p-vec3(31,-44,-32),vec3(24,40,43));d=min(d,ell(p-vec3(-31,-44,-32),vec3(25,40,43)));d=smin(d,ell(p-vec3(0,-66,-30),vec3(42,24,36)),16.);d=smin(d,cap(p,vec3(0,-72,-70),vec3(0,-118,-330),34.,24.),44.);return d;}
 if(LAYER==6){ // patella + tendon
  float d=ell(p-vec3(0,-86,10),vec3(25,27,13)); vec3 a=vec3(0,-64,17),b=vec3(-4,58,46);vec3 ba=b-a;float h=clamp(dot(p-a,ba)/dot(ba,ba),0.,1.);vec3 q=p-a-ba*h;float t=box(vec3(q.x,0.,length(q.yz)),vec3(mix(16.,12.,h),1.,3.2),2.6);return smin(d,t,6.)*.8;}
 if(LAYER==7){ // talus + calcaneus
  float d=smax(ell(p-vec3(-4,646,2),vec3(37,40,46)),abs(p.x+4.)-31.,8.);d=smin(d,ell(p-vec3(-2,652,46),vec3(21,18,28)),14.);d=smin(d,ell(p-vec3(-6,690,-26),vec3(20,26,62)),8.);d=smin(d,ell(p-vec3(-2,672,84),vec3(26,18,30)),6.);return d;}
 if(LAYER==8){ // insertion handle + aiming arm
  vec3 t=vec3(0,9,axz(9.));vec3 u=vec3(0,-.9816,.1908); float d=cap(p,t,t+u*46.,7.6,9.2); d=min(d,cap(p,t+u*44.,t+u*66.,11.5,11.5)); vec3 c=t+u*56.;
  d=smin(d,box(p-c-vec3(48,0,0),vec3(56,9,10),5.),5.); d=smin(d,box(p-vec3(100,20,c.z-14.),vec3(9,80,12),5.),6.);
  d=max(d,-(length(p.yz-vec2(38.,axz(38.)))-5.));d=max(d,-(length(p.yz-vec2(62.,axz(62.)))-5.)); return d;}
 if(LAYER==9)return min(screw(p,38.,-50.,56.),screw(p,62.,-38.,46.));
 if(LAYER==10)return min(screw(p,538.,-26.,30.),screw(p,562.,-32.,35.));
 if(LAYER==11){float d=1e3;for(int i=0;i<2;i++){float y=i==0?38.:62.;vec3 q=p-vec3(0,y,axz(y));float l=length(q.yz);d=min(d,max(l-5.,max((i==0?60.:50.)-q.x,q.x-126.)));d=min(d,max(l-8.,abs(q.x-128.)-4.));}return d;}
 // 12 awl, tip at origin of the entry, pointing down
 vec3 u=vec3(0,-.9816,.1908),o=vec3(0,30,axz(30.));float d=cap(p,o,o+u*34.,.6,5.4);d=min(d,cap(p,o+u*34.,o+u*104.,5.4,5.4));vec3 q=p-o-u*112.;d=smin(d,box(q,vec3(42,10,11),9.),4.);return d;}
vec3 W(vec3 q){return VIEW==0?q:vec3(q.z,q.y,-q.x);}
float map(vec3 q){vec3 p=W(q);float d=map3(p);
 if(LAYER==2||LAYER==3){float zl=VIEW==0?0.:0.; bool fib=fibula(p)<1.5; if(!fib||VIEW==1){d=max(d,q.z-zl-.5);d=max(d,-canal(p));}}
 return d;}
vec3 nor(vec3 p){vec2 e=vec2(.3,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=float(i)*4.;o+=(h-map(p+n*h))*s/h;s*=.72;}return clamp(1.-.26*o,.3,1.);}
vec3 env(vec3 r){float u=-r.y;vec3 c=mix(vec3(.05,.06,.075),vec3(.52,.56,.62),smoothstep(-.6,.9,u));c+=1.25*smoothstep(.62,.9,dot(r,normalize(vec3(-.55,-.35,.70))));c+=.6*smoothstep(.14,.0,abs(r.x-.72))*smoothstep(-.8,.1,u);c+=.3*smoothstep(.10,.0,abs(r.x+.9));return c*mix(.6,1.,smoothstep(-.5,.1,u+.2));}
vec3 shade(vec3 s){vec3 p=W(s),n=nor(s),v=vec3(0,0,1),L=normalize(vec3(-.6,-.5,.62)),H=normalize(L+v);float a=ao(s,n),fr=pow(1.-max(n.z,0.),3.);
 bool metal=LAYER==4||LAYER>=8;
 if(!metal){
  vec3 b=vec3(.90,.80,.62);float g=fbm(p*.045),f=fbm(p*vec3(.5,.10,.5));b*=.86+.24*g;b=mix(b,vec3(.76,.60,.42),smoothstep(.52,.78,f)*.38);float sp=.16,rg=26.;
  n=normalize(n+.10*(vec3(ns(p*.7),ns(p*.7+9.),ns(p*.7+21.))-.5));
  if(LAYER<=3){float dt=tibia(p),df=fibula(p),d0=min(dt,df);
   if(p.y<7.&&d0>-1.5&&abs(p.x)>10.&&length(p.xz-vec2(0,-8))<62.){float k=1.-ss(2.,7.,p.y);b=mix(b,vec3(.90,.94,.95),k);sp=mix(sp,.45,k);}
   if(d0<-1.4){float th=mix(3.2,11.5,ss(70.,190.,p.y));th=mix(th,3.4,ss(450.,550.,p.y));if(df<dt)th=3.2;float t=fbm(p*.36);
    float mar=ss(120.,200.,p.y)*(1.-ss(440.,540.,p.y)); vec3 can=mix(vec3(.62,.30,.20),vec3(.93,.76,.55),smoothstep(.30,.62,t)); can=mix(can,mix(vec3(.55,.22,.14),vec3(.86,.62,.40),smoothstep(.35,.65,t)),mar);
    b=mix(vec3(.96,.91,.78),can,smoothstep(th-1.2,th+1.2,-d0));sp=.1;
    if(s.z<-1.&&(LAYER==2||LAYER==3)&&canal(p)<.8){b=mix(vec3(.46,.17,.11),vec3(.72,.42,.28),smoothstep(.35,.7,t));a*=clamp(1.+s.z/20.,.4,1.);}
    if(abs(frT(p))<2.5&&dt<df)b=mix(b,vec3(.60,.10,.09),.5*smoothstep(.35,.65,fbm(p*.14+3.)));}}
  if(LAYER==5){if(p.z>-58.||p.y>-28.){float k=smoothstep(-66.,-52.,p.z+.3*p.y+12.);b=mix(b,mix(vec3(.82,.88,.90),vec3(.95,.96,.95),.4+.6*g),k);sp=mix(sp,.55,k);rg=55.;}}
  if(LAYER==7&&p.y<632.&&p.z<44.&&p.z>-40.){b=mix(vec3(.84,.89,.91),vec3(.95,.96,.95),g);sp=.45;rg=50.;}
  if(LAYER==6&&p.y>-60.+6.*ns(p*.2)){float st=ns(vec3(p.x*1.1,p.y*.03,p.z));b=mix(vec3(.74,.72,.68),vec3(.98,.97,.93),st);sp=.3;}
  float wr=max((dot(n,L)+.35)/1.35,0.);vec3 c=b*(vec3(1.06,1.,.92)*wr*.98*mix(.55,1.,a)+vec3(.20,.24,.32)*a*(.55+.45*-n.y));c+=b*vec3(.5,.22,.1)*.16*(1.-wr)*a;c+=sp*pow(max(dot(n,H),0.),rg)*a;return c+vec3(.35,.45,.6)*fr*.16*a;}
 if(LAYER==8&&!(p.x<14.&&p.y>-46.)){float w=max((dot(n,L)+.3)/1.3,0.);float cf=.5+.5*sin(p.x*1.3+p.y*1.3)*sin(p.x*1.3-p.y*1.3);return vec3(.17,.19,.22)*(.75+.5*cf)*(w*1.2+.35*a)+.35*pow(max(dot(n,H),0.),30.)+.12*fr;}
 if(LAYER==12&&dot(p-vec3(0,30,axz(30.)),vec3(0,-.9816,.1908))>98.){float w=max((dot(n,L)+.3)/1.3,0.);return vec3(.16,.18,.21)*(w*1.3+.35*a)+.4*pow(max(dot(n,H),0.),30.)+.1*fr;}
 n=normalize(n+vec3(0,.03,0)*(ns(vec3(p.x*.4,p.y*1.6,p.z*.4))-.5));vec3 tint=LAYER==4?vec3(.93,.97,1.):LAYER>=9&&LAYER<=10?vec3(1.,.93,.74):vec3(.92);
 return tint*(env(reflect(-v,n))*.95+.10+.16*max(dot(n,L),0.))*mix(.5,1.,a)+vec3(.6,.7,.85)*fr*.25;}
void main(){vec4 o=vec4(0);int nA=int(AA);
 for(int i=0;i<4;i++){if(i>=nA*nA)break;vec2 j=nA==1?vec2(.5):vec2(mod(float(i),2.),floor(float(i)/2.))*.5+.25;vec2 f=vec2(gl_FragCoord.x-.5,R.w-gl_FragCoord.y-.5)+j;
  vec3 p=vec3(R.xy+f/S,150.);bool hit=false;for(int k=0;k<190;k++){float d=map(p);if(d<.05){hit=true;break;}p.z-=max(d*.7,.04);if(p.z<(LAYER==5?-340.:-120.))break;}
  if(hit){vec3 c=shade(p);c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.));c=pow(clamp(c,0.,1.),vec3(.88));float al=1.;if(LAYER==5)al=VIEW==1?1.-ss(110.,172.,p.x):1.;if(LAYER==7)al=1.-ss(664.,690.,p.y);if(LAYER==7&&VIEW==1)al*=ss(-120.,-90.,p.x);o+=vec4(c*al,al);}}
 gl_FragColor=o/float(nA*nA);}
