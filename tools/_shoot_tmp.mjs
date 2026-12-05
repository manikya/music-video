// usage: node shoot.mjs "02B1:0.5,10A:0.5" [qs] [debugcam]
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [,, spec, qs='', dcam=''] = process.argv;
const out='/private/tmp/claude-501/s/212363661117/scratchpad/dbg'; fs.mkdirSync(out,{recursive:true});
const browser = await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--enable-webgl','--hide-scrollbars']});
const page = await browser.newPage();
page.on('pageerror',e=>console.error('page error:',e.message));
page.on('console',m=>{ if(['error','warn'].includes(m.type())) console.error('console:',m.text()); });
await page.setViewport({width:1920,height:1080});
await page.goto(`http://localhost:5190/?record=1&clean=1${dcam?'&debugcam='+dcam:''}${qs?'&'+qs:''}`,{waitUntil:'networkidle0'});
await page.waitForFunction('window.previzReady===true',{timeout:90000});
const shots = await page.evaluate(()=>window.previz.shots);
for (const it of spec.split(',')) {
  const [id,u='0.5'] = it.split(':'); const s=shots.find(x=>x.id===id);
  const t = s.t0+(s.t1-s.t0)*(+u);
  const t0=Date.now();
  await page.evaluate(tt=>window.previz.renderAt(tt),t);
  await page.screenshot({path:`${out}/${id}_${u}.png`});
  console.log(id,u,(Date.now()-t0)+' ms');
}
await browser.close();
