/* v5.1: iOS standalone geometry fallback and measured fixed chrome. */
(() => {
  'use strict';
  const root = document.documentElement;
  const header = document.querySelector('body > header');
  const player = document.getElementById('easyPlayer');
  const tabs = document.getElementById('bottomNav');
  const standalone = matchMedia('(display-mode: standalone)');
  const ios = /iPhone|iPod/.test(navigator.userAgent);
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden','true');
  probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;inset:0 auto auto 0;width:0;height:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
  document.body.append(probe);
  const put = (name, value) => { const v = Math.max(0, Math.ceil(value))+'px'; if(root.style.getPropertyValue(name)!==v) root.style.setProperty(name,v); };
  let pending=0;
  function update(){
    pending=0;
    const p=getComputedStyle(probe), vv=window.visualViewport;
    const isApp=ios&&(navigator.standalone===true||standalone.matches||!!document.fullscreenElement);
    const landscape=matchMedia('(orientation: landscape)').matches;
    const short=Math.min(screen.width,screen.height), long=Math.max(screen.width,screen.height);
    // Conservative clearance only for iPhone app shells that report missing insets.
    // If the OS already reserves the status-bar space, avoid adding it twice.
    const physicalHeight=landscape?short:long, physicalWidth=landscape?long:short;
    const edgeHeight=physicalHeight-window.innerHeight;
    const edgeWidth=physicalWidth-window.innerWidth;
    const islandLikely=long/Math.max(1,short)>1.9;
    const missingTop=parseFloat(p.paddingTop)<1, missingBottom=parseFloat(p.paddingBottom)<1;
    put('--fallback-top',isApp&&!landscape&&missingTop&&edgeHeight<45?(islandLikely?64:24):0);
    put('--fallback-bottom',isApp&&missingBottom&&islandLikely?(landscape?21:34):0);
    put('--fallback-left',isApp&&landscape&&islandLikely&&edgeWidth<60&&parseFloat(p.paddingLeft)<1?62:0);
    put('--fallback-right',isApp&&landscape&&islandLikely&&edgeWidth<60&&parseFloat(p.paddingRight)<1?62:0);
    // Use dynamic viewport height; account for an on-screen keyboard in dialogs.
    const keyboard=vv&&vv.scale<=1.01?Math.max(0,innerHeight-vv.height-vv.offsetTop):0;
    put('--keyboard-offset',keyboard>120?keyboard:0);
    put('--viewport-height',keyboard>120?vv.height:innerHeight);
    const height=el=>el&&getComputedStyle(el).display!=='none'?el.getBoundingClientRect().height:0;
    put('--header-height',height(header));
    put('--tabs-height',height(tabs));
    put('--player-height',height(player));
  }
  function schedule(){if(!pending)pending=requestAnimationFrame(update);}
  update();
  if('ResizeObserver' in window){const ro=new ResizeObserver(schedule);[header,player,tabs].filter(Boolean).forEach(el=>ro.observe(el));}
  ['resize','orientationchange','pageshow','fullscreenchange'].forEach(ev=>window.addEventListener(ev,schedule,{passive:true}));
  document.addEventListener('fullscreenchange',schedule);
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
  standalone.addEventListener?.('change',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
})();
