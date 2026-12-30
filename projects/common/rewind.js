// After the hook: the finished operation runs backwards to the broken bone (as in the PFN reel).
// segs: [from, to, weight] = page times played from late to early, or [fn, weight] with fn(p) -> state, p 0..1
function rewind(a,b,segs,st0,off={}){let s=0;const w=segs.map(x=>x[x.length-1]),W=w.reduce((x,y)=>x+y),T0=w.map(x=>{const r=a+(b-a)*s/W;s+=x;return r});window.RWT=T0.slice(1);
 const st=t=>{if(t<a||t>=b)return st0(t);let i=T0.length-1;while(t<T0[i])i--;const g=segs[i],p=(t-T0[i])/((T0[i+1]||b)-T0[i]);return{...(typeof g[0]=='function'?g[0](p):st0(g[0]+(g[1]-g[0])*p)),num:'',red:0,inset:0,bang:0,ring:0,...off}};st.at=T0;return st}
