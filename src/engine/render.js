import { S } from '../store.js'
import { metrics } from './metrics.js'
let x
export let boxes = {}
export const init = canvas => { x = canvas.getContext('2d') }
function group(k,bx,by,w,h,fn){const t=S.pos[k],cx=bx+w/2,cy=by+h/2;boxes[k]={x:cx+t.x-w*t.s/2,y:cy+t.y-h*t.s/2,w:w*t.s,h:h*t.s};x.save();x.translate(cx+t.x,cy+t.y);x.scale(t.s,t.s);x.translate(-cx,-cy);fn();x.restore()}
function line(pts,k){const n=Math.max(2,Math.ceil(pts.length*k));x.beginPath();pts.slice(0,n).forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke();return pts[n-1]}
function fit(raw,bx,by,w,h,stretch){let a=1/0,b=1/0,cx=-1/0,d=-1/0;for(const[u,v]of raw){a=Math.min(a,u);b=Math.min(b,v);cx=Math.max(cx,u);d=Math.max(d,v)}
let sx=w/(cx-a||1),sy=h/(d-b||1);if(!stretch)sx=sy=Math.min(sx,sy);const ox=bx+(w-(cx-a)*sx)/2,oy=by+(h-(d-b)*sy)/2;return raw.map(([u,v])=>[ox+(u-a)*sx,oy+(d-v)*sy])}
function fx(s,X,Y,z,max,col){const m=S.fx,put=(dx=0,dy=0)=>x.fillText(s,X+dx,Y+dy,max),alt=col=='#0A192F'?'#ffffff':'#0A192F';
if(m!='shadow')x.shadowBlur=0;
if(m=='outline'){x.lineWidth=Math.max(3,z*.05);x.strokeStyle=col;x.strokeText(s,X,Y,max);return}
if(m=='neon'){x.shadowColor='#ff2bd6';x.shadowBlur=45;put();put();x.shadowBlur=15}
if(m=='pop'){x.fillStyle='#ff3d8b';put(z*.08,z*.08);x.fillStyle=col}
if(m=='retro'){x.fillStyle='#e8542f';for(let i=12;i>0;i-=2)put(i*z/150,i*z/150);x.fillStyle=col}
if(m=='label'&&s){const w=Math.min(x.measureText(s).width,max),l=x.textAlign=='center'?X-w/2:X;x.fillRect(l-z*.15,Y-z*.9,w+z*.3,z*1.15);x.fillStyle=alt}
if(m=='gradient'){const g=x.createLinearGradient(0,Y-z,0,Y);g.addColorStop(0,col);g.addColorStop(1,col=='#00D2B4'?'#99FF00':'#00D2B4');x.fillStyle=g}
if(m=='glitch'){const j=z*.04*(1+Math.sin(performance.now()/90));x.fillStyle='#00e5ff';put(-j);x.fillStyle='#ff2b5e';put(j);x.fillStyle=col}
put()}
export function draw(k){const{act,media,style,solid,pos}=S,sel=new Set(S.sel);const col=S.col,dark=col=='#0A192F';
boxes={};x.shadowBlur=0;x.clearRect(0,0,1080,1920);if(solid){x.fillStyle=dark?'#E2E8F0':'#0A192F';x.fillRect(0,0,1080,1920)}
if(media){const w=media.videoWidth||media.width,h=media.videoHeight||media.height,s=Math.max(1080/w,1920/h);if(w)x.drawImage(media,(1080-w*s)/2,(1920-h*s)/2,w*s,h*s)}
x.fillStyle=x.strokeStyle=col;x.shadowColor=dark?'#fff8':'#0009';x.shadowBlur=18;x.lineCap=x.lineJoin='round';
const e=1-(1-k)**3,list=metrics(act,S.unit).filter(m=>sel.has(m[0])),val=m=>m[3](m[4]||S.motion!='count'?m[2]:m[2]*e);let idx=0;
const text=(s,X,Y,size,max,it)=>{const f=S.font,z=size*({'Press Start 2P':.55,Orbitron:.8,Pacifico:.8,'Space Mono':.8,'Permanent Marker':.85,Montserrat:.85}[f]||1);x.save();x.font=(it?'italic 700 ':'600 ')+z+"px '"+f+"',sans-serif";
const mo=S.motion,p=Math.min(1,Math.max(0,k*3-idx++*.08));
if(mo=='type')s=s.slice(0,Math.ceil(s.length*p));else if(mo!='count'){x.globalAlpha=Math.min(1,p*2);if(mo=='slide')Y+=(1-p)**3*120;if(mo=='bounce'){const q=p-1,b=1+2.7*q**3+1.7*q**2;x.translate(X,Y);x.scale(b,b);x.translate(-X,-Y)}}
fx(s,X,Y,z,max,col);x.restore()};
const n=list.length;let top=1780;x.textAlign='left';
const g0=Math.min(230,1000/(n||1)),g1=Math.min(230,900/(Math.ceil(n/2)||1));if(n)top=style=='Stack'?1840-g0*n:style=='Grid'?1840-g1*Math.ceil(n/2):1620;
if(n)group('stats',60,top,960,1840-top,()=>{if(style=='Stack'){const g=g0;list.forEach((m,i)=>{const y=top+g*i;text(m[1],80,y+g*.22,g*.2,900);text(val(m),80,y+g*.88,g*.72,920,1)})}
else if(style=='Grid'){const g=g1;x.textAlign='center';list.forEach((m,i)=>{const X=i==n-1&&n%2?540:290+(i%2)*500,y=top+g*(i/2|0);text(m[1],X,y+g*.22,g*.19,460);text(val(m),X,y+g*.8,g*.6,460,1)})}
else{x.fillRect(60,1630,960,8);x.textAlign='center';const w=960/(n||1);list.forEach((m,i)=>{const X=60+w*(i+.5);text(val(m),X,1740,Math.min(130,w*.42),w-20,1);text(m[1],X,1800,Math.min(40,w*.15),w-20)})}});
if(sel.has('prof')&&act.gain!=null){let i=0;const raw=act.p.filter(q=>q.ele!=null).map(q=>[i++,q.ele]);const y=top-190;group('prof',80,y,920,140,()=>{x.lineWidth=8;line(fit(raw,80,y,920,140,true),e)});top-=230}
if(sel.has('route')&&act.hasRoute!==false){const f=Math.cos(act.p[0].lat*Math.PI/180),pts=fit(act.p.map(q=>[q.lon*f,q.lat]),140,150,800,Math.max(300,top-250));const X=pts.map(q=>q[0]),Y=pts.map(q=>q[1]),a=Math.min(...X),b=Math.min(...Y);group('route',a,b,Math.max(...X)-a,Math.max(...Y)-b,()=>{x.lineWidth=14;const end=line(pts,k);x.beginPath();x.arc(...end,24,0,7);x.fill()})}}
