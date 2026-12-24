// Reels Zakademia gaya kuning (2027). Pakai: node tools/ig_reel2.js <spek.json> <keluaran-tanpa-ekstensi> [--still t1,t2,...]
// Spek: {rubrik, dur, scenes:[{a,b,eb,h1,pts:[],art}]}. 1080x1920, 30 fps, tanpa musik (trek senyap).
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');const {chromium}=require('playwright');
const {ART}=require('./ig_art2.js');
const ROOT=path.resolve(__dirname,'..'),F=path.join(__dirname,'ig','fonts'),LOGO=`file://${ROOT}/assets/images/logo-color.png`;
const FPS=30;const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const out=path.resolve(process.argv[3]);
const si=process.argv.indexOf('--still');const STILLS=si>0?process.argv[si+1].split(',').map(Number):null;
const art=k=>`<svg width="100%" height="100%" viewBox="0 0 532 520" xmlns="http://www.w3.org/2000/svg">${ART[k]()}</svg>`;
const ff=(fam,w,file)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url('file://${F}/${file}')}`;
const S=spec.scenes,D=spec.dur;
const html=`<!doctype html><html><head><meta charset="utf-8"><style>
${ff('Fraunces',600,'fraunces-latin-600-normal.woff2')}${ff('Fraunces',700,'fraunces-latin-700-normal.woff2')}${['500','600','700'].map(w=>ff('Instrument Sans',w,`instrument-sans-latin-${w}-normal.woff2`)).join('')}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:#FFFBEA;font-family:'Instrument Sans';color:#064E3B;position:relative}
.blob{position:absolute;border-radius:50%;background:#FFCF55}.b1{right:-260px;top:-220px;width:820px;height:820px;opacity:.85}.b2{left:-320px;bottom:120px;width:640px;height:640px;background:#F3B73F;opacity:.35}
.band{position:absolute;left:0;right:0;bottom:0;height:64px;background:#064E3B}
.brand{position:absolute;left:84px;top:120px;display:flex;align-items:center;gap:18px}.brand img{height:96px}
.pill{height:76px;padding:0 30px;border-radius:38px;background:#064E3B;color:#FFCF55;font-weight:700;font-size:34px;display:flex;align-items:center;letter-spacing:.02em}
.bar{position:absolute;left:84px;right:84px;top:262px;height:10px;border-radius:5px;background:rgba(6,78,59,.12)}.bar i{display:block;height:100%;width:0;border-radius:5px;background:#064E3B}
.sc{position:absolute;inset:0;opacity:0}
.eb{position:absolute;left:84px;right:84px;top:330px;color:#A86F00;font-size:36px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
h1{position:absolute;left:84px;right:84px;top:392px;font-family:'Fraunces';font-weight:700;font-size:108px;line-height:1.04;letter-spacing:-.02em}
h1 em{font-style:italic;font-weight:600;color:#A86F00}
.big h1{font-size:220px;line-height:1}
.ill{position:absolute;left:84px;right:84px;top:850px;height:600px;border-radius:72px 72px 72px 24px;overflow:hidden;border:12px solid #fff;box-shadow:0 34px 70px -30px rgba(6,40,26,.45);background:linear-gradient(135deg,#F2F5E6,#E3EEDC)}
.pts{position:absolute;left:84px;right:84px;top:1500px;display:flex;flex-direction:column;gap:18px}
.pt{display:flex;gap:22px;align-items:flex-start;font-size:42px;line-height:1.3;font-weight:600}.pt i{flex:none;width:54px;height:54px;margin-top:2px;border-radius:50%;background:#064E3B;color:#FFCF55;display:grid;place-items:center;font-style:normal;font-size:30px}
.foot{position:absolute;left:84px;right:84px;bottom:100px;display:flex;justify-content:space-between;font-size:32px;font-weight:600;color:#355F50}.foot b{color:#064E3B}
</style></head><body><div class="blob b1"></div><div class="blob b2"></div><div class="band"></div>
<div class="brand"><img src="${LOGO}"><div class="pill">${spec.rubrik}</div></div><div class="bar"><i id="pb"></i></div>
${S.map((s,i)=>`<div class="sc${s.big?' big':''}" id="s${i}"><div class="eb">${s.eb}</div><h1>${s.h1}</h1><div class="ill">${art(s.art)}</div><div class="pts">${(s.pts||[]).map(p=>`<div class="pt"><i>✓</i><span>${p}</span></div>`).join('')}</div></div>`).join('')}
<div class="foot"><span>zakademia.com</span><b>@zakademia.official</b></div>
<script>
const S=${JSON.stringify(S.map(s=>[s.a,s.b]))},D=${D};
const ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3);
window.frame=t=>{document.getElementById('pb').style.width=(Math.min(t/D,1)*100)+'%';
 S.forEach(([a,b],i)=>{const el=document.getElementById('s'+i);const last=i===S.length-1;
  const vin=i===0&&t<.05?1:ease((t-a)/.45),vout=last?1:1-ease((t-(b-.35))/.35);el.style.opacity=Math.max(0,Math.min(vin,vout));
  const parts=[el.querySelector('.eb'),el.querySelector('h1'),el.querySelector('.ill'),...el.querySelectorAll('.pt')];
  parts.forEach((p,k)=>{const e=i===0&&a===0&&t<.05?1:ease((t-a-.08*k-(k>=3?.35:0))/.5);p.style.opacity=e;p.style.transform='translateY('+((1-e)*40)+'px)'+(k===2?' scale('+(0.96+0.04*e+0.02*Math.max(0,(t-a)/(b-a)))+')':'');});});};
</script></body></html>`;
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'zk-reel-'));const tmp=path.join(dir,'reel.html');fs.writeFileSync(tmp,html);
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+tmp,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
 if(STILLS){for(const t of STILLS){await p.evaluate(t=>window.frame(t),t);await p.screenshot({path:`${out}-still-${t}.jpg`,type:'jpeg',quality:80});}await b.close();fs.rmSync(dir,{recursive:true});return;}
 const N=Math.round(D*FPS);for(let f=0;f<N;f++){await p.evaluate(t=>window.frame(t),f/FPS);await p.screenshot({path:path.join(dir,`f${String(f).padStart(4,'0')}.jpg`),type:'jpeg',quality:92});}
 await p.evaluate(t=>window.frame(t),2.2);await p.screenshot({path:out+'-cover.jpg',type:'jpeg',quality:92});await b.close();
 const tmpOut=out+'.part.mp4';
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(dir,'f%04d.jpg'),'-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-shortest','-c:v','libx264','-preset','veryfast','-profile:v','high','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-b:a','128k','-movflags','+faststart',tmpOut]);
 fs.renameSync(tmpOut,out+'.mp4');fs.rmSync(dir,{recursive:true});console.log('reel:',out+'.mp4',N,'bingkai');})();
