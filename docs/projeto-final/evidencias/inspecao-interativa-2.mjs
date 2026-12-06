import puppeteer from "puppeteer-core";
const BASE="http://127.0.0.1:3100"; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const b=await puppeteer.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
const p=await b.newPage(); await p.setViewport({width:320,height:640,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(BASE+"/casa-do-ipe/ajustes",{waitUntil:"networkidle0"});
await p.evaluate(()=>{[...document.querySelectorAll("label,button")].find(x=>/^200%$/.test((x.textContent||"").trim()))?.click()});
await sleep(300);
for (const path of ["/casa-do-ipe","/casa-do-ipe/ajustes","/casa-do-ipe/pedido","/entrar","/casa-do-ipe/prato/frango-com-amendoim"]) {
  await p.goto(BASE+path,{waitUntil:"networkidle0"}); await sleep(300);
  const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const bad=[];for(const e of document.querySelectorAll("body *")){const r=e.getBoundingClientRect();if(r.width>0&&r.right>W+1){bad.push((e.className&&String(e.className).slice(0,30)||e.tagName)+"|"+(e.textContent||"").trim().slice(0,25)+"|"+Math.round(r.right))}}return {sw:document.documentElement.scrollWidth,W,bad:bad.slice(0,6),n:bad.length}});
  console.log(path,JSON.stringify(r));
}
await p.goto(BASE+"/casa-do-ipe",{waitUntil:"networkidle0"});
await p.screenshot({path:"/tmp/ihc-figs/h-320-200.png"});
// busca sem resultado
const q=await b.newPage(); await q.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await q.goto(BASE+"/casa-do-ipe",{waitUntil:"networkidle0"}); await q.type("#search-input","xyzabc"); await sleep(600);
console.log("SEMRES:", await q.evaluate(()=>[...document.querySelectorAll("main p, main div")].map(e=>e.textContent.trim()).filter(t=>/nenhum|encontrad/i.test(t)).slice(0,3)));
// pedido: adicionar e enviar sem recarregar
await q.evaluate(()=>{const e=document.querySelector("#search-input");});
await q.goto(BASE+"/casa-do-ipe",{waitUntil:"networkidle0"});
await q.evaluate(()=>{[...document.querySelectorAll("button")].find(x=>/Adicionar ao pedido/i.test(x.textContent))?.click()}); await sleep(300);
await q.evaluate(()=>{[...document.querySelectorAll("a,button")].find(x=>/Meu pedido/i.test(x.textContent))?.click()}); await sleep(600);
console.log("PEDIDO:", q.url(), await q.evaluate(()=>document.querySelector("main")?.innerText.slice(0,500)));
await q.evaluate(()=>{[...document.querySelectorAll("button")].find(x=>/Enviar pedido/i.test(x.textContent))?.click()}); await sleep(500);
console.log("ENVIO:", await q.evaluate(()=>(document.querySelector(".toast")?.textContent||"")), "|", q.url());
await q.screenshot({path:"/tmp/ihc-figs/h-envio.png"});
await b.close();
