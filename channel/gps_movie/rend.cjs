const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const [k,n,N]=process.argv.slice(2).map(Number);const b=await chromium.launch();const p=await b.newPage();await p.goto("file://"+__dirname+"/techstick_gps.html#still");await p.evaluate(()=>document.fonts.ready);
for(let i=k;i<N;i+=n){const f=`fr/${String(i).padStart(4,"0")}.jpg`;if(fs.existsSync(f))continue;const d=await p.evaluate(t=>{seek(t);return document.getElementById("c").toDataURL("image/jpeg",.97)},i/30);fs.writeFileSync(f+".tmp",Buffer.from(d.split(",")[1],"base64"));fs.renameSync(f+".tmp",f)}await b.close()})()
