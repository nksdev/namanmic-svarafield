"""Chromium production smoke tests. Default: real local HTTP. --isolated: restricted test runners."""
import argparse, json, os, subprocess, sys, time, tempfile, re, struct, math, atexit
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--isolated',action='store_true');parser.add_argument('--preview-dir');args=parser.parse_args()
server=None
if not args.isolated:
    server=subprocess.Popen([sys.executable,str(ROOT/'tests/serve.py'),'8765']);atexit.register(lambda: server.terminate() if server.poll() is None else None);time.sleep(.6)
with tempfile.TemporaryDirectory() as td:
 standalone=Path(td)/'standalone.html';subprocess.run([sys.executable,str(ROOT/'tests/build-standalone.py'),str(standalone)],check=True);html=standalone.read_text()
 with sync_playwright() as p:
  launch={'args':['--no-sandbox','--autoplay-policy=no-user-gesture-required']};exe=os.environ.get('CHROMIUM_PATH')
  if exe:launch['executable_path']=exe
  browser=p.chromium.launch(**launch)
  def start(viewport,iphone=False,seed=None):
   options={'viewport':viewport,'screen':viewport,'accept_downloads':True,'is_mobile':iphone,'has_touch':iphone}
   if iphone:options['user_agent']='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15'
   context=browser.new_context(**options);page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
   if args.isolated:
    page.goto('about:blank');page.evaluate('''seed=>{const m=new Map(Object.entries(seed||{}));Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}''',seed or {})
    if iphone:page.evaluate("Object.defineProperty(navigator,'standalone',{get:()=>true})")
    page.set_content(html,wait_until='load')
   else:
    if seed:page.add_init_script('Object.entries('+json.dumps(seed)+').forEach(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,v)})')
    if iphone:page.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
    page.goto('http://127.0.0.1:8765/');page.wait_for_function('typeof presets!=="undefined"&&!!document.getElementById("dataDialog")')
   page.wait_for_timeout(250);return context,page,errors
  def wait(page,expr):page.wait_for_function(expr,timeout=10000)
  def check(label):print('PASS',label,flush=True)
  ctx,pg,errors=start({'width':1280,'height':800});assert pg.evaluate('presets.length===75&&types.length===37');check('preset and synthesis catalog')
  assert pg.evaluate('document.querySelectorAll("[id]").length===new Set([...document.querySelectorAll("[id]")].map(e=>e.id)).size');check('unique live DOM IDs')
  pg.locator('#easyQuickSounds [data-fplay="sac432"]').click();wait(pg,'mode==="session"');pg.locator('#easyVolUp').click();pg.wait_for_timeout(200);assert pg.evaluate('Math.abs(master.gain.value-FreqDSP.gainForPercent(13))<.002');pg.locator('#easyVolDown').click();pg.wait_for_timeout(180);assert pg.evaluate('Math.abs(master.gain.value-FreqDSP.gainForPercent(8))<.002');pg.locator('#easyPlay').click();wait(pg,'!!pausedPlayback');pg.locator('#easyPlay').click();wait(pg,'mode==="session"');pg.locator('#easyStop').click();wait(pg,'mode==="idle"');check('gain changes actual audio; pause/resume and stop')
  pg.evaluate("go('discovery');$('scanStart').value=369;$('scanEnd').value=369;$('scanMode').value='manual';$('scanDwell').value=3;$('startScan').click()");wait(pg,'mode==="scan"');pg.locator('#markScan').click();wait(pg,'db.ratings.length===1');assert pg.evaluate('FreqStore.snapshot().data.main.ratings[0].f===369');check('scanner persists rating in unified data')
  pg.evaluate("go('mixer');$('addCustomMix').click();$('mixName').value='test mix';$('saveMix').click()");assert pg.evaluate('FreqStore.snapshot().data.main.mixes.length===1');pg.evaluate("go('immersive');v4Tab('scene');$('sceneSave').click();v4Tab('routine');$('autoSave').click()");assert pg.evaluate('FreqStore.snapshot().data.immersive.scenes.length===1');assert pg.evaluate('FreqStore.snapshot().data.immersive.routines.length===1');check('mix, scene and routine saved into same snapshot')
  pg.evaluate("go('journal');$('journalText').value='=1+1';$('saveJournal').click()");assert pg.evaluate('FreqStore.snapshot().data.main.journal[0].text==="=1+1"');pg.evaluate("go('profile')");pg.locator('#dataOpen').click();assert pg.locator('#dataDialog').is_visible();
  with pg.expect_download() as info:pg.locator('#dataBackup').click()
  saved=json.loads(info.value.path().read_text());assert saved['version']==6 and len(saved['data']['immersive']['scenes'])==1 and len(saved['data']['main']['ratings'])==1;check('full export contains both legacy and workstation data')
  malformed=json.loads(json.dumps(saved));malformed['data']['immersive']['scenes'][0]['layers'][0]['level']=1000
  pg.locator('#dataRestore').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':json.dumps(malformed).encode()});wait(pg,'$("dataStatus").textContent.includes("Restore rejected")');assert pg.evaluate('FreqStore.snapshot().data.immersive.scenes.length===1');check('malformed nested backup rejected without data replacement')
  restored=json.loads(json.dumps(saved));restored['data']['main']['ratings'][0]['rating']=9;restored['data']['immersive']['scenes'][0]['name']='Restored forest'
  pg.locator('#dataRestore').set_input_files({'name':'good.json','mimeType':'application/json','buffer':json.dumps(restored).encode()});wait(pg,'FreqStore.snapshot().data.main.ratings[0]?.rating===9&&FreqStore.snapshot().data.immersive.scenes[0]?.name==="Restored forest"');check('validated complete restore')
  if pg.locator('#dataDialog').is_visible():pg.locator('#dataDialog [data-close]').click();pg.wait_for_timeout(150)
  pg.evaluate("go('mixer');layers=[validLayer({type:'tone',f:369,level:70}),validLayer({type:'tone',f:432,level:70})];renderMix();$('mixMinutes').value=.1");
  with pg.expect_download(timeout=20000) as w:pg.locator('#exportWav').click()
  wav=w.value.path().read_bytes();assert wav[:4]==b'RIFF' and wav[8:12]==b'WAVE';assert struct.unpack_from('<H',wav,22)[0]==2 and struct.unpack_from('<I',wav,24)[0]==44100;assert any(wav[44:]);check('non-silent 44.1kHz stereo WAV export')
  pg.evaluate("go('immersive');v4Tab('scene');$('scenePlay').click()");wait(pg,'mode==="scene"');assert pg.evaluate('live.length>1');pg.locator('#easyStop').click();check('multi-source forest scene playback')
  pg.evaluate("playLayers([{type:'tabla',f:220,level:50}],1800,'Long instrument')");wait(pg,'mode==="session"');assert pg.evaluate('live[0].nodes.length<10');pg.locator('#easyStop').click();check('30-minute instrument has bounded audio node count')
  pg.evaluate("go('home')");pg.wait_for_timeout(150);
  if args.preview_dir:pg.screenshot(path=str(Path(args.preview_dir)/'FreqNadi_v6_desktop.png'))
  if not args.isolated:
   wait(pg,'!!navigator.serviceWorker.controller');wait(pg,'FreqStore.status().mirror===true');ctx.set_offline(True);pg.reload();wait(pg,'presets.length===75');assert pg.evaluate('FreqStore.snapshot().data.main.ratings.length===1');ctx.set_offline(False);check('real-origin IndexedDB, persisted reload and offline shell')
  assert not errors,errors;ctx.close()
  # Mobile layout and controls: simulated notched and landscape, small screen, normal desktop.
  for w,h,ios in [(402,874,True),(874,402,True),(320,568,True),(430,932,False),(1280,800,False)]:
   ctx,pg,errors=start({'width':w,'height':h},ios);stats=pg.evaluate('''()=>{const r=id=>document.getElementById(id).getBoundingClientRect(),top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fallback-top'))||0;return {top,search:r('quickSearch').top,playerBottom:r('easyPlayer').bottom,tabsTop:r('bottomNav').top,tabsHeight:r('bottomNav').height,overflow:document.documentElement.scrollWidth>innerWidth}}''');assert not stats['overflow'],stats;assert stats['search']>=stats['top'],stats;assert not stats['tabsHeight'] or abs(stats['playerBottom']-stats['tabsTop'])<3,stats
   pg.locator('#quickSearch').click();assert pg.locator('#searchDialog [data-close]').is_visible();pg.locator('#searchDialog [data-close]').click();pg.wait_for_timeout(200);pg.evaluate("openDialog('zenDialog',false)");pg.wait_for_timeout(150);assert pg.locator('#zenDialog [data-close]').bounding_box()['y']>=stats['top'];pg.locator('#zenDialog [data-close]').click();assert not errors,errors
   if w==402 and h==874 and args.preview_dir:pg.screenshot(path=str(Path(args.preview_dir)/'FreqNadi_v6_mobile.png'))
   check(f'safe-area layout and dialog access {w}x{h}');ctx.close()
  browser.close()
if server:server.terminate();server.wait(timeout=5)
