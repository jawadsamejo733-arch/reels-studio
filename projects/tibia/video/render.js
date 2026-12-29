// node render.js <long|reel> stills t1,t2 dir | node render.js <long|reel> range a b dir   (30 fps, 1920x1080 / 1080x1920)
const {chromium}=require('playwright');(async()=>{const[pgn,mode,a,b,c]=process.argv.slice(2);const br=await chromium.launch(),v=pgn.startsWith('reel');
const pg=await br.newPage({viewport:v?{width:360,height:640}:{width:1280,height:720},deviceScaleFactor:v?3:1.5});pg.on('pageerror',e=>{console.error(e);process.exit(1)});
await pg.goto('file://'+__dirname+`/${pgn}.html`,{waitUntil:'load'});await pg.evaluate(()=>Promise.all([document.fonts.ready,...[...document.querySelectorAll('image')].map(e=>{const i=new Image();i.src=e.getAttribute('href');return i.decode()})]));
const s=async(t,p)=>{await pg.evaluate(t=>__seek(t),t);await pg.screenshot({path:p,type:'jpeg',quality:93});};
if(mode==='stills')for(const t of a.split(','))await s(+t,`${b}/s_${String(Math.round(t*10)).padStart(5,'0')}.jpg`);
else for(let f=+a;f<+b;f++)await s(f/30,`${c}/f_${String(f).padStart(5,'0')}.jpg`);
await br.close()})()
