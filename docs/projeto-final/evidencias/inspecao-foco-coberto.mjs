import puppeteer from "puppeteer-core";
const BASE="http://127.0.0.1:3100"; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const b=await puppeteer.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:true});
async function run(w,h,scale,label){
  const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  if(scale){await p.goto(BASE+"/casa-do-ipe/ajustes",{waitUntil:"networkidle0"});await p.evaluate(()=>{[...document.querySelectorAll("label,button")].find(x=>/^200%$/.test((x.textContent||"").trim()))?.click()});await sleep(300);}
  await p.goto(BASE+"/casa-do-ipe",{waitUntil:"networkidle0"}); await sleep(300);
  let obscured=[],total=0;
  for(let i=0;i<45;i++){
    await p.keyboard.press("Tab"); await sleep(60);
    const r=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const r=e.getBoundingClientRect();const cx=Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),cy=r.top+r.height/2;const top=document.elementFromPoint(cx,cy);const covered=!(top&&(e===top||e.contains(top)||top.contains(e)));return {id:e.id+"/"+e.tagName+"/"+String(e.className).slice(0,30),y0:Math.round(r.top),h:Math.round(r.height),vh:innerHeight,t:(e.getAttribute("aria-label")||e.textContent||"").trim().slice(0,30),covered,y:Math.round(cy),out:cy<0||cy>innerHeight}});
    if(!r)continue; total++; if(r.covered||r.out) obscured.push(JSON.stringify(r)+(r.out?" [fora da tela]":" [coberto]"));
  }
  console.log(label,"paradas:",total,"cobertas/fora:",obscured.length,obscured.slice(0,8));
  await p.close();
}
await run(390,844,false,"390x844 @100%");
await run(320,640,true,"320x640 @200%");
await b.close();
