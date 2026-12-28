// node hook.js range a b dir | node hook.js stills t1,t2 dir
const{chromium}=require('playwright');(async()=>{const[m,a,b,c]=process.argv.slice(2);const br=await chromium.launch(),p=await br.newPage({viewport:{width:360,height:640},deviceScaleFactor:3});
await p.goto('file://'+__dirname+'/hook2.html');const s=async(t,f)=>{await p.evaluate(t=>window.__seek(t),t);await p.screenshot({path:f,type:'jpeg',quality:95})};await s(0,'/dev/null').catch(()=>{});await p.evaluate(()=>Promise.all([document.fonts.ready,document.images[0].decode()]));
if(m=='stills')for(const t of a.split(','))await s(+t,`${b}/h_${t}.jpg`);else for(let i=+a;i<+b;i++)await s(i/30,`${c}/f_${String(i).padStart(5,'0')}.jpg`);await br.close()})();
