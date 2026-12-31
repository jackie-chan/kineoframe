import { clock } from './gpx.js'
export const metrics=(act,unit)=>{const mi=unit=='mi',U=mi?1609.344:1000,u=mi?'mi':'km',h=mi?3.28084:1,hu=mi?'ft':'m',a=act,sp=a.move?a.dist/a.move:null;
return[['dist','Distance',a.dist,n=>(n/U).toFixed(2)+' '+u],['time','Moving time',a.move,clock],['elapsed','Elapsed time',a.elapsed,clock],
['pace','Avg pace',sp&&U/sp,n=>clock(n)+' /'+u,1],['speed','Avg speed',sp,n=>(n*3600/U).toFixed(1)+' '+u+'/h'],['max','Max speed',a.max,n=>(n*3600/U).toFixed(1)+' '+u+'/h'],
['gain','Elevation gain',a.gain,n=>Math.round(n*h)+' '+hu],['high','Highest point',a.high,n=>Math.round(n*h)+' '+hu,1],['hr','Avg heart rate',a.hr,n=>Math.round(n)+' bpm'],['mhr','Max heart rate',a.mhr,n=>Math.round(n)+' bpm'],
['cad','Avg cadence',a.cad,n=>String(Math.round(n))],['pow','Avg power',a.pow,n=>Math.round(n)+' W'],['temp','Temperature',a.temp,n=>Math.round(mi?n*1.8+32:n)+(mi?' °F':' °C'),1]].filter(m=>m[2]!=null)};
