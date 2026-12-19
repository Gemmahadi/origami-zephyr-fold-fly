// Origami Zephyr: Fold & Fly — make.fun Best Flight Game
// Fold a paper plane step by step, throw it, then fly it through rings.
document.body.style.cssText='margin:0;height:100vh;background:#87ceeb;font-family:system-ui,sans-serif;overflow:hidden';
document.body.innerHTML=`<div style="max-width:480px;margin:0 auto;height:100%;position:relative">
<canvas id="c" width="480" height="800" style="width:100%;height:100%;display:block;touch-action:none"></canvas>
<div style="position:absolute;top:8px;left:10px;right:10px;color:#123;font-weight:800;display:flex;justify-content:space-between;font-size:15px;pointer-events:none"><span id="score">Rings 0/8</span><span id="wind">Wind →</span><span id="dist">0 m</span></div>
<div id="msg" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#123;text-align:center;background:#ffffff55;padding:20px">
<h1 style="font-size:36px;margin:0">✈️ Origami Zephyr</h1><h2 style="margin:4px">Fold &amp; Fly</h2>
<p>1. Pick a plane &nbsp; 2. Tap each fold in order &nbsp; 3. Swipe to throw<br>4. Then YOU fly it: drag / arrows, ride thermals, thread 8 rings!</p>
<div id="planes"></div></div></div>`;
const cv=document.getElementById('c') as HTMLCanvasElement,x=cv.getContext('2d')!;
const W=480,H=800;
const PLANES=[
 {name:'Dart',desc:'Fast, twitchy',speed:1.25,glide:.75,color:'#ffffff'},
 {name:'Bulldog',desc:'Stable, forgiving',speed:.95,glide:1.15,color:'#ffe9b8'},
 {name:'Stealth',desc:'Glides forever',speed:1.05,glide:1.45,color:'#dfe8ff'}];
let phase='pick',plane=PLANES[1],foldStep=0,frame=0,score=0,wind=1,windT=0,dist=0;
let p={x:90,y:320,vx:0,vy:0},rings:any[]=[],birds:any[]=[],thermals:any[]=[],clouds:any[]=[],keys:any={},touch:any=null,throwStart:any=null;
for(let i=0;i<14;i++)clouds.push({x:Math.random()*W,y:Math.random()*H,s:.5+Math.random()});
const planesEl=document.getElementById('planes')!;
PLANES.forEach((pl,i)=>{const b=document.createElement('button');
b.textContent='✈ '+pl.name+' — '+pl.desc;
b.style.cssText='display:block;margin:8px auto;background:#ffb020;border:0;border-radius:999px;padding:13px 28px;font-size:17px;font-weight:800;color:#3a2400;cursor:pointer';
b.onclick=()=>{plane=pl;phase='fold';foldStep=0;
document.getElementById('msg')!.innerHTML='<h1>Fold your '+pl.name+'</h1><p>Tap the glowing corner, 5 folds.</p>';};
planesEl.appendChild(b);});
function hud(){document.getElementById('score')!.textContent='Rings '+score+'/8';
document.getElementById('wind')!.textContent='Wind '+(wind>0?'→→':'←←');
document.getElementById('dist')!.textContent=Math.floor(dist)+' m';}
function end(win:boolean){phase='done';const m=document.getElementById('msg')!;m.style.display='flex';
m.innerHTML='<h1>'+(win?'🏆 Zephyr Champion!':'🌱 Soft Landing')+'</h1><p>Rings '+score+'/8 · Distance '+Math.floor(dist)+' m · Plane '+plane.name+'</p><button onclick="location.reload()" style="background:#ffb020;border:0;border-radius:999px;padding:14px 34px;font-size:18px;font-weight:800;color:#3a2400;cursor:pointer">Fold Another</button>';}
function launch(power:number){phase='fly';document.getElementById('msg')!.style.display='none';
p={x:70,y:430,vx:3*power*plane.speed,vy:-4*power};score=0;dist=0;rings=[];birds=[];thermals=[];hud();}
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();
const mx=(e.clientX-r.left)/r.width*W,my=(e.clientY-r.top)/r.height*H;
if(phase==='fold'){const tx=140+foldStep*50,ty=300+((foldStep%2)*90);
if(Math.hypot(mx-tx,my-ty)<70){foldStep++;
if(foldStep>=5){phase='throw';
document.getElementById('msg')!.innerHTML='<h1>Throw it!</h1><p>Swipe up-right on the screen, harder = farther.</p>';}}}
else if(phase==='throw'){throwStart={x:mx,y:my,t:Date.now()};}
else if(phase==='fly'){touch={x:mx,y:my};}});
cv.addEventListener('pointermove',e=>{if(phase==='fly'&&touch){const r=cv.getBoundingClientRect();
touch={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}});
cv.addEventListener('pointerup',e=>{const r=cv.getBoundingClientRect();
const mx=(e.clientX-r.left)/r.width*W,my=(e.clientY-r.top)/r.height*H;
if(phase==='throw'&&throwStart){const dx=mx-throwStart.x,dy=throwStart.y-my;
launch(Math.max(.6,Math.min(1.8,(dx+dy)/220)));throwStart=null;}
touch=null;});
addEventListener('keydown',e=>{keys[e.key]=true;
if(phase==='fold'&&e.key===' '){foldStep++;if(foldStep>=5)phase='throw';}
if(phase==='throw'&&e.key===' ')launch(1.2);});
addEventListener('keyup',e=>keys[e.key]=false);
function update(){frame++;
clouds.forEach(c=>{c.x-=c.s;if(c.x<-90){c.x=W+90;c.y=Math.random()*H;}});
if(phase!=='fly')return;
windT++;if(windT>60*7){windT=0;wind*=-1;hud();}
dist+=p.vx*.12;
p.vy+=.11/plane.glide;p.vx*=.995;p.vy*=.96;
if(keys.ArrowLeft)p.vx-=.45;if(keys.ArrowRight)p.vx+=.45;
if(keys.ArrowUp)p.vy-=.55;if(keys.ArrowDown)p.vy+=.5;
if(touch){p.vx+=(touch.x-p.x)*.008;p.vy+=(touch.y-p.y)*.01;}
p.x+=p.vx+wind*.6;p.y+=p.vy;
p.x=Math.max(30,Math.min(W-30,p.x));p.y=Math.max(50,Math.min(H-130,p.y));
if(frame%150===0)rings.push({x:W+50,y:120+Math.random()*420,r:34,hit:false});
if(frame%170===0)birds.push({x:W+40,y:90+Math.random()*380,v:2+Math.random()*2,ph:Math.random()*6});
if(frame%280===0)thermals.push({x:W+60,y:200+Math.random()*300,r:48});
rings.forEach(r=>{r.x-=3;if(!r.hit&&Math.hypot(r.x-p.x,r.y-p.y)<r.r){r.hit=true;score++;hud();
if(score>=8)end(true);}});
rings=rings.filter(r=>r.x>-60);
birds.forEach(b=>{b.x-=b.v;b.y+=Math.sin(frame*.08+b.ph)*1.6;
if(Math.hypot(b.x-p.x,b.y-p.y)<32){b.x=-99;p.vy+=3;dist=Math.max(0,dist-20);}});
birds=birds.filter(b=>b.x>-60);
thermals.forEach(t=>{t.x-=2.4;if(Math.hypot(t.x-p.x,t.y-p.y)<t.r)p.vy-=.5;});
thermals=thermals.filter(t=>t.x>-80);
if(p.y>=H-135&&p.vy>2.5)end(false);
hud();}
function drawPlane(px:number,py:number,scale:number,rot:number){x.save();x.translate(px,py);x.rotate(rot);x.scale(scale,scale);
x.fillStyle=plane.color;x.beginPath();x.moveTo(34,0);x.lineTo(-26,-16);x.lineTo(-14,0);x.lineTo(-26,16);x.closePath();x.fill();
x.strokeStyle='#8aa0b8';x.lineWidth=2;x.beginPath();x.moveTo(34,0);x.lineTo(-14,0);x.stroke();
x.fillStyle='#0002';x.beginPath();x.moveTo(34,0);x.lineTo(-14,0);x.lineTo(-26,16);x.closePath();x.fill();x.restore();}
function draw(){const g=x.createLinearGradient(0,0,0,H);
g.addColorStop(0,'#6ec6f5');g.addColorStop(.7,'#d8f3ff');g.addColorStop(1,'#b8e6a0');
x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle='#fff9';clouds.forEach(c=>{x.beginPath();x.ellipse(c.x,c.y,44*c.s,15*c.s,0,0,7);x.fill();});
x.fillStyle='#7ec850';x.fillRect(0,H-92,W,92);
x.fillStyle='#5da83c';for(let i=0;i<12;i++)x.fillRect(i*42,H-92,22,10);
if(phase==='fold'){x.fillStyle='#fff';x.save();x.translate(240,380);x.rotate(-.1);
x.fillRect(-110,-80,220,160);x.strokeStyle='#c9d6e2';x.strokeRect(-110,-80,220,160);
x.strokeStyle='#ffb020';x.lineWidth=3;
for(let i=0;i<foldStep;i++){x.beginPath();x.moveTo(-110+i*44,-80);x.lineTo(-66+i*44,80);x.stroke();}
x.restore();
const tx=140+foldStep*50,ty=300+((foldStep%2)*90);
x.strokeStyle='#ff5722';x.lineWidth=5;x.beginPath();
x.arc(tx,ty,26+Math.sin(frame*.15)*5,0,7);x.stroke();
x.fillStyle='#123';x.font='bold 20px system-ui';x.textAlign='center';
x.fillText('Fold '+(foldStep+1)+' / 5',240,580);}
if(phase==='throw'){drawPlane(150,470,2.2,-.4);
x.strokeStyle='#123';x.lineWidth=5;x.beginPath();x.moveTo(190,430);
x.quadraticCurveTo(300,320,400,300);x.stroke();
x.fillStyle='#123';x.beginPath();x.moveTo(400,300);x.lineTo(378,292);x.lineTo(386,316);x.fill();}
if(phase==='fly'||phase==='done'){
thermals.forEach(t=>{x.strokeStyle='#ffd27a';x.lineWidth=4;x.beginPath();
for(let a=0;a<12;a++){const r=a*3.4,ang=a*.7+frame*.08;
const px=t.x+Math.cos(ang)*r*.6,py=t.y+40-a*7;a?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();});
rings.forEach(r=>{x.strokeStyle=r.hit?'#37c978':'#ffcf3f';x.lineWidth=7;
x.beginPath();x.arc(r.x,r.y,r.r,0,7);x.stroke();});
birds.forEach(b=>{x.strokeStyle='#1f2a3a';x.lineWidth=5;x.beginPath();
const f=Math.sin(frame*.3+b.ph)*10;
x.moveTo(b.x-22,b.y+f);x.quadraticCurveTo(b.x-8,b.y-14,b.x,b.y);
x.quadraticCurveTo(b.x+8,b.y-14,b.x+22,b.y+f);x.stroke();});
drawPlane(p.x,p.y,1.15,Math.max(-.5,Math.min(.5,p.vy*.07)));}
}
function loop(){update();draw();requestAnimationFrame(loop);}
hud();loop();
