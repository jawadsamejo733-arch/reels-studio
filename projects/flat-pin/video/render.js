// Drives render.html frame by frame, warping its 48 s timeline onto the Urdu voice.
// node render.js stills t1,t2 outdir | node render.js range a b outdir
const { chromium } = require('playwright');
// [voice seconds, code seconds]
const M=[[0,0],[2.5,2.28],[9.3,6.5],[14.35,10.5],[17.4,12.25],[18.35,14.1],[18.5,15.5],[22.7,19.08],[23.75,21],[29.6,25.68],[30.55,27.5],[33.9,28.1],[39.4,32.18],[41.2,34],[47.0,37.6],[53.75,42],[61.2,47.99]];
const CUT=[0,9.3,14.35,18.5,23.75,30.55,41.2,53.75,61.2];
const warp=t=>{for(let i=1;i<M.length;i++)if(t<M[i][0]){const[a,b]=M[i-1],[c,d]=M[i];return b+(d-b)*(t-a)/(c-a);}return 47.99;};
(async()=>{const[mode,a,b,c]=process.argv.slice(2);
 const br=await chromium.launch();const pg=await br.newPage({viewport:{width:360,height:640},deviceScaleFactor:3});
 await pg.goto('file://'+__dirname+'/'+(process.env.PAGE||'render_bw.html'));await pg.evaluate(()=>{document.body.classList.add('capture-mode');return document.fonts.ready;});
 const shot=async(t,p)=>{let i=CUT.findIndex((x,k)=>t<CUT[k+1]);if(i<0)i=7;const u=(t-CUT[i])/(CUT[i+1]-CUT[i]);
  await pg.evaluate(([s,z])=>{window.__seek(s);document.getElementById('stage').style.transformOrigin='50% 5%';document.getElementById('stage').style.transform=`scale(${z})`;},[warp(t),1+0.012*u]);
  await pg.screenshot({path:p,type:'jpeg',quality:95});};
 if(mode==='stills')for(const t of a.split(','))await shot(+t,`${b}/s_${t}.jpg`);
 else for(let f=+a;f<+b;f++)await shot(f/30,`${c}/f_${String(f).padStart(5,'0')}.jpg`);
 await br.close();})();
