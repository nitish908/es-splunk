const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on("pageerror",e=>console.log("ERR",e.message));await p.goto("file://"+__dirname+"/techstick_gps.html#still");
const d=await p.evaluate(()=>{const O=TT.splice(0),C=CAPS.splice(0);
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 // map background, larger
 c.save();c.translate(550,850);c.scale(1.08,1.08);c.translate(-540,-800);
 const q=pill;const T0=S[3]-.02;c.fillStyle='#9fd6f2';c.fillRect(-200,-400,1500,2500);map(T0);c.restore();
 // road strip in front
 c.fillStyle="#5c6470";c.fillRect(0,1395,1080,525);seg([[-9,1395],[1090,1395]],12);c.fillStyle="#fff";for(let i=0;i<5;i++){c.beginPath();c.roundRect(i*270-90,1800,160,24,8);c.fill()}
 c.save();c.translate(540,1690);c.scale(1.36,1.36);c.translate(-540,-FLOOR-76);car(505,1.1,0,{driver:1,face:"shock",pose:{hf:[88,-50],hb:[-88,-50],blink:0,tilt:0}});c.restore();
 // headline
 const big=(s,y,z,col)=>{c.font=`900 ${z}px ${FONT}`;c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";c.lineWidth=38;c.strokeStyle=INK;c.strokeText(s,540,y);c.fillStyle=col;c.fillText(s,540,y)};
 big("900 MILES",190,176,GOLD);big("WRONG WAY",365,150,"#fff");
 return cv.toDataURL("image/jpeg",.94)});fs.writeFileSync("thumbnail_1080x1920.jpg",Buffer.from(d.split(",")[1],"base64"));await b.close()})()
