// node render.js page.html out(base) dur [--still t1,t2]
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const [page,out,dur]=[path.resolve(process.argv[2]),path.resolve(process.argv[3]),+process.argv[4]];
const si=process.argv.indexOf('--still');const ST=si>0?process.argv[si+1].split(',').map(Number):null;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text())});p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto('file://'+page,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
 if(ST){for(const t of ST){await p.evaluate(t=>frame(t),t);await p.screenshot({path:`${out}-s${t}.jpg`,type:'jpeg',quality:80});}await b.close();return}
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'r3d-'));const N=Math.round(dur*30);const t0=Date.now();
 for(let f=0;f<N;f++){await p.evaluate(t=>frame(t),f/30);await p.screenshot({path:path.join(dir,`f${String(f).padStart(4,'0')}.jpg`),type:'jpeg',quality:92});}
 await p.evaluate(t=>frame(t),2.6);await p.screenshot({path:out+'-cover.jpg',type:'jpeg',quality:92});await b.close();
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','30','-i',path.join(dir,'f%04d.jpg'),'-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-shortest','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-b:a','128k','-movflags','+faststart',out+'.part.mp4']);
 fs.renameSync(out+'.part.mp4',out+'.mp4');fs.rmSync(dir,{recursive:true});console.log('done',N,'frames',(Date.now()-t0)/1000,'s');})();
