precision highp float; uniform vec4 R; uniform float S,AA,FY,RT; uniform int LAYER,VIEW;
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
float jag(vec3 p){return 9.*(ns(p*.11)-.5)+6.*(ns(p*.31+7.)-.5);}
// right elbow at 90 deg. x distal along the forearm, y dorsal (down), z lateral. 1 unit = 0.4 mm, trochlea centre at 0. VIEW 0 side (from lateral), 1 from the back of the ulna
float hum(vec3 p){float d=cap(vec3(p.x*1.22,p.y,p.z*.95),vec3(9,-84,0),vec3(-2,-360,0),25.,31.);
 d=smin(d,ell(p-vec3(6,-46,0),vec3(17,52,60)),26.);
 float t=smax(length(p.xy)-27.+3.5*(1.-ss(4.,20.,abs(p.z+8.))),abs(p.z+6.)-32.,6.);d=smin(d,t,8.);
 d=smin(d,length((p-vec3(5,0,37))*vec3(1,1,.95))-25.5,6.);
 d=smin(d,ell(p-vec3(-3,-20,-66),vec3(12,16,16)),16.);d=smin(d,ell(p-vec3(-2,-20,62),vec3(12,16,10)),16.);return d;}
float rad(vec3 p){vec3 q=p-vec3(0,0,37);float d=smax(length(q.yz)-27.,abs(p.x-44.)-11.,7.);d=smax(d,-(length(p-vec3(5,0,37))-28.),3.);
 d=smin(d,cap(p,vec3(52,2,37),vec3(90,5,34),15.,15.),16.);d=smin(d,cap(p,vec3(90,5,34),vec3(300,18,20),15.,18.),14.);return d;}
float ul(vec3 p){float d=cap(p*vec3(1,1,.96),vec3(-22,43,0),vec3(110,47,0),27.,21.5);d=smin(d,cap(p,vec3(110,47,0),vec3(320,52,4),21.5,18.),1.);
 d=smin(d,box(p-vec3(-43,15,0),vec3(23,45,28),17.),16.);d=smin(d,ell(p-vec3(33,22,-4),vec3(16,23,25)),14.);
 d=smin(d,ell(p-vec3(26,34,18),vec3(26,16,13)),12.);
 d=smax(d,-(length(p.xy)-29.5+3.*(1.-ss(3.,16.,abs(p.z+4.)))),4.);
 return d+.5*(fbm(p*.07)-.5);}
float fr(vec3 p){return p.x+11.+.12*(p.y-40.)-.8*jag(vec3(p.y,p.z,3.));}
float canal(vec3 p){return 9.;}
float map3(vec3 p){
 if(LAYER==0)return hum(p);
 if(LAYER==1)return rad(p);
 if(LAYER==2||LAYER==4)return max(ul(p),(fr(p)+.7)*.75);
 return max(ul(p),(-fr(p)+.7)*.75);}
vec3 W(vec3 q){return VIEW==0?q:vec3(q.y,q.z,q.x);}
float map(vec3 q){vec3 p=W(q);float d=map3(p);if(LAYER>=4){d=max(d,q.z-.5);d=max(d,-canal(p));}return d;}
vec3 nor(vec3 p){vec2 e=vec2(.3,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=float(i)*4.;o+=(h-map(p+n*h))*s/h;s*=.72;}return clamp(1.-.26*o,.3,1.);}
vec3 shade(vec3 s){vec3 p=W(s),n=nor(s),L=normalize(vec3(-.6,-.45,.66));float a=ao(s,n);
 float g=fbm(p*.03);float w=max((dot(n,L)+.45)/1.45,0.),rim=pow(1.-clamp(n.z,0.,1.),1.7);float c=.23+.42*w+.25*rim+.05*(g-.5);c*=mix(.72,1.,a);
 if(LAYER>=2){c*=1.08;float d0=ul(p);if(d0<-1.4){float th=mix(3.6,8.5,ss(35.,110.,p.x));c=mix(.80,mix(.40+.10*(fbm(p*.10)-.5),.15,ss(35.,95.,p.x)),smoothstep(th-1.8,th+1.8,-d0));}}else c*=.74;
 return vec3(c);}
void main(){vec4 o=vec4(0);int nA=int(AA);
 for(int i=0;i<4;i++){if(i>=nA*nA)break;vec2 j=nA==1?vec2(.5):vec2(mod(float(i),2.),floor(float(i)/2.))*.5+.25;vec2 f=vec2(gl_FragCoord.x-.5,R.w-gl_FragCoord.y-.5)+j;
  vec3 p=vec3(R.xy+f/S,150.);bool hit=false;for(int k=0;k<190;k++){float d=map(p);if(d<.05){hit=true;break;}p.z-=max(d*.7,.04);if(p.z<(-120.))break;}
  if(hit){vec3 c=shade(p);c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.));c=pow(clamp(c,0.,1.),vec3(.88));float al=1.;o+=vec4(c*al,al);}}
 gl_FragColor=o/float(nA*nA);}