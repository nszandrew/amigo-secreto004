// Presente em 3D. A página funciona sem este arquivo: se o WebGL falhar, fica o desenho em SVG.
import * as T from './vendor/three.module.min.js';
import {RoundedBoxGeometry as RB} from './vendor/RoundedBoxGeometry.js';

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage=document.getElementById('stage'),canvas=document.getElementById('gl');
const COLORS=window.COLORS;
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80);
scene.add(new T.HemisphereLight('#ffffff','#e2c9a4',2.1));
const sun=new T.DirectionalLight('#fff',2.3);sun.position.set(-3.5,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});sun.shadow.radius=6;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun);
const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.2}));floor.rotation.x=-Math.PI/2;floor.position.y=-.75;floor.receiveShadow=true;scene.add(floor);

const mat=(c,rough=.5)=>new T.MeshStandardMaterial({color:c,roughness:rough});
const blue=mat('#2e6bff',.45),ribbon=mat('#fff6e4',.55),ink=mat('#14171f',.9);
const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rb=(w,h,d,rad=.06)=>new RB(w,h,d,4,rad);

// Caixa aberta: fundo e quatro paredes, para os papéis caírem dentro.
const gift=new T.Group();scene.add(gift);
mesh(rb(2,.12,2),blue,gift,0,-.69,0);
for(const s of[1,-1]){
  mesh(rb(2,1.5,.13),blue,gift,0,0,s*.935);mesh(rb(.13,1.5,2),blue,gift,s*.935,0,0);
  mesh(rb(.38,1.47,.05,.02),ribbon,gift,0,0,s*1.005);mesh(rb(.05,1.47,.38,.02),ribbon,gift,s*1.005,0,0);
}
const lid=new T.Group();gift.add(lid);
mesh(rb(2.24,.44,2.24,.09),blue,lid);mesh(rb(.4,.47,2.28,.07),ribbon,lid);mesh(rb(2.28,.47,.4,.07),ribbon,lid);
const loop=()=>{
  const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.25,.72,1.1,.95,1.12,.38);s.bezierCurveTo(1.12,-.02,.45,-.06,0,0);
  const h=new T.Path();h.moveTo(.2,.1);h.bezierCurveTo(.42,.56,.94,.7,.95,.36);h.bezierCurveTo(.95,.1,.5,.06,.2,.1);s.holes.push(h);
  const g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:3,curveSegments:20});g.translate(0,0,-.15);return g};
const lg=loop();
for(const[ry,rz]of[[.25,.12],[Math.PI+.25,.12]]){const l=mesh(lg,ribbon,lid,0,.24,0);l.rotation.set(0,ry,rz)}
mesh(rb(.34,.3,.42,.1),ribbon,lid,0,.38,0);
const LID=.9;

// Etiqueta que sobe da caixa com a inicial de quem foi tirado.
const card=new T.Group();gift.add(card);card.visible=false;
mesh(rb(1.3,1.6,.06,.03),mat('#ffffff',.7),card);
const cv=document.createElement('canvas');cv.width=416;cv.height=512;const ctx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const face=new T.Mesh(new T.PlaneGeometry(1.22,1.5),new T.MeshBasicMaterial({map:tex,transparent:true}));face.position.z=.034;card.add(face);
function letter(ch){ctx.clearRect(0,0,416,512);ctx.fillStyle='#14171f';ctx.beginPath();ctx.arc(208,52,17,0,7);ctx.fill();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 300px Archivo,Arial Black,sans-serif';ctx.fillText(ch,208,300);tex.needsUpdate=true}

// Um papelzinho colorido por participante.
const bg=new T.IcosahedronGeometry(.29,1),balls=new Map();
const slot=i=>{const l=Math.floor(i/9),k=i%9;return[((k%3)-1)*.54+(l%2?.05:-.03),[.42,.72,.05][l],(Math.floor(k/3)-1)*.54]};
function setNames(list){
  for(const[n,b]of balls)if(!list.some(x=>x.name===n)){b.out=true;b.t=0;balls.delete(n);dying.push(b)}
  list.slice(0,27).forEach((x,i)=>{
    let b=balls.get(x.name);
    if(!b){const m=mat(COLORS[x.color],.8);m.flatShading=true;b={m:mesh(bg,m,gift),t:mode==='setup'&&!calm?-(list.length>4?i*.05:0):1,from:[-2.6,.9+Math.random()*.5,.8]};b.m.rotation.set(Math.random()*6,Math.random()*6,0);balls.set(x.name,b);b.m.visible=false}
    b.to=slot(i)});
}
const dying=[];

// Confete
const N=170,conf=new T.InstancedMesh(new T.PlaneGeometry(.13,.2),new T.MeshBasicMaterial({side:T.DoubleSide}),N),bits=[],d=new T.Object3D(),col=new T.Color();
conf.frustumCulled=false;conf.visible=false;scene.add(conf);
for(let i=0;i<N;i++){conf.setColorAt(i,col.set(i%6===5?'#ffffff':COLORS[i%COLORS.length]));bits.push({p:new T.Vector3(),v:new T.Vector3(),r:new T.Vector3()})}
function burst(){if(calm)return;conf.visible=true;for(const b of bits){b.p.set((Math.random()-.5)*.9,.7,(Math.random()-.5)*.9);const a=Math.random()*6.28,s=Math.random()*3.2;b.v.set(Math.cos(a)*s,6+Math.random()*6.5,Math.sin(a)*s+.8);b.r.set(Math.random()*9,Math.random()*9,Math.random()*9)}}

// Molas: cada valor persegue seu alvo.
const S={lidY:[2,2],lidX:[0,0],lidR:[0,0],yaw:[-.5,-.5],hop:[0,0],sq:[1,1],card:[-.4,-.4],spin:[0,0]};
for(const k in S)S[k]={x:S[k][0],to:S[k][1],v:0};
const spring=(s,k,c,dt)=>{s.v+=((s.to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt};
let mode='setup',drag=0,vel=0,clock=0,openAt=0;
function go(m,ch){
  if(m===mode&&m!=='open')return;mode=m;
  S.lidX.to=0;S.lidR.to=0;S.card.to=-.4;S.yaw.to=-.5;
  if(m!=='open'){if(lid.position.y>4){S.lidY.x=3;S.lidX.x=0;S.lidR.x=0;S.lidY.v=S.lidX.v=S.lidR.v=0}card.visible=false;conf.visible=false;S.card.x=-.4}
  S.lidY.to=m==='setup'?2:LID;if(m==='setup')S.lidR.to=.13;
  if(m==='open'){letter(ch||'');card.visible=true;openAt=clock;S.lidY.to=8;S.lidX.to=2.6;S.lidR.to=-2.6;S.card.to=1.55;S.spin.x=Math.PI*3;S.spin.to=0;S.yaw.to=-.18;S.sq.v=-5;drag=0;burst()}
  if(calm)for(const k in S){S[k].x=S[k].to;S[k].v=0}
  if(calm)kick();
}

function size(){
  const W=canvas.clientWidth,H=canvas.clientHeight,a=stage.getBoundingClientRect(),c=canvas.getBoundingClientRect();if(!W||!H)return;
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(W,H,false);cam.aspect=W/H;
  const cx=a.left-c.left+a.width/2,cy=a.top-c.top+a.height/2;
  const dist=Math.max(4.15*H/a.height,3.5*H/a.width)/(2*Math.tan(Math.PI/12));
  cam.position.set(0,.95+dist*.36,dist*.93);cam.lookAt(0,.95,0);cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateProjectionMatrix();kick();
}
new ResizeObserver(size).observe(canvas);new ResizeObserver(size).observe(stage);

let px=0,moved=0,down=false;
stage.addEventListener('pointerdown',e=>{down=true;px=e.clientX;moved=0;stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-px;px=e.clientX;moved+=Math.abs(dx);vel=dx*.011;drag+=vel;kick()});
const up=()=>{if(down&&moved<6){S.hop.v=5.5;S.sq.v=-4;kick()}down=false};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',()=>down=false);

function step(dt){
  clock+=dt;
  spring(S.lidY,mode==='open'?38:110,mode==='open'?7:13,dt);spring(S.lidX,30,7,dt);spring(S.lidR,30,7,dt);spring(S.yaw,30,9,dt);
  if(clock-openAt>.18||mode!=='open'){spring(S.card,70,10,dt);spring(S.spin,22,7,dt)}
  S.hop.v-=22*dt;S.hop.x+=S.hop.v*dt;if(S.hop.x<0){if(S.hop.v<-2.5)S.sq.v=-3;S.hop.x=0;S.hop.v=0}
  spring(S.sq,260,14,dt);
  if(!down){drag+=vel;vel*=.94;if(Math.abs(vel)<.0006)drag+=(Math.round(drag/6.2832)*6.2832-drag)*Math.min(1,dt*1.6)}
  const shake=mode==='shake'&&!calm;
  if(shake&&S.hop.x===0)S.hop.v=3.6;
  const idle=calm?0:clock;
  gift.position.y=S.hop.x;gift.rotation.set(0,S.yaw.x+drag+(shake?Math.sin(clock*9)*.35:Math.sin(idle*.7)*.1),shake?Math.sin(clock*24)*.09:0);
  const q=Math.max(.75,Math.min(1.2,S.sq.x)),w=1/Math.sqrt(q);gift.scale.set(w,q,w);gift.position.y-=.75*(1-q);
  lid.position.set(S.lidX.x,Math.max(LID,S.lidY.x)+(mode==='setup'?Math.sin(idle*1.6)*.05:0),0);lid.rotation.z=S.lidR.x;lid.visible=S.lidY.x<7;
  card.position.y=S.card.x;card.rotation.y=S.spin.x-gift.rotation.y+Math.sin(idle*1.3)*.12;const cs=Math.max(.02,Math.min(1,(S.card.x+.4)/1.1));card.scale.setScalar(cs);
  for(const b of balls.values()){
    if(mode==='open'){b.m.visible=false;continue}
    if(b.t<1){b.t=Math.min(1,b.t+dt/.55);b.m.visible=b.t>0;const t=Math.max(0,b.t);b.m.position.set(...b.to.map((v,i)=>b.from[i]+(v-b.from[i])*t));b.m.position.y+=Math.sin(t*Math.PI)*.45;b.m.rotation.x+=dt*8;if(b.t===1){S.sq.v=-2.2}}
    else{b.m.visible=true;b.m.position.lerp(new T.Vector3(...b.to),Math.min(1,dt*10));}
  }
  for(let i=dying.length;i--;){const b=dying[i];b.t+=dt*5;b.m.scale.setScalar(Math.max(.001,1-b.t));if(b.t>=1){gift.remove(b.m);b.m.material.dispose();dying.splice(i,1)}}
  if(conf.visible){let live=0;bits.forEach((b,i)=>{b.v.y-=8.5*dt;b.v.multiplyScalar(1-1.1*dt);if(b.v.y<-1.8)b.v.y=-1.8;b.p.addScaledVector(b.v,dt);d.position.copy(b.p);d.position.x+=Math.sin(clock*3+i)*.08;d.rotation.set(b.r.x+clock*4,b.r.y+clock*3,b.r.z);d.updateMatrix();conf.setMatrixAt(i,d.matrix);if(b.p.y>-9)live++});conf.instanceMatrix.needsUpdate=true;if(!live)conf.visible=false}
}
let last=0,left=0,raf=0;
function frame(t){raf=0;const dt=Math.min(.033,(t-last)/1000||.016);last=t;step(dt);r.render(scene,cam);if(!document.hidden&&seen&&(!calm||left-->0))raf=requestAnimationFrame(frame)}
function kick(){left=40;if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
let seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(canvas);
document.addEventListener('visibilitychange',()=>document.hidden||kick());
canvas.addEventListener('webglcontextlost',()=>document.documentElement.classList.remove('gl'));

window.gift3d={go,setNames:l=>{setNames(l);kick()}};
const q=window.giftQueue||{};if(q.names)setNames(q.names);if(q.mode)go(q.mode,q.ch);
size();document.documentElement.classList.add('gl');
