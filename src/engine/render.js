import { S, home } from '../store.js'
import { metrics } from './metrics.js'
let x, O = S
export let boxes = {}
export const init = canvas => { x = canvas.getContext('2d') }
function group(k,bx,by,w,h,fn){const t=O.pos[k],cx=bx+w/2,cy=by+h/2;boxes[k]={x:cx+t.x-w*t.s/2,y:cy+t.y-h*t.s/2,w:w*t.s,h:h*t.s};x.save();x.translate(cx+t.x,cy+t.y);x.scale(t.s,t.s);x.translate(-cx,-cy);fn();x.restore()}
const isDark=c=>{const n=parseInt(c.slice(1),16);return .3*(n>>16)+.6*(n>>8&255)+.1*(n&255)<90}
const contrast=c=>isDark(c)?'#ffffff':'#0A192F'
const second=c=>c==='#00D2B4'?'#99FF00':'#00D2B4'
function trace(g,pts,k,dot){const n=Math.max(2,Math.ceil(pts.length*k));g.beginPath();pts.slice(0,n).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();if(dot){g.beginPath();g.arc(...pts[n-1],dot,0,7);g.fill()}}
let layer
// Draw a map or graph line using the chosen text effect
function shape(pts,k,width,dot){const m=O.fx,col=O.col,X=pts.map(q=>q[0]),Y=pts.map(q=>q[1]),a=Math.min(...X),b=Math.min(...Y),c=Math.max(...X),d=Math.max(...Y)
const put=(color,w=width,dx=0,dy=0,g=x)=>{g.save();g.translate(dx,dy);g.strokeStyle=g.fillStyle=color;g.lineWidth=w;g.lineCap=g.lineJoin='round';trace(g,pts,k,dot&&dot+(w-width)/2);g.restore()}
x.save();if(m!=='shadow')x.shadowBlur=0
if(m==='outline'){layer??=document.createElement('canvas');layer.width=1080;layer.height=1920;const g=layer.getContext('2d');g.setTransform(x.getTransform());put(col,width+10,0,0,g);g.globalCompositeOperation='destination-out';put('#000',Math.max(2,width-2),0,0,g);x.setTransform(1,0,0,1,0,0);x.drawImage(layer,0,0)}
else if(m==='neon'){x.shadowColor='#ff2bd6';x.shadowBlur=45;put(col);put(col);x.shadowBlur=15;put(col)}
else if(m==='pop'){put('#ff3d8b',width,16,16);put(col)}
else if(m==='retro'){for(let i=18;i>0;i-=3)put('#e8542f',width,i,i);put(col)}
else if(m==='label'){x.fillStyle=col;x.fillRect(a-40,b-40,c-a+80,d-b+80);put(contrast(col))}
else if(m==='gradient'){const g=x.createLinearGradient(a,b,c,d||b+1);g.addColorStop(0,col);g.addColorStop(1,second(col));put(g)}
else if(m==='glitch'){const j=8*(1+Math.sin(performance.now()/90));put('#00e5ff',width,-j);put('#ff2b5e',width,j);put(col)}
else put(col)
x.restore()}
function fit(raw,bx,by,w,h,stretch){let a=1/0,b=1/0,cx=-1/0,d=-1/0;for(const[u,v]of raw){a=Math.min(a,u);b=Math.min(b,v);cx=Math.max(cx,u);d=Math.max(d,v)}
let sx=w/(cx-a||1),sy=h/(d-b||1);if(!stretch)sx=sy=Math.min(sx,sy);const ox=bx+(w-(cx-a)*sx)/2,oy=by+(h-(d-b)*sy)/2;return raw.map(([u,v])=>[ox+(u-a)*sx,oy+(d-v)*sy])}
function fx(s,X,Y,z,max,col){const m=O.fx,put=(dx=0,dy=0)=>x.fillText(s,X+dx,Y+dy,max),alt=contrast(col);
if(m!='shadow')x.shadowBlur=0;
if(m=='outline'){x.lineWidth=Math.max(3,z*.05);x.strokeStyle=col;x.strokeText(s,X,Y,max);return}
if(m=='neon'){x.shadowColor='#ff2bd6';x.shadowBlur=45;put();put();x.shadowBlur=15}
if(m=='pop'){x.fillStyle='#ff3d8b';put(z*.08,z*.08);x.fillStyle=col}
if(m=='retro'){x.fillStyle='#e8542f';for(let i=12;i>0;i-=2)put(i*z/150,i*z/150);x.fillStyle=col}
if(m=='label'&&s){const w=Math.min(x.measureText(s).width,max),l=x.textAlign=='center'?X-w/2:X;x.fillRect(l-z*.15,Y-z*.9,w+z*.3,z*1.15);x.fillStyle=alt}
if(m=='gradient'){const g=x.createLinearGradient(0,Y-z,0,Y);g.addColorStop(0,col);g.addColorStop(1,second(col));x.fillStyle=g}
if(m=='glitch'){const j=z*.04*(1+Math.sin(performance.now()/90));x.fillStyle='#00e5ff';put(-j);x.fillStyle='#ff2b5e';put(j);x.fillStyle=col}
put()}
export function draw(k){const{act,media,style,solid,pos}=O,sel=new Set(O.sel);const col=O.col,dark=isDark(col);
boxes={};x.shadowBlur=0;x.clearRect(0,0,1080,1920);if(solid){x.fillStyle=dark?'#E2E8F0':'#0A192F';x.fillRect(0,0,1080,1920)}
if(media){const w=media.videoWidth||media.width,h=media.videoHeight||media.height,s=Math.max(1080/w,1920/h);if(w)x.drawImage(media,(1080-w*s)/2,(1920-h*s)/2,w*s,h*s)}
x.fillStyle=x.strokeStyle=col;x.shadowColor=dark?'#fff8':'#0009';x.shadowBlur=18;x.lineCap=x.lineJoin='round';
const e=1-(1-k)**3,list=metrics(act,O.unit).filter(m=>sel.has(m[0])),val=m=>m[3](m[4]||O.motion!='count'?m[2]:m[2]*e);let idx=0;
const text=(s,X,Y,size,max,it)=>{const f=O.font,z=size*({'Press Start 2P':.55,Orbitron:.8,Pacifico:.8,'Space Mono':.8,'Permanent Marker':.85,Montserrat:.85}[f]||1);x.save();x.font=(it?'italic 700 ':'600 ')+z+"px '"+f+"',sans-serif";
const mo=O.motion,p=Math.min(1,Math.max(0,k*3-idx++*.08));
if(mo=='type')s=s.slice(0,Math.ceil(s.length*p));else if(mo!='count'){x.globalAlpha=Math.min(1,p*2);if(mo=='slide')Y+=(1-p)**3*120;if(mo=='bounce'){const q=p-1,b=1+2.7*q**3+1.7*q**2;x.translate(X,Y);x.scale(b,b);x.translate(-X,-Y)}}
fx(s,X,Y,z,max,col);x.restore()};
const n=list.length;let top=1780;x.textAlign='left';
const g0=Math.min(230,1000/(n||1)),g1=Math.min(230,900/(Math.ceil(n/2)||1));if(n)top=style=='Stack'?1840-g0*n:style=='Grid'?1840-g1*Math.ceil(n/2):1620;
if(n)group('stats',60,top,960,1840-top,()=>{if(style=='Stack'){const g=g0;list.forEach((m,i)=>{const y=top+g*i;text(m[1],80,y+g*.22,g*.2,900);text(val(m),80,y+g*.88,g*.72,920,1)})}
else if(style=='Grid'){const g=g1;x.textAlign='center';list.forEach((m,i)=>{const X=i==n-1&&n%2?540:290+(i%2)*500,y=top+g*(i/2|0);text(m[1],X,y+g*.22,g*.19,460);text(val(m),X,y+g*.8,g*.6,460,1)})}
else{shape([[64,1634],[1016,1634]],1,8);x.textAlign='center';const w=960/(n||1);list.forEach((m,i)=>{const X=60+w*(i+.5);text(val(m),X,1740,Math.min(130,w*.42),w-20,1);text(m[1],X,1800,Math.min(40,w*.15),w-20)})}});
if(sel.has('prof')&&act.gain!=null){let i=0;const raw=act.p.filter(q=>q.ele!=null).map(q=>[i++,q.ele]);const y=top-190;group('prof',80,y,920,140,()=>{shape(fit(raw,80,y,920,140,true),e,8)});top-=230}
if(sel.has('route')&&act.hasRoute!==false){const f=Math.cos(act.p[0].lat*Math.PI/180),pts=fit(act.p.map(q=>[q.lon*f,q.lat]),140,150,800,Math.max(300,top-250));const X=pts.map(q=>q[0]),Y=pts.map(q=>q[1]),a=Math.min(...X),b=Math.min(...Y);group('route',a,b,Math.max(...X)-a,Math.max(...Y)-b,()=>{shape(pts,k,14,24)})}}

// Draw an example at quarter size without touching the person's own settings
export function drawSample(ctx, opts, k) {
  const keep = [x, boxes]
  x = ctx
  O = { ...S, sel: ['dist', 'time', 'pace', 'route'], solid: true, unit: 'km', motion: 'count', pos: home(), ...opts }
  x.save(); x.scale(.25, .25); draw(k); x.restore()
  ;[x, boxes] = keep; O = S
}
