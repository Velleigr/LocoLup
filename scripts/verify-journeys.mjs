import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const out=path.resolve('.impeccable/review/journeys');await mkdir(out,{recursive:true});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=9337',`--user-data-dir=${path.join(out,'browser-profile')}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let socket;let seq=0;const pending=new Map();const errors=[];
try{
 let target;
 for(let i=0;i<40;i++){try{target=await(await fetch('http://127.0.0.1:9337/json/new?about:blank',{method:'PUT'})).json();break;}catch{await pause(250);}}
 if(!target)throw new Error('Chrome did not start');
 socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
 socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p?.reject(m.error);else p?.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description??''));};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');
 const shot=async name=>{const result=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(path.join(out,name+'.png'),Buffer.from(result.data,'base64'));};
 const go=async route=>{await send('Page.navigate',{url:'http://localhost:3100'+route});for(let i=0;i<80;i++){await pause(250);if(await evaluate(`document.readyState === "complete" && location.pathname===${JSON.stringify(route.split('?')[0])} && !!document.querySelector("main")`))break;}await evaluate('document.fonts.ready.then(()=>true)');await pause(800);};
 const layout=()=>evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,heading:document.querySelector("h1")?.textContent,bodyFont:getComputedStyle(document.querySelector(".journeyShell")).fontFamily,padding:getComputedStyle(document.querySelector(".journeyShell")).paddingTop,villageDisplay:document.querySelector(".villageExperience")&&getComputedStyle(document.querySelector(".villageExperience")).display,styles:[...document.styleSheets].map(s=>({href:s.href,rules:s.cssRules.length})),brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)})');
 for(const width of [1440,390]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
  await go('/ban-do');await shot(`map-${width}-closed`);console.log('map',await layout());
  await evaluate('document.querySelector("#province-search").focus()');
  await send('Input.insertText',{text:'phu yen'});await pause(250);
  assert.equal(await evaluate('document.querySelectorAll(".provinceResults button").length'),1);
  await evaluate('[...document.querySelectorAll(".provinceResults button")].find(b=>b.textContent.includes("Phú Yên")).click()');await pause(1800);
  assert.equal(await evaluate('document.querySelector(".mapRevealed").inert'),false);
  assert.equal(await evaluate('document.querySelectorAll(".mapPin").length'),9);
  if(width<600)await evaluate('document.querySelector(".mapVisual").scrollIntoView({behavior:"instant"})');
  await shot(`map-${width}-open`);
  console.log('pins',await evaluate('({count:document.querySelectorAll(".mapPin").length,inert:document.querySelector(".mapRevealed").inert})'));
  await evaluate('document.querySelector("#province-search").focus();document.querySelector("#province-search").select()');
  await send('Input.insertText',{text:'ha noi'});await pause(250);
  await evaluate('[...document.querySelectorAll(".provinceResults button")].find(b=>b.textContent.includes("Hà Nội")).click()');await pause(1600);console.log('unavailable',await evaluate('({message:document.querySelector(".mapStatus").textContent,inert:document.querySelector(".mapRevealed").inert})'));
  assert.equal(await evaluate('document.querySelector(".mapRevealed").inert'),true);
  await go('/kham-pha/thap-nghinh-phong');console.log('explore',await layout());await evaluate('window.scrollTo({top:document.querySelector(".scatterGallery").offsetTop+450,behavior:"instant"})');await pause(1000);await shot(`explore-${width}`);
  await go('/chuyen-dia-phuong');console.log('village',await layout());await shot(`village-${width}`);
  await evaluate('[...document.querySelectorAll(".arcCard")].find(b=>b.getAttribute("aria-label")==="Nước mắm Gành Đỏ").click()');await pause(2500);console.log('village selection',await evaluate('({heading:document.querySelector("h1").textContent,slug:new URL(location.href).searchParams.get("lang")})'));
  assert.equal(await evaluate('document.querySelector("h1").textContent'),'Nước mắm Gành Đỏ');
  assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
  await evaluate('document.querySelector("#dat-trai-nghiem").scrollIntoView({behavior:"instant"})');await pause(400);await shot(`booking-${width}`);
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await go('/kham-pha/thap-nhan');
 assert.equal(await evaluate('!!document.querySelector(".scatterStatic")'),true);
 await shot('explore-reduced-motion');
 assert.deepEqual(errors,[]);
 console.log('runtimeErrors',errors);
 await send('Browser.close');
}finally{socket?.close();chrome.kill();}
