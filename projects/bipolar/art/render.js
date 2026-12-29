// node render.js <scale> <aa> <outdir> [layers]   region x 30..588, y -40..640 (SVG units)
const{chromium}=require('playwright'),fs=require('fs');const N=['pelvis','stump','headfrag','femurcut','section','stem','ball','cup','cupcut','broach','piriformis','rotators','nerve'];
(async()=>{const[s,aa,out,ls]=process.argv.slice(2);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await br.newPage();pg.on('console',m=>console.log(m.text()));
const fr=fs.readFileSync(__dirname+'/'+(process.env.SC||'scene.glsl'),'utf8');
for(const l of(ls?ls.split(',').map(Number):N.map((_,i)=>i))){const t0=Date.now();const u=await pg.evaluate(async([fr,l,S,aa])=>{const W=558*S,H=680*S,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:true});
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.log(g.getShaderInfoLog(o));return o;};const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,fr));g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 g.uniform4f(g.getUniformLocation(p,'R'),30,-40,W,H);g.uniform1f(g.getUniformLocation(p,'S'),S);g.uniform1i(g.getUniformLocation(p,'LAYER'),l);g.uniform1f(g.getUniformLocation(p,'AA'),aa);g.viewport(0,0,W,H);g.enable(g.SCISSOR_TEST);
 for(let y=0;y<H;y+=100){g.scissor(0,y,W,100);g.drawArrays(g.TRIANGLES,0,3);g.finish();const b=new Uint8Array(4);g.readPixels(0,y,1,1,g.RGBA,g.UNSIGNED_BYTE,b);await new Promise(r=>setTimeout(r));}
 return c.toDataURL('image/png');},[fr,l,+s,+aa]);fs.writeFileSync(`${out}/${N[l]}.png`,Buffer.from(u.split(',')[1],'base64'));console.log(N[l],((Date.now()-t0)/1000).toFixed(1)+'s');}
await br.close()})()
