// node render.js stills t1,t2 dir | node render.js range a b dir   (output seconds / frames at 30 fps, 1920x1080)
const {chromium}=require('playwright');(async()=>{const[mode,a,b,c]=process.argv.slice(2);const br=await chromium.launch();
const pg=await br.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});pg.on('pageerror',e=>{console.error(e);process.exit(1)});
await pg.goto('file://'+__dirname+'/render.html');await pg.evaluate(()=>{document.body.classList.add('clean-mode');return document.fonts.ready});
const s=async(t,p)=>{await pg.evaluate(t=>__seek(t),t);await pg.screenshot({path:p,type:'jpeg',quality:93});};
if(mode==='stills')for(const t of a.split(','))await s(+t,`${b}/s_${String(Math.round(t*10)).padStart(5,'0')}.jpg`);
else for(let f=+a;f<+b;f++)await s(f/30,`${c}/f_${String(f).padStart(5,'0')}.jpg`);
await br.close()})()
