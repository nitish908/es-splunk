const T=require("./data/topojson-client-3.1.0/package/dist/topojson-client.js"),fs=require("fs");
const w=JSON.parse(fs.readFileSync("data/world-atlas-2.0.2/package/countries-10m.json"));
const keep=["Belgium","Germany","Netherlands","France","Luxembourg","Switzerland","Austria","Italy","Slovenia","Croatia","Czechia","Hungary","Poland","Slovakia","Bosnia and Herz.","Serbia","United Kingdom","Denmark","Liechtenstein","Montenegro","Romania"];
const out={};for(const f of T.feature(w,w.objects.countries).features){const n=f.properties.name;if(!keep.includes(n))continue;
 const P=f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates;const r=[];
 for(const p of P){const a=p[0];const xs=a.map(q=>q[0]),ys=a.map(q=>q[1]);if(Math.max(...xs)<-6||Math.min(...xs)>26||Math.max(...ys)<41||Math.min(...ys)>57)continue;
  const o=[];let l=null;for(const q of a){if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>.018){o.push([+q[0].toFixed(3),+q[1].toFixed(3)]);l=q}}if(o.length>5)r.push(o)}out[n]=r}
console.log(Object.keys(out).length);fs.writeFileSync("geo.json",JSON.stringify(out));
