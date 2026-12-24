// Mesin Reel 3D Zakademia. Halaman menyediakan window.CFG = {rubrik, dur, blocks:[{a,b,eb,h,big?}], cams:[[t,[pos],[target]]], build(api)->update(t), src?:[a,b,text]}
(function(){
const C=window.CFG,W=1080,H=1920;
const css=`@font-face{font-family:F;font-weight:700;src:url(fraunces-latin-700-normal.woff2)}
@font-face{font-family:F;font-weight:600;src:url(fraunces-latin-600-normal.woff2)}
@font-face{font-family:I;font-weight:600;src:url(instrument-sans-latin-600-normal.woff2)}
@font-face{font-family:I;font-weight:700;src:url(instrument-sans-latin-700-normal.woff2)}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:#FFFBEA;font-family:I;color:#064E3B;position:relative}
canvas{position:absolute;inset:0}.ov{position:absolute;inset:0}
.brand{position:absolute;left:80px;top:110px;display:flex;gap:16px;align-items:center}.brand img{height:92px}
.pill{height:70px;padding:0 28px;border-radius:35px;background:#064E3B;color:#FFCF55;font-weight:700;font-size:32px;display:flex;align-items:center}
.blk{position:absolute;left:80px;right:80px;top:270px;opacity:0}
.eb{font-size:34px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#A86F00}
.h{font-family:F;font-weight:700;font-size:100px;line-height:1.04;letter-spacing:-.02em;margin-top:18px}
.h em{font-style:italic;font-weight:600;color:#A86F00}.big .h{font-size:230px;line-height:.95}
.w{display:inline-block;opacity:0;transform:translateY(60px)}
.src{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:600;color:#355F50;opacity:0}
.foot{position:absolute;left:80px;right:80px;bottom:70px;display:flex;justify-content:space-between;font-size:30px;font-weight:600;color:#355F50}.foot b{color:#064E3B}
.band{position:absolute;left:0;right:0;bottom:0;height:40px;background:#064E3B}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.innerHTML=`<canvas id="c" width="1080" height="1920"></canvas><div class="ov"><div class="brand"><img src="logo-color.png"><div class="pill">${C.rubrik}</div></div>
${C.blocks.map((b,i)=>`<div class="blk${b.big?' big':''}" id="b${i}"><div class="eb">${b.eb}</div><div class="h">${b.h}</div></div>`).join('')}
<div class="src" id="src">${C.src?C.src[2]:''}</div><div class="foot"><span>zakademia.com</span><b>@zakademia.official</b></div><div class="band"></div></div>`;
document.querySelectorAll('.h,.eb').forEach(el=>{el.innerHTML=el.innerHTML.replace(/(<br>|<em>.*?<\/em>|[^\s<]+)/g,m=>m=='<br>'?m:'<span class="w">'+m+'</span>')});
const ren=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});
ren.setSize(W,H,false);ren.setClearColor(0xFFFBEA,1);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputEncoding=THREE.sRGBEncoding;
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xFFFBEA,30,70);
const cam=new THREE.PerspectiveCamera(32,W/H,.1,200);
sc.add(new THREE.HemisphereLight(0xfff6dd,0xd8c79a,.75));
const sun=new THREE.DirectionalLight(0xffffff,.85);sun.position.set(6,14,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14});sc.add(sun);
const fl=new THREE.Mesh(new THREE.CircleGeometry(40,64),new THREE.MeshStandardMaterial({color:0xFFF3C8,roughness:1}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
const ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3),eio=x=>x<0?0:x>1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t;
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.45,metalness:.05},o));
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;sc.add(o);return o};
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(11);
// koin melayang latar
const N=110,coinG=new THREE.CylinderGeometry(.13,.13,.04,20);coinG.rotateX(Math.PI/2);
const coins=new THREE.InstancedMesh(coinG,M(0xD4A84B,{metalness:.6,roughness:.3}),N);coins.castShadow=true;sc.add(coins);
const P=[...Array(N)].map(()=>({x:(rnd()-.5)*18,y:rnd()*4+.4,z:(rnd()-.5)*10-5,s:rnd()*6.28,v:.3+rnd()*.6}));const dm=new THREE.Object3D();
function canvasTex(draw,w=512,h=512){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const api={THREE,sc,cam,M,mesh,ease,eio,lerp,rnd,canvasTex,coins:{hide:false}};
const upd=C.build(api);
function camAt(t){const K=C.cams;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const [t0,p0,q0]=K[i],[t1,p1,q1]=K[i+1];const u=eio((t-t0)/(t1-t0));
 cam.position.set(lerp(p0[0],p1[0],u),lerp(p0[1],p1[1],u),lerp(p0[2],p1[2],u));cam.lookAt(lerp(q0[0],q1[0],u),lerp(q0[1],q1[1],u),lerp(q0[2],q1[2],u));cam.updateMatrixWorld()}
window.frame=t=>{camAt(t);
 for(let i=0;i<N;i++){const p=P[i];dm.position.set(p.x,p.y+Math.sin(t*p.v+p.s)*.25,p.z);dm.rotation.set(t*p.v*2+p.s,t*p.v+p.s,0);dm.scale.setScalar(api.coins.hide?0.0001:Math.min(1,ease(t/.6)));dm.updateMatrix();coins.setMatrixAt(i,dm.matrix)}
 coins.instanceMatrix.needsUpdate=true;upd(t);ren.render(sc,cam);
 C.blocks.forEach((b,i)=>{const el=document.getElementById('b'+i);const last=i==C.blocks.length-1;const out=last?0:ease((t-(b.b-.4))/.4);
  el.style.opacity=t<b.a-.01?0:1-out;el.style.transform='translateY('+(-out*40)+'px)';
  el.querySelectorAll('.w').forEach((w,k)=>{const e=ease((t-b.a-.1-k*.07)/.5);w.style.opacity=e;w.style.transform='translateY('+(1-e)*60+'px)'})});
 if(C.src)document.getElementById('src').style.opacity=t>C.src[0]&&t<C.src[1]?1:0;
};
window.frame(0);
})();
