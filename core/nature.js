/* Shared nature synthesis, usable in a worker or main thread. */
const natureCache=new Map();
function natureBuffer(c,type){
 const sr=c.sampleRate,key=type+'@'+sr;if(natureCache.has(key)){const hit=natureCache.get(key);natureCache.delete(key);natureCache.set(key,hit);return hit}
 const seconds=24, n=Math.floor(sr*seconds), overlap=Math.floor(sr*.8), total=n+overlap;
 const cfg={forest:[.24,.13,.03,.17,10,8,0,0],birds:[.09,.025,0,.04,18,0,0,0],river:[.12,.57,0,.02,4,0,0,0],waterfall:[.08,.85,.01,0,0,0,0,0],woodrain:[.24,.16,.57,.035,2,0,0,0],nightforest:[.18,.06,0,.27,1,19,0,3],meadow:[.44,.025,0,.16,8,13,0,0],coast:[.24,.6,0,0,0,0,0,0],thunder:[.13,.08,.48,0,0,0,3,0],pond:[.10,.22,0,.19,2,10,0,6],rain:[.07,.04,.8,0,0,0,0,0],ocean:[.13,.68,0,0,0,0,0,0],wind:[.76,0,0,0,0,0,0,0],stream:[.06,.64,0,0,0,0,0,0],fire:[.035,0,0,0,0,0,0,0]}[type];
 const [wind,water,rain,insect,birds,crickets,thunders,frogs]=cfg, left=new Float32Array(total),right=new Float32Array(total);
 let seed=2166136261;for(const ch of type)seed=Math.imul(seed^ch.charCodeAt(0),16777619);function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}const tau=2*Math.PI, rand=(a,b)=>a+(b-a)*rnd();
 // Frequency-selective noise beds, slow ocean envelopes, decorrelated stereo.
 const alpha=f=>1-Math.exp(-tau*f/sr);const a1=alpha(75),a2=alpha(420),a3=alpha(1800),a4=alpha(4200);let shared=0;
 for(let ch=0;ch<2;ch++){let out=ch?right:left,lo=0,mid=0,hi=0,air=0;for(let i=0;i<total;i++){let t=i/sr,w=rnd()*2-1;lo+=a1*(w-lo);mid+=a2*(w-mid);hi+=a3*(w-hi);air+=a4*(w-air);let gust=.64+.22*Math.sin(tau*.13*t+.9*ch)+.12*Math.sin(tau*.31*t+ch);let swell=(type==='ocean'||type==='coast')?.48+.42*(.5+.5*Math.sin(tau*.14*t+.3*ch)):1;let rip=.84+.16*Math.sin(tau*.89*t+ch);let v=wind*gust*(lo*3+mid*.55)+water*swell*rip*(lo*1.3+mid*1.8+(air-mid)*.46)+rain*(w*.12+(air-mid)*.75)+insect*(hi-mid)*.16;if(type==='fire')v+=lo*.5+(rnd()<.0007?rand(-.32,.32):0);out[i]=v*.65;}}
 function event(t,d,pan,fn){let begin=Math.floor(t*sr),count=Math.floor(d*sr),l=Math.sqrt((1-pan)/2),r=Math.sqrt((1+pan)/2);for(let k=0;k<count;k++){let pos=(begin+k)%total,v=fn(k/sr,k/count);left[pos]+=v*l;right[pos]+=v*r}}
 function chirp(t,d,f0,f1,pan,amp,kind=0){event(t,d,pan,(x,q)=>{let ph=tau*(f0*x+(f1-f0)*x*x/(2*d)),env=Math.sin(Math.PI*q)**1.5;return amp*env*(Math.sin(ph)+.24*Math.sin(2*ph+.3)+.10*Math.sin(3*ph))*(kind?.65+.35*Math.sin(tau*32*x)**2:1)})}
 for(let i=0;i<birds;i++){let t=rand(.4,seconds-1),pan=rand(-.85,.85),f=rand(750,1780),notes=2+Math.floor(rnd()*4);for(let k=0;k<notes;k++)chirp(t+k*rand(.10,.17),rand(.075,.145),f*rand(.85,1.15),f*rand(.72,1.35),pan,rand(.045,.095),k%2)}
 for(let i=0;i<crickets;i++){let t=rand(0,seconds-.5),pan=rand(-.9,.9),f=rand(1450,1980);for(let k=0;k<3;k++)chirp(t+k*.095,.055,f,f*.99,pan,.018,1)}
 for(let i=0;i<frogs;i++){let t=rand(0,seconds-1),owl=type==='nightforest';chirp(t,owl?.55:.22,owl?280:130,owl?220:105,rand(-.7,.7),owl?.055:.045,1)}
 if(water>.1||rain>.1){let count=Math.floor(110*(water+rain));for(let i=0;i<count;i++){let t=rand(0,seconds),f=rand(270,1250);chirp(t,rand(.025,.08),f,f*.55,rand(-.95,.95),rand(.008,.035))}}
 for(let i=0;i<thunders;i++){let t=rand(1,seconds-4);let low=0;event(t,rand(2.3,3.8),rand(-.5,.5),(x,q)=>{low+=a1*((rnd()*2-1)-low);return .28*Math.sin(Math.PI*q)**2*(low*2+.12*Math.sin(tau*43*x))})}
 const buf=c.createBuffer(2,n,sr);for(let ch=0;ch<2;ch++){const src=ch?right:left,out=buf.getChannelData(ch);for(let i=0;i<n;i++){let v=src[i];if(i<overlap){let mix=.5-.5*Math.cos(Math.PI*i/overlap);v=src[n+i]*(1-mix)+v*mix}out[i]=Math.tanh(v*.95)*.78;}}
 natureCache.set(key,buf);FreqDSP.trimCache(natureCache,32*1024*1024);return buf;
}

