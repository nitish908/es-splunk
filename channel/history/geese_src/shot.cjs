// node shot.cjs WORLD WxH out_prefix t1 t2 ...
const {chromium}=require("playwright"),fs=require("fs");const [,,W,size,out,...ts]=process.argv;
(async()=>{const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on("console",m=>{if(m.type()!="log"&&!/GL Driver|readback/.test(m.text()))console.log(m.type(),m.text().slice(0,300))});p.on("pageerror",e=>{console.log("ERR",e.message,(e.stack||"").slice(0,500));process.exit(1)});
let t0=Date.now();await p.goto("http://127.0.0.1:8123/geese/index.html?capture&world="+W+"&size="+size);await p.waitForFunction(()=>window.__papercraft?.ready&&window.__seek,null,{timeout:170000});await p.evaluate(()=>window.__papercraft.ready);console.log("build",(Date.now()-t0)/1000,JSON.stringify(await p.evaluate(()=>window.__shots)));
if(process.env.THUMB)await p.evaluate(()=>{window.__THUMB=1});for(const t of ts){t0=Date.now();const u=await p.evaluate(t=>{__seek(t);return document.querySelector("canvas").toDataURL("image/jpeg",.93)},+t);fs.writeFileSync(`${out}_${(+t).toFixed(2).padStart(5,"0")}.jpg`,Buffer.from(u.split(",")[1],"base64"));console.log(t,Date.now()-t0)}
await b.close()})().catch(e=>{console.log("FAIL",e.message);process.exit(1)})
