import re
h=open('video/base.html').read()
def R(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:100]); h=h.replace(a,b)
R('<script>\n(() => {','<script src="sync.js"></script>\n<script>\n(() => {')
h=h.replace('Math.sin(t ','Math.sin(W ').replace('(t * 18)','(W * 18)').replace('(t * 0.45)','((W-(window.__cs||[])[10]) * 0.45)')
R("  function render(t) {","  function render(t, W = t) {\n    const on=(k,d=.35)=>easeOut(clamp((W-(window.__cue||{})[k])/d)), A=(id,v)=>$i(id).setAttribute('opacity',(+v).toFixed(3));")
R("window.__seek=t=>render(t);","window.__seek=w=>{let i=11;while(i&&w<__cs[i])i--;const m=__M[i];let k=1;while(k<m.length-1&&w>=m[k][0])k++;const[a,b]=m[k-1],[c,d]=m[k];render(Math.min(b+(d-b)*(w-a)/(c-a||1),m[m.length-1][1]),w);};")
R("render(0);\n","__seek(0);\n")
# clip implants to the panel
R('<clipPath id="clipRightFluoro">','<clipPath id="panelClip"><rect x="29" y="91" width="560" height="384" rx="18"/></clipPath>\n<clipPath id="clipRightFluoro">')
R('<g id="layerMainSurg">','<g id="layerMainSurg" clip-path="url(#panelClip)">')
# ch1 cues
R("subtrochLine.setAttribute('opacity', (0.4 + 0.4 * Math.sin(W * 2.5)).toFixed(2));\n      pfnNailGroup.setAttribute('opacity', '0.35');","subtrochLine.setAttribute('opacity', (on('sub')*(0.6 + 0.3 * Math.sin(W * 2.5))).toFixed(2));\n      A('ccdOverlay',on('ccd')); pfnNailGroup.setAttribute('opacity', (on('nail')*0.6).toFixed(2));")
# ch2 pills
for k,x in enumerate((0,176,352)):
    R(f'<rect x="{x}" y="0" width="164" height="54"',('</g>' if k else '')+f'<g id="pl{k+1}"><rect x="{x}" y="0" width="164" height="54"')
R('Verify clean AP + Lateral</text>','Verify clean AP + Lateral</text></g>')
R("const arc = ","A('pl1',.3+.7*on('post')); A('pl2',.3+.7*on('add')); A('pl3',.3+.7*on('carm'));\n      const arc = ")
# ch4 incision grows behind the blade
R("incisionOverlay.setAttribute('opacity', easeOut(clamp(p / 0.35)).toFixed(2));","incisionOverlay.setAttribute('opacity', easeOut(clamp((p-.1) / 0.06)).toFixed(2));")
R("lerp(108, 162, easeInOut(clamp(p / 0.65)));","lerp(108, 162, easeInOut(clamp((p-.1) / 0.55)));\n      document.querySelectorAll('#incisionOverlay > line').forEach((l,i)=>{if(i<2)l.setAttribute('y2',cutY.toFixed(1));});")
# ch5 wrong-entry warning on 'never', wire on 'pass the guide wire'
R('<g transform="translate(0,-26)"><rect x="46"','<g id="wrongBox" transform="translate(0,-26)"><rect x="46"')
R("lerp(50, 148, wireP)","lerp(-46, 148, wireP)")
R("      entryRing.setAttribute('r'","      A('wrongEntryDot',clamp((p-.1)/.006)); A('wrongBox',clamp((p-.1)/.006));\n      entryRing.setAttribute('r'")
# ch6
R("const rp = easeInOut(clamp(p / 0.8));","const rp = easeInOut(clamp((p-.05) / 0.75)), run=p>.05&&p<.8?1:0; A('reamerBit',clamp((p-.045)/.005));")
R("lerp(108, 178, rp) + Math.sin(W * 28) * 1.4","lerp(100, 178, rp) + run*Math.sin(W * 28) * 1.4")
R("reamDebris.setAttribute('opacity', (0.5 + 0.5 * Math.sin(W * 16)).toFixed(2));","reamDebris.setAttribute('opacity', (run*(0.6 + 0.35 * Math.sin(W * 9))).toFixed(2));")
# ch7: check outside the patient, then insert, then dial anteversion
R('<g id="aimingJigGroup"','<g id="sight" opacity="0" stroke="#34d399" stroke-width="2.4" stroke-dasharray="7,5"><line x1="126" y1="369.7" x2="372" y2="172.6"/><line x1="118" y1="380" x2="318" y2="380"/><rect x="372" y="250" width="184" height="42" rx="10" fill="rgba(6,78,59,.92)" stroke-dasharray="none" stroke-width="1.2"/><text x="464" y="268" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="800" stroke="none">SLEEVES = NAIL HOLES ✓</text><text x="464" y="284" text-anchor="middle" fill="#e2e8f0" font-size="10" stroke="none">Checked outside the patient</text></g>\n          <g id="aimingJigGroup"')
R("const np = easeInOut(clamp(p / 0.72));\n      const ny = lerp(-150, 0, np);","const np = easeInOut(clamp((p-.04) / 0.68)), chk=p<.035; const ny = chk?0:lerp(-262, 0, np);\n      const vis=chk?1-clamp((p-.03)/.004):clamp((p-.035)/.005);\n      A('femurAssembly',chk?lerp(.1,.55,clamp((p-.03)/.005)):lerp(.55,1,clamp((p-.035)/.005))); A('sight',chk?clamp((p-.02)/.0015)*vis:0); if(chk)A('anatomyLabels',0);")
R("pfnNailGroup.setAttribute('opacity', '1');\n      pfnNailGroup.setAttribute('transform', `translate(0, ${ny.toFixed(1)})`);\n      aimingJigGroup.setAttribute('opacity', '1');","A('pfnNailGroup',vis);\n      pfnNailGroup.setAttribute('transform', `translate(0, ${ny.toFixed(1)})`);\n      A('aimingJigGroup',vis);")
R("fluoroNailAP.setAttribute('opacity', np > 0.25 ? '0.92' : '0.3');","A('fluoroNailAP',chk?0:.92); fluoroNailAP.setAttribute('y',160-255*(1-np)); fluoroNailAP.setAttribute('height',252);")
R("anteversionDial.setAttribute('opacity', '1');","A('anteversionDial',clamp((p-.745)/.01));")
R("lerp(0, 12, easeOut(np))","lerp(0, 12, easeInOut(clamp((p-.76)/.16)))")
R("    // Reset default visibility","    A('femurAssembly',1); A('sight',0); A('staticBolt',1); A('arPinSlide',1); A('lagScrewSlide',1); fluoroNailAP.setAttribute('y',160); A('tadRing',.8); A('tadBox',1);\n    $i('scanlines').setAttribute('patternTransform',`translate(0,${(W*5%4).toFixed(2)})`);\n    // Reset default visibility")
# ch8
R('<circle cx="367.7" cy="172" r="38"','<circle id="tadRing" cx="367.7" cy="172" r="38"')
R('<g transform="translate(94,-12)"><rect x="326"','<g id="tadBox" transform="translate(94,-12)"><rect id="tadRect" x="326"')
R("const liveTad = ","A('tadBox',clamp((p-.03)/.05)); $i('tadRect').setAttribute('stroke-width',lerp(1.2,3.6,clamp((p-.85)/.02)));\n      const liveTad = ")
# ch9
for old,new in (("clamp(p / 0.4)","clamp(p / 0.3)"),("clamp((p - 0.35) / 0.5)","clamp((p - 0.4) / 0.2)"),("clamp((p - 0.6) / 0.35)","clamp((p - 0.7) / 0.2)"),("p > 0.55 ?","p > 0.65 ?"),("clamp((p-0.35)/0.5)","clamp((p-0.4)/0.2)"),("clamp(p/0.4)","clamp(p/0.3)")): R(old,new)
R("      const gapMm = ","      A('neckWireGroup',1-clamp((lagP-.7)/.25)); A('tadRing',0); A('tadBox',0);\n      neckWireShaft.setAttribute('x','-60'); neckWireShaft.setAttribute('width','224'); neckWireTip.setAttribute('points','164,-2.2 172,0 164,2.2');\n      const gapMm = ")
R("fluoroScrewAP.setAttribute('opacity',l1>.02?'0.95':'0');","if(l1<=.02)F(fluoroScrewAP,248,-62,196,5);fluoroScrewAP.setAttribute('opacity','0.95');")
# ch10
R("distalDrillBit.setAttribute('opacity', '1');","A('distalDrillBit',clamp((p-.004)/.01));")
R("p > 0.3 ? '1' : '0');","p > 0.945 ? '1' : '0');")
R("const dp = p / 0.45;","const dp = clamp((p-.01) / 0.44);")
# ch11: jig comes off, cap goes on, then the final sweep
R("endCap.setAttribute('opacity', easeOut(clamp(p / 0.45)).toFixed(2));","{const j=clamp((p-.05)/.13); A('aimingJigGroup',.78*(1-j)); aimingJigGroup.setAttribute('transform',`translate(0, ${(-70*easeInOut(j)).toFixed(1)})`); const e=easeInOut(clamp((p-.2)/.2)); A('endCap',clamp(e*5)); endCap.setAttribute('y',lerp(130,180,e).toFixed(1));}")
R("apSweep.setAttribute('opacity', '0.85');","A('apSweep',.85*clamp((p-.45)/.03));")
R("hudText.textContent = 'VERIFIED: AP + LAT ✓';","hudText.textContent = p>.45?'VERIFIED: AP + LAT ✓':'END CAP (OPTIONAL)';")
R("const L=idx>=6&&idx<=9","const L=idx>=6&&idx<=9||idx===10&&p<.18")
R("const q=clamp((t-(window.__check||[0,0,0,0,0])[k-1])/0.3);","const q=on('c'+k,.3);")
R("    scrubber.value = t.toFixed(1);","    if(idx===1||idx===2||idx===11){const l=idx===1?'layerPositioning':idx===2?'layerMainSurg':'layerSummary'; A(l,clamp((W-(window.__cs||[])[idx])/.3));}\n    scrubber.value = t.toFixed(1);")
open('video/render.html','w').write(h)
