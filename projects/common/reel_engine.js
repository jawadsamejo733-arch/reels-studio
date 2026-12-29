// shared 9:16 reel engine: chip, captions, camera, numbers, recap. Page calls reel({H,STEP,CM,rec,draw,...})
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io=x=>{x=cl(x);return x*x*(3-2*x)},L=(a,b,u)=>a+(b-a)*u,bk=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
const $=i=>document.getElementById(i),T=(t,a,d=.35)=>io((t-a)/d),op=(i,o)=>{const e=$(i);o=cl(o);e.style.display=o<.004?'none':'';e.setAttribute('opacity',o.toFixed(3))},tr=(i,s)=>$(i).setAttribute('transform',s),R='#ff2a3d',A='#ffb53a',D='#120305';
const I=(n,id,d='x_ap',h=750)=>`<image id="${id||n}" href="${d}/${n}.png" x="-180" y="-190" width="360" height="${h}" preserveAspectRatio="none"/>`;
const tag=(id,w,c)=>`<g id="${id}"><rect x="${-w/2}" y="-14" width="${w}" height="28" rx="8" fill="${c}"/><text id="${id}t" y="5.6" text-anchor="middle" fill="#fff" font-size="15.5" font-weight="900"></text></g>`;
const GR=`<linearGradient id="gM" x1="0" x2="1"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".3" stop-color="#f6f6f6"/><stop offset=".6" stop-color="#b0b0b0"/><stop offset="1" stop-color="#4a4a4a"/></linearGradient>`;
// reamer drawn pointing down, tip at 0,0
const REAM=`<path id="rsh" fill="none" stroke="#d6d6d6" stroke-width="9" d="M0 -260V-60"/><path id="rsh2" fill="none" stroke="#666" stroke-width="9" stroke-dasharray="1.4 3" d="M0 -260V-60"/><path d="M-13 -104 L13 -104 L13 -66 L8 -56 L8 -8 L3 0 L-3 0 L-8 -8 L-8 -56 L-13 -66Z" fill="url(#gM)" stroke="#222" stroke-width="1.2"/>${[0,1,2,3,4,5].map(o=>`<path class="fl" d="M-8 ${-14-o*15} L8 ${-20-o*15}" stroke="#2e2e2e" stroke-width="2" fill="none"/>`).join('')}`;
const q=(w,k=1)=>{const l=W.filter(x=>x[0]==w);if(!l[k-1])throw Error('cue '+w+k);return l[k-1][1]},END=CAPS[CAPS.length-1][1],lab=(n,v,ok)=>`<small>${n}</small>${v}${ok?' ✓':''}`,pulse=t=>.82+.18*Math.sin(t*6);
function reel({H,STEP,CM,rec,recT,hook,draw}){const rc=STEP[6];$('bar').innerHTML='<u><s></s></u>'.repeat(6);$('rec').innerHTML=rec.map(x=>`<div><span>✓</span>${x}</div>`).join('');
 window.__seek=t=>{let i=1;while(i<CM.length-1&&t>=CM[i][0])i++;const a=CM[i-1],b=CM[i],u=io((t-a[0])/(b[0]-a[0]));let[cx,cy,z]=[1,2,3].map(k=>L(a[k],b[k],u));
  const s=draw(t),hk=t<hook.end,hit=t>.26?Math.exp(-(t-.26)*4.5):0,bang=s.bang||0;z*=1+.05*hit*(hk?1:0)+.025*bang;for(const k of STEP)if(t>=k-.12&&k<rc)z*=1+.05*Math.exp(-(t-k+.12)*7);
  const sh=(hk?hit*8:0)+bang*3;$('cam').setAttribute('viewBox',`${cx-180/z+sh*Math.sin(t*70)/z} ${cy-300/z+sh*Math.cos(t*61)/z} ${360/z} ${640/z}`);
  const o=hk?T(t,.3,.25):0;$('g1').style.display=o>.01?'':'none';$('g1t').textContent=hook.pill;tr('g1',`translate(${cx+(hook.X-180)/z} ${cy+(hook.Y-300)/z}) scale(${Math.max(.01,bk(o))/z})`);
  $('red').style.opacity=hk?Math.max(.24,.95*Math.exp(-Math.abs(t-.28)*1.6)):t<STEP[0]?.24*(1-T(t,hook.t0-.35,.3)):s.red||0;
  const il=s.inset||0;$('lat').style.opacity=il;$('lat').style.transform=`scale(${.85+.15*il})`;
  let k=0;while(k<H.length-1&&t>=H[k+1][0]-.08)k++;const c=H[k],e=$('c');if(e.dataset.k!=k){e.dataset.k=k;e.innerHTML=c[1]}e.style.cssText=`font-size:${c[2]}px;background:${c[3]};color:${c[4]};transform:scale(${c[0]?.7+.3*bk((t-c[0]+.08)/.2):1})`;
  const y=CAPS.find(c=>t>=c[0]&&t<c[1]);$('cap').innerHTML=y?y[2]:'';[...$('bar').children].forEach((u,i)=>u.firstChild.style.width=100*cl((t-STEP[i])/(STEP[i+1]-STEP[i]))+'%');$('bar').style.opacity=t<STEP[0]-.1?0:1;
  $('num').innerHTML=s.num||'';$('rec').style.display=t>rc?'':'none';recT.forEach((q,i)=>{const d=$('rec').children[i];d.style.opacity=cl((t-q+.05)/.15);d.style.transform=`translateY(${14*(1-io((t-q+.05)/.25))}px)`});};__seek(0)}
