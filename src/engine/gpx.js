export function parse(text){const d=new DOMParser().parseFromString(text,'application/xml');
const v=(e,n)=>{const q=e.getElementsByTagNameNS('*',n)[0];return q?parseFloat(q.textContent):null};
return [...d.getElementsByTagNameNS('*','trkpt')].map(e=>{const tm=e.getElementsByTagNameNS('*','time')[0];return{lat:+e.getAttribute('lat'),lon:+e.getAttribute('lon'),ele:v(e,'ele'),t:tm?Date.parse(tm.textContent):null,hr:v(e,'hr'),cad:v(e,'cad'),pow:v(e,'power')??v(e,'PowerInWatts'),temp:v(e,'atemp')}})}
function hav(a,b){const r=Math.PI/180,s=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return 12742000*Math.asin(Math.sqrt(s))}
export function stats(p){let dist=0,move=0,gain=0,max=0,ref=p[0].ele;const cum=[0];
for(let i=1;i<p.length;i++){const d=hav(p[i-1],p[i]),s=(p[i].t-p[i-1].t)/1000;dist+=d;cum.push(dist);if(s>0&&d/s>.5)move+=s;
const j=Math.max(0,i-5),w=(p[i].t-p[j].t)/1000;if(w>=4)max=Math.max(max,(dist-cum[j])/w);
const e=p[i].ele;if(e!=null){if(ref==null)ref=e;if(e-ref>2){gain+=e-ref;ref=e}else if(ref-e>2)ref=e}}
const all=k=>p.map(q=>q[k]).filter(n=>n!=null&&!isNaN(n)),avg=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null,top=a=>a.length?a.reduce((m,n)=>Math.max(m,n)):null;
const timed=p[0].t!=null;
return{p,dist,move:timed?move:null,elapsed:timed?(p.at(-1).t-p[0].t)/1000:null,gain:all('ele').length?gain:null,high:top(all('ele')),max:max||null,hr:avg(all('hr')),mhr:top(all('hr')),cad:avg(all('cad')),pow:avg(all('pow')),temp:avg(all('temp'))}}
export const clock=s=>{s=Math.round(s);const h=s/3600|0,m=s/60%60|0;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
