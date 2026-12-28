// The TechStick movie-style character: jointed limbs, faces, pose blending.
// Taken from wifi_movie/scene_template.html. Copy next to a scene and: import { createStick } from "./rig.js";
import { clamp, lerp, TAU } from "/core/runtime/motion.js";

export function createStick(c){
const INK="#111216", mix=(a,b,k)=>a+(b-a)*k;
// ================= the articulated TechStick =================
const R=80, TORSO=138, UA=82, FA=82, TH=108, SH=108;
function ik(rx,ry,tx,ty,l1,l2,bend){ let dx=tx-rx,dy=ty-ry,d=Math.hypot(dx,dy)||1; const m=l1+l2-1; if(d>m){tx=rx+dx*m/d;ty=ry+dy*m/d;d=m;dx=tx-rx;dy=ty-ry;}
  d=Math.max(d,Math.abs(l1-l2)+1); const a=Math.atan2(dy,dx), b=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  return [[rx+Math.cos(a+b*bend)*l1, ry+Math.sin(a+b*bend)*l1],[tx,ty]]; }
function seg(pts,w){ c.strokeStyle=INK; c.lineWidth=w; c.lineCap="round"; c.lineJoin="round"; c.beginPath(); c.moveTo(...pts[0]); for(let i=1;i<pts.length;i++) c.lineTo(...pts[i]); c.stroke(); }
function circle(x,y,r,fill,stroke,lw=8){ c.beginPath(); c.arc(x,y,r,0,TAU); if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();} }
function ell(x,y,rx,ry,fill,rot=0){ c.beginPath(); c.ellipse(x,y,rx,ry,rot,0,TAU); c.fillStyle=fill; c.fill(); }
function rrect(x,y,w,h,r,fill,stroke,lw=8){ c.beginPath(); c.roundRect(x,y,w,h,r); if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();} }

// pose: hip (x,y), lean, hands relative to shoulder, feet in world, head tilt, facing, face
function skeleton(p){
  const hx=p.x, hy=p.y, nx=hx+Math.sin(p.lean)*TORSO, ny=hy-Math.cos(p.lean)*TORSO;
  const sx=hx+(nx-hx)*0.88, sy=hy+(ny-hy)*0.88;
  const headA=p.lean*0.5+p.tilt, headX=nx+Math.sin(headA)*(R*0.92), headY=ny-Math.cos(headA)*(R*0.92);
  const arm=(hand,back)=>{ const [e,h]=ik(sx,sy,sx+hand[0],sy+hand[1],UA,FA,p.dir*(back?0.9:1)); return [[sx,sy],e,h]; };
  const leg=(foot,back)=>{ const ox=hx+(back?-14:14)*p.dir; const [k,f]=ik(ox,hy,foot[0],foot[1],TH,SH,-p.dir); return [[ox,hy],k,f]; };
  return { nx,ny,hx,hy,headX,headY,headA, aB:arm(p.hb,true), aF:arm(p.hf,false), lB:leg(p.fb,true), lF:leg(p.ff,false) };
}
function drawLimbs(s,p,which){ if(which==="back"){ seg(s.lB,24); ell(s.lB[2][0]+16*p.dir,s.lB[2][1],30,18,INK); seg(s.aB,21); circle(s.aB[2][0],s.aB[2][1],17,INK); }
  else { seg(s.lF,26); ell(s.lF[2][0]+16*p.dir,s.lF[2][1],32,19,INK); seg(s.aF,23); circle(s.aF[2][0],s.aF[2][1],19,INK); } }
function drawStick(p){
  const s=skeleton(p);
  drawLimbs(s,p,"back");
  // torso: tapered like the character sheets
  const a=Math.atan2(s.ny-s.hy,s.nx-s.hx), ux=Math.cos(a+Math.PI/2), uy=Math.sin(a+Math.PI/2);
  c.fillStyle=INK; c.beginPath(); c.moveTo(s.nx+ux*16,s.ny+uy*16); c.lineTo(s.hx+ux*34,s.hy+uy*34); c.quadraticCurveTo(s.hx-Math.cos(a)*30,s.hy-Math.sin(a)*30,s.hx-ux*34,s.hy-uy*34); c.lineTo(s.nx-ux*16,s.ny-uy*16); c.closePath(); c.fill();
  // head and face
  c.save(); c.translate(s.headX,s.headY); c.rotate(s.headA);
  circle(0,0,R,"#fff",INK,17);
  const d=p.dir, f=p.face, ex=d*16;
  const eye=(x)=>{ if(f==="happy"){ c.strokeStyle=INK;c.lineWidth=10;c.lineCap="round";c.beginPath();c.arc(x,-6,14,1.12*Math.PI,1.88*Math.PI);c.stroke(); }
    else if(f==="shock"){ circle(x,-12,17,"#fff",INK,7); circle(x+d*3,-12,7,INK); }
    else if(f==="angry"){ ell(x,-6,10,13,INK); }
    else if(f==="pain"){ c.strokeStyle=INK;c.lineWidth=10;c.lineCap="round";c.beginPath();c.moveTo(x-12,-22);c.lineTo(x+8*d,-12);c.lineTo(x-12,-2);c.stroke(); }
    else { const bl=p.blink?0.12:1; ell(x,-10,9,14*bl,INK); } };
  eye(ex-22); eye(ex+26);
  c.strokeStyle=INK; c.lineWidth=9; c.lineCap="round"; c.beginPath();
  if(f==="happy"){ c.moveTo(ex-28,22); c.quadraticCurveTo(ex+2,72,ex+34,22); c.closePath(); c.fillStyle=INK; c.fill(); }
  else if(f==="shock"){ c.ellipse(ex+2,36,15,21,0,0,TAU); c.fillStyle=INK; c.fill(); }
  else if(f==="sad"||f==="pain"){ c.arc(ex+2,52,22,1.18*Math.PI,1.82*Math.PI); }
  else if(f==="focus"){ c.moveTo(ex-14,34); c.lineTo(ex+20,30); }
  else if(f==="angry"){ c.roundRect(ex-28,20,60,34,12); c.fillStyle="#fff"; c.fill(); c.moveTo(ex-28,37); c.lineTo(ex+32,37); }
  else c.arc(ex+2,18,26,0.18*Math.PI,0.82*Math.PI);
  c.stroke();
  if(f==="angry"){ seg([[ex-42,-48],[ex-8,-26]],10); seg([[ex+12,-26],[ex+46,-48]],10); }
  if(f==="focus"||f==="shock"){ seg([[ex-38,-44],[ex-10,f==="shock"?-52:-34]],8); seg([[ex+14,f==="shock"?-52:-34],[ex+42,-44]],8); }
  c.restore();
  drawLimbs(s,p,"front");
  return s;
}
function lerpPose(a,b,k){ const o={}; for(const key in a){ const v=a[key], w=b[key]; o[key]= typeof v==="number"? mix(v,w,k) : Array.isArray(v)? [mix(v[0],w[0],k),mix(v[1],w[1],k)] : (k<0.5?v:w); } return o; }
return { drawStick, skeleton, lerpPose, ik, seg, circle, ell, rrect, INK };
}
