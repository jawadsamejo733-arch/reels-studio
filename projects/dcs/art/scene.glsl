precision highp float; uniform vec4 R; uniform float S,AA,FY,RT; uniform int LAYER,VIEW;
// right femur from the front. x + medial (viewer right), y down, z + anterior. VIEW 1 = from the lateral side (anterior on the right)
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
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.y,-s*p.x+c*p.y,p.z);}
float femB(vec3 p){
 float d=cap(p,vec3(262,335,0),vec3(260,640,0),31.,29.);
 d=smin(d,cap(p*vec3(1,1,1.12),vec3(273,284,0),vec3(261,640,0),36.,26.),30.);
 d=smin(d,cap(vec3(p.xy,p.z*1.12),vec3(284,274,-2),C-A*20.,34.,27.),30.);
 d=smin(d,ell(rz(p-vec3(241,242,8),-.12),vec3(24,44,29)),18.);
 d=smin(d,ell(rz(p-vec3(249,213,12),.5),vec3(15,18,19)),12.);
 d=smax(d,-(ell(rz(p-vec3(277,222,24),.6),vec3(13,20,20))),14.);
 d=smin(d,cap(p,vec3(252,232,32),vec3(296,306,24),6.,7.),22.);
 d=smin(d,ell(rz(p-vec3(302,317,19),-.5),vec3(13,17,14)),16.);
 d=smin(d,cap(p,vec3(272,350,25),vec3(262,560,24),4.,4.),22.);
 float hd=length(p-C)-46.; d=smin(d,hd,7.);
 d=smax(d,-(length(p-C-46.*normalize(vec3(.86,.12,.5)))-6.),5.);
 return d;}
// distal block: valgus 5 deg and 14 medial, so a screw parallel to the joint meets the shaft at 95 deg
vec3 bent(vec3 q){float w=ss(270.,375.,q.y);vec3 p=rz(q-vec3(14.*w,330,0),.08727*w);p.y+=330.;return p;}
vec3 bentK(vec3 q){vec3 p=rz(q-vec3(14.,330,0),.08727);p.y+=330.;return p;}
float femur(vec3 q){vec3 p=bent(q);
 float d=femB(vec3(p.x+262.,p.y+230.,-p.z));
 d=smin(d,ell(p-vec3(1,372,-2),vec3(45,78,36)),26.);
 float c=min(ell(p-vec3(38,424,-10),vec3(35,42,47)),ell(p-vec3(-37,421,-10),vec3(35,42,47)));
 c=smin(c,ell(p-vec3(0,408,14),vec3(50,34,28)),14.); d=smin(d,c,22.);
 d=smax(d,-ell(p-vec3(1,474,-22),vec3(13,34,60)),7.); return d;}
float jag(vec3 p){return 9.*(ns(p*.11)-.5)+6.*(ns(p*.31+7.)-.5);}
float fr(vec3 p){return p.y-316.-.30*p.x+.2*p.z-jag(p);}
float sp(vec3 p){return bentK(p).x-2.-.45*jag(p.zyx)-.12*(p.y-400.);}
const vec3 E=vec3(-71.,426.,8.); const vec3 LD=vec3(1,0,0);
float canal(vec3 p){return 9.;}
float screw(vec3 p,float y,float a,float b){vec3 q=vec3(-p.x,p.y-y,p.z);float th=atan(q.y,q.z);float r=3.6+.95*abs(fract((q.x+th*.45)/2.9)-.5)*2.;float l=length(q.yz);float d=max(l-r,max(a-q.x,q.x-b));d=smax(d,(l*.9+(a-q.x)-3.2),.5);
 float hd=max(l-7.4,abs(q.x-b-2.6)-3.);return min(d,hd)*.75;}
float lagS(vec3 p,vec3 E,vec3 D,float s0,float s1,float th){vec3 v=p-E;float s=dot(v,D);vec3 r=v-D*s;float l=length(r);vec3 U=normalize(cross(D,vec3(0,0,1)));float a=atan(dot(r,U),dot(r,cross(D,U)))/6.2832;
 float d=max(l-7.6,max(s0-s,s-s1));float tr=8.+4.4*pow(1.-2.*abs(fract((s+a*6.4)/6.4)-.5),.7);float t=max(l-tr,max(th-s,s-s1));t=smax(t,(l*.5+s-s1-2.),1.);return min(d,t*.6);}
float cyl(vec3 p,vec3 E,vec3 D,float s0,float s1,float r){vec3 v=p-E;float s=dot(v,D);return smax(length(v-D*s)-r,max(s0-s,s-s1),1.5);}
float plate(vec3 p){float d=abs(femur(p)-5.6)-5.;d=smax(d,abs(p.z-4.)-16.,3.);d=smax(d,max(168.-p.y,p.y-440.),4.);d=max(d,p.x+4.);return min(d*.8,cyl(bentK(p),E,LD,-9.,46.,12.));}
float map3(vec3 p){
 if(LAYER==0||LAYER==3)return max(femur(p),(fr(p)+1.)*.8);
 if(LAYER==1||LAYER==6)return max(max(femur(p),(-fr(p)+1.)*.8),(sp(p)+.6)*.8);
 if(LAYER==2||LAYER==7)return max(max(femur(p),(-fr(p)+1.)*.8),(-sp(p)+.6)*.8);
 if(LAYER==4)return lagS(bentK(p),E,LD,30.,125.,78.);
 if(LAYER==5){p=bentK(p);float d=box(p-vec3(0,496,-8),vec3(73,18,44),13.);d=smin(d,cap(p,vec3(0,556,-6),vec3(0,640,-6),44.,34.),24.);d=smin(d,min(cap(p,vec3(9,484,-8),vec3(7,470,-10),7.,3.),cap(p,vec3(-9,484,-10),vec3(-8,471,-12),7.,3.)),7.);return d;}
 if(LAYER==8)return plate(p);
 if(LAYER==10)return screw(bentK(p)-vec3(0,0,6),384.,-46.,66.);
 float d=1e3;for(int i=0;i<4;i++)d=min(d,screw(p,184.+31.*float(i),-37.,36.));return d;}
vec3 W(vec3 q){return VIEW==0?q:vec3(-q.z,q.y,q.x);}
float map(vec3 q){vec3 p=W(q);float d=map3(p);if(LAYER==3||LAYER==6||LAYER==7){d=max(d,q.z-.5);d=max(d,-canal(p));}return d;}
vec3 nor(vec3 p){vec2 e=vec2(.3,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=float(i)*4.;o+=(h-map(p+n*h))*s/h;s*=.72;}return clamp(1.-.26*o,.3,1.);}
vec3 shade(vec3 s){vec3 p=W(s),n=nor(s),L=normalize(vec3(-.6,-.45,.66));float a=ao(s,n);bool metal=LAYER==4||LAYER>=8;
 if(!metal){float g=fbm(p*.03);float w=max((dot(n,L)+.45)/1.45,0.),rim=pow(1.-clamp(n.z,0.,1.),1.7);float c=.23+.42*w+.25*rim+.05*(g-.5);c*=mix(.72,1.,a);
  if(LAYER!=5){float d0=femur(p);if(d0<-1.4){float th=mix(4.5,13.,ss(70.,170.,p.y));th=mix(th,4.5,ss(290.,370.,p.y));float mar=ss(105.,165.,p.y)*(1.-ss(285.,345.,p.y));
    float can=mix(.40+.10*(fbm(p*.10)-.5),.16,mar);c=mix(.80,can,smoothstep(th-2.5,th+2.5,-d0));if(s.z<-1.&&LAYER>=2&&canal(p)<.8)c=.09+.07*clamp(1.+s.z/14.,0.,1.);}}
  if(LAYER==5)c*=.8;return vec3(c);}
 float w=max((dot(n,L)+.35)/1.35,0.);
 return vec3(.56+.46*pow(max(n.z,0.),1.4)*mix(.86,1.,w));}
void main(){vec4 o=vec4(0);int nA=int(AA);
 for(int i=0;i<4;i++){if(i>=nA*nA)break;vec2 j=nA==1?vec2(.5):vec2(mod(float(i),2.),floor(float(i)/2.))*.5+.25;vec2 f=vec2(gl_FragCoord.x-.5,R.w-gl_FragCoord.y-.5)+j;
  vec3 p=vec3(R.xy+f/S,150.);bool hit=false;for(int k=0;k<190;k++){float d=map(p);if(d<.05){hit=true;break;}p.z-=max(d*.7,.04);if(p.z<(-120.))break;}
  if(hit){vec3 c=shade(p);c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.));c=pow(clamp(c,0.,1.),vec3(.88));float al=1.;if(LAYER==5)al=1.-ss(500.,560.,p.y);o+=vec4(c*al,al);}}
 gl_FragColor=o/float(nA*nA);}