/* Pure helpers for bounded digital gain and short looping instrument synthesis. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FreqDSP=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Smooth power curve: retain the 0.50 digital ceiling; not calibrated acoustic SPL.
function gainForPercent(p){return .5*Math.pow(clamp(Number(p)||0,0,100)/100,1.4)}
function instrumentSamples(type,f,sr){const models={flute:[[1,.78],[2,.14],[3,.04]],sitar:[[1,.48],[2,.23],[3,.12],[4.01,.09],[5,.04]],tabla:[[1,.56],[1.51,.2],[2.02,.15],[3.1,.06]],chimes:[[1,.5],[2.01,.2],[2.76,.14],[4.1,.1]]};const spacing={flute:4,tabla:.65,sitar:1.8,chimes:3.7,melody:8}[type];if(!spacing)throw Error('Unknown instrument');const count=Math.round(sr*spacing),a=new Float32Array(count),tau=2*Math.PI;f=clamp(f,20,2000);for(let i=0;i<count;i++){let t=i/sr,d=spacing,parts=models[type],hz=f;if(type==='melody'){let note=Math.floor(t/2);t%=2;d=1.7;if(t>=d)continue;hz=f*2**([-12,-5,0,4][note]/12);parts=[[1,.35]]}let attack=type==='flute'?.18:type==='melody'?.08:.012;let e=Math.min(1,t/attack)*Math.exp(-3.8*Math.max(0,t-attack)/d)*Math.min(1,(d-t)/.045);let v=0;for(const [ratio,amp] of parts){if(hz*ratio<sr*.45)v+=amp*Math.sin(tau*hz*ratio*t)}a[i]=v*e*.85;}return a}
function trimCache(cache,budget){let bytes=0;for(const b of cache.values())bytes+=b.length*b.numberOfChannels*4;while(bytes>budget&&cache.size>1){const k=cache.keys().next().value,b=cache.get(k);bytes-=b.length*b.numberOfChannels*4;cache.delete(k)}return bytes}
return {gainForPercent,instrumentSamples,trimCache};
});
