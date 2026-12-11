/* SvaraField 6.0.1: finite, local media playback for lock-screen listening. */
(()=>{
'use strict';
const dialog=$('backgroundDialog'), audio=$('backgroundAudio'), select=$('backgroundSource'), prepare=$('backgroundPrepare'), play=$('backgroundPlay'), save=$('backgroundSave'), status=$('backgroundStatus');
const baseStop=stopSound, baseToggle=miniToggle, baseSleep=$('sleepStart').onclick;
let serial=0, url='', snapshot=null, phase='idle', previousAudioType=null, duration=0, started=false;
function note(s){status.textContent=s;msg(s)}
function sessionType(on){try{if(!navigator.audioSession)return;if(on){if(previousAudioType===null)previousAudioType=navigator.audioSession.type;navigator.audioSession.type='playback'}else if(previousAudioType!==null){navigator.audioSession.type=previousAudioType;previousAudioType=null}}catch(e){}}
function mediaState(state){try{if(navigator.mediaSession)navigator.mediaSession.playbackState=state}catch(e){}}
function reset(){++serial;phase='idle';started=false;audio.pause();audio.removeAttribute('src');audio.load();if(url){URL.revokeObjectURL(url);url=''}audio.hidden=true;play.disabled=true;save.hidden=true;save.removeAttribute('href');prepare.disabled=false;select.disabled=false;$('backgroundMinutes').disabled=false;sessionType(false)}
stopSound=function(clear=true){if(phase!=='idle')reset();return baseStop(clear)};
function getCurrent(){if(!lastPlayback||!['session','scene','mix'].includes(lastPlayback.kind)||!(mode===lastPlayback.kind||pausedPlayback))return null;const p=pausedPlayback||lastPlayback;return {label:p.label,items:JSON.parse(JSON.stringify(mode==='mix'&&layers.length?layers:p.items))}}
function open(){if(phase==='idle'){snapshot=getCurrent();select.innerHTML=(snapshot?'<option value="current">Current sound or mix</option>':'')+optionPresets();if(snapshot)select.value='current';else select.value='sleep';status.textContent='Choose a sound and prepare a finite audio track before locking your phone.'}openDialog('backgroundDialog')}
$('backgroundOpen').onclick=open;$('backgroundHome').onclick=open;
function makeTrack(buffer,seconds){const rate=buffer.sampleRate, frames=Math.round(seconds*rate), ch=2, blockFrames=buffer.length, block=new Int16Array(blockFrames*ch), a=buffer.getChannelData(0),b=buffer.getChannelData(1);
for(let i=0;i<blockFrames;i++){block[i*2]=Math.round(clamp(a[i],-1,1)*32767);block[i*2+1]=Math.round(clamp(b[i],-1,1)*32767)}
const header=new ArrayBuffer(44),v=new DataView(header),str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};str(0,'RIFF');v.setUint32(4,36+frames*4,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,frames*4,true);
const chunk=new Blob([block.buffer]);const parts=[header];let remaining=frames;while(remaining>=blockFrames){parts.push(chunk);remaining-=blockFrames}if(remaining){const tail=block.slice(0,remaining*2),fade=Math.min(remaining,Math.round(rate*.06));for(let i=0;i<fade;i++){let j=(remaining-fade+i)*2,k=1-(i+1)/fade;tail[j]=Math.round(tail[j]*k);tail[j+1]=Math.round(tail[j+1]*k)}parts.push(tail.buffer)}return new Blob(parts,{type:'audio/wav'})}
prepare.onclick=async()=>{
 if(phase==='rendering')return;
 const chosen=select.value==='current'?snapshot:{label:lookup(select.value).name,items:[lookup(select.value)]};
 if(!chosen?.items?.length)return note('Choose a sound first.');
 if(chosen.items.some(p=>p.type==='sweep'||p.automation))return note('Changing-frequency sweeps and automated routines require live playback. Choose a steady sound or mix.');
 const seconds=Number($('backgroundMinutes').value)*60;if(![60,120,300,600].includes(seconds))return;
 const items=JSON.parse(JSON.stringify(chosen.items)).slice(0,8),cfg={...spatialSettings},bypass=items.some(p=>p.type==='binaural'),gain=volume();
 if(bypass&&items.some(p=>p.position))return note('Use a direct-stereo binaural mix without positioned sources.');
 if(items.some(p=>p.position))cfg.mode='stereo';
 if(micStream||micPending||recorder?.state==='recording')return note('Stop microphone recording before preparing lock-screen audio.');
 if(sleepDeadline){if(!confirm('Replace the current sleep timer with the selected finite audio duration?'))return;cancelSleep()}
 $('stopall').click();const token=++serial;phase='rendering';mode='background';activeLabel=chosen.label;playDeadline=0;audioEnd=0;duration=seconds;
 prepare.disabled=true;select.disabled=true;$('backgroundMinutes').disabled=true;note('Preparing local audio. Keep the screen on until Ready.');
 try{
 const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!Offline)throw Error('Offline rendering is not supported.');
 const rate=32000,block=60,c=new Offline(2,rate*block,rate),g=c.createGain(),comp=c.createDynamicsCompressor();
 g.gain.value=gain;comp.threshold.value=-12;comp.ratio.value=12;comp.connect(g);
 spatialOutput(c,g,c.destination,cfg,bypass);
 await FreqNature.prewarm(c,items,()=>token===serial);if(token!==serial)return;
 items.forEach(p=>graph(c,comp,p,0,block,1/items.length));
 const buffer=await c.startRendering();if(token!==serial)return;
 const blob=makeTrack(buffer,seconds);if(token!==serial)return;
 url=URL.createObjectURL(blob);audio.src=url;audio.loop=false;audio.preload='auto';audio.hidden=false;save.href=url;save.download='svarafield-lock-screen.wav';save.hidden=false;phase='ready';play.disabled=false;note('Ready. Tap Play lock-screen audio, confirm sound is audible, then lock your phone.');renderPlayer();
 }catch(e){if(token===serial){stopSound(false);note('Unable to prepare audio: '+e.message)}}
};
async function start(){if(!url||!['ready','paused','playing'].includes(phase))return;sessionType(true);try{await audio.play()}catch(e){if(url){note('Tap Play again or save the WAV and play it in Files. '+e.message);sessionType(false)}}}
play.onclick=()=>{if(phase==='playing')audio.pause();else start()};
audio.addEventListener('play',()=>{if(!url)return;sessionType(true);phase='playing';started=true;playDeadline=Date.now()+Math.max(0,duration-audio.currentTime)*1000;try{if(navigator.mediaSession&&typeof MediaMetadata!=='undefined')navigator.mediaSession.metadata=new MediaMetadata({title:activeLabel,artist:'namanmic SvaraField',artwork:[{src:new URL('icon-192.png',location.href).href,sizes:'192x192',type:'image/png'}]})}catch(e){}mediaState('playing');note('Lock-screen audio playing. Use iPhone volume buttons.');renderPlayer()});
audio.addEventListener('pause',()=>{if(!url||phase!=='playing'||audio.ended)return;phase='paused';playDeadline=0;mediaState('paused');renderPlayer()});
audio.addEventListener('ended',()=>{if(!url)return;const title=activeLabel,seconds=duration;stopSound(false);done(title+' · lock-screen audio',seconds);status.textContent='Session completed.'});
audio.addEventListener('error',()=>{if(url)note('Media playback failed. Save the WAV and use Files or Safari.')});
audio.addEventListener('seeked',()=>{if(phase==='playing')playDeadline=Date.now()+Math.max(0,duration-audio.currentTime)*1000});
$('backgroundStop').onclick=()=>$('stopall').click();
miniToggle=function(){if(phase!=='idle'){if(phase==='playing')audio.pause();else if(phase==='ready'||phase==='paused')start();return}return baseToggle()};
$('v4MiniToggle').onclick=()=>miniToggle();
if(navigator.mediaSession)for(const [action,handler] of [['play',()=>{if(phase!=='idle')start();else if(pausedPlayback)miniToggle()}],['pause',()=>{if(phase==='playing')audio.pause();else if(phase==='idle'&&mode!=='idle')miniToggle()}],['stop',()=>$('stopall').click()]])try{navigator.mediaSession.setActionHandler(action,handler)}catch(e){}
$('sleepStart').onclick=()=>{if(phase!=='idle'){msg('Lock-screen audio already has a finite duration. Stop it to change the timer.');return}baseSleep()};
function renderPlayer(){if(phase==='idle')return false;const playing=phase==='playing',ready=phase==='ready',rendering=phase==='rendering';$('easyTrack').textContent=activeLabel||'Lock-screen audio';$('easyTrack').title=activeLabel||'Lock-screen audio';$('easyPlayerState').textContent=rendering?'PREPARING · KEEP SCREEN ON':ready?'READY · LOCK-SCREEN AUDIO':playing?'LOCK-SCREEN · '+fmt(Math.max(0,duration-audio.currentTime)):'PAUSED · LOCK-SCREEN';$('easyPlay').textContent=playing?'Ⅱ':'▶';$('easyPlay').disabled=rendering;$('easyPlay').setAttribute('aria-label',playing?'Pause lock-screen audio':'Play lock-screen audio');$('easyProgress').hidden=rendering;$('easyProgress').value=duration?clamp(audio.currentTime/duration,0,1):0;$('easyPlayer').classList.toggle('is-playing',playing);play.textContent=playing?'Pause lock-screen audio':'Play lock-screen audio';return true}
window.SvaraBackground={renderPlayer};
const volumeInput=$('volume'),oldVolume=volumeInput.oninput;volumeInput.oninput=()=>{oldVolume();if(phase!=='idle')msg('App gain changes apply to the next prepared track. Use device volume buttons for this track.')};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&phase==='playing'&&audio.paused&&!audio.ended){phase='paused';mediaState('paused');note('iOS paused the audio. Tap Play to resume.')}if(!document.hidden)renderPlayer()});
})();
