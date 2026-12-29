import * as T3 from './three.module.min.js';
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b=0)=>b+Math.random()*(a-b);
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=c=>`rgb(${c.map(Math.round)})`,mix=(a,b,t)=>rgb(hex(a).map((v,i)=>lerp(v,hex(b)[i],t)));
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const clock2=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0').replace('.',',')}`;
const mod=(a,n)=>((a%n)+n)%n;

// ---------- Coches ----------
const PAINT=['#e5262b','#f2b01e','#2d7fe0','#1fa08c','#f1efe6','#6b7280','#e8632c','#7c3f8f'];
// tope, aceleración, agarre, turbo. b: carrocería y c: cabina, por secciones [z, medio ancho, y abajo, y arriba]
const CARS=[
 {name:'Callejero',sub:'De la calle, preparado en casa',s:[.98,1,1,1],col:0,r:.33,ax:[1.3,-1.28],b:[[-2.1,.74,.38,.86],[-1.8,.88,.24,.98],[-.9,.9,.2,.94],[.6,.9,.2,.86],[1.6,.87,.22,.76],[2.12,.7,.3,.6]],c:[[-1.65,.6,.8,.94],[-.85,.68,.8,1.3],[.05,.68,.8,1.32],[1,.7,.74,.84]],roof:[-.9,.1],wing:[-1.95,1.32,.86]},
 {name:'Dorsal 7',sub:'Coche de carreras matriculado',s:[1.03,.94,1,1],col:4,r:.35,ax:[1.35,-1.35],b:[[-2.25,.86,.3,.8],[-1.9,.98,.14,.9],[-.8,.97,.12,.86],[.6,.96,.12,.78],[1.6,.97,.12,.68],[2.35,.86,.12,.36]],c:[[-1.6,.5,.7,.86],[-.7,.62,.72,1.16],[.15,.62,.72,1.17],[1.15,.64,.66,.74]],roof:[-.75,.15],wing:[-2.15,1.22,.98],stripes:1},
 {name:'Seiscientos',sub:'El pequeño gran clásico, 1957',s:[.95,1.16,1.1,1.05],col:4,r:.27,ax:[.98,-.95],b:[[-1.62,.5,.36,.72],[-1.4,.65,.24,.92],[-.5,.69,.2,.9],[.6,.69,.2,.84],[1.3,.64,.24,.78],[1.62,.46,.34,.64]],c:[[-1.25,.48,.78,.92],[-.72,.56,.8,1.32],[.1,.57,.8,1.36],[.72,.56,.76,.86]],roof:[-.75,.16],round:1,chrome:1},
 {name:'Escarabajo',sub:'Redondo e indestructible, 1963',s:[.97,1.02,1.1,1.1],col:3,r:.33,ax:[1.2,-1.18],b:[[-2,.34,.4,.66],[-1.7,.56,.28,.96],[-.9,.68,.22,1],[.5,.68,.22,.92],[1.4,.54,.28,.9],[1.95,.3,.4,.62]],c:[[-1.62,.4,.8,.98],[-.9,.58,.8,1.36],[-.1,.61,.8,1.46],[.35,.6,.8,1.4],[.8,.58,.8,.92]],roof:[-1.2,.38],fend:[.36,.54],round:1,chrome:1},
 {name:'Dos Caballos',sub:'Toma curvas como nadie, 1965',s:[.94,.98,1.28,1.15],col:5,r:.32,ax:[1.25,-1.15],b:[[-1.85,.5,.4,.72],[-1.5,.62,.28,1],[-.4,.65,.24,.98],[.7,.62,.24,.94],[1.4,.42,.3,.88],[1.85,.3,.4,.74]],c:[[-1.6,.5,.85,.98],[-1,.6,.85,1.42],[-.2,.62,.85,1.56],[.35,.6,.85,1.44],[.72,.58,.85,.96]],roof:[-1.25,.3],roofc:'#4a4152',fend:[.31,.5],round:1},
 {name:'Mini rally',sub:'Ganador de montaña, 1964',s:[.99,1.18,1.2,.95],col:0,r:.25,ax:[1.02,-1.02],b:[[-1.52,.62,.28,.74],[-1.36,.7,.2,.86],[-.4,.71,.18,.84],[.6,.71,.18,.82],[1.3,.68,.2,.78],[1.54,.58,.26,.64]],c:[[-1.42,.58,.78,.88],[-1.14,.6,.8,1.28],[.1,.6,.8,1.32],[.62,.6,.76,.86]],roof:[-1.15,.14],roofc:'#f8f5ec',stripes:1,round:1,chrome:1},
 {name:'Pony V8',sub:'Músculo americano, 1967',s:[1.04,1.1,.93,1],col:2,r:.35,ax:[1.45,-1.4],b:[[-2.3,.8,.36,.9],[-2.1,.9,.24,.98],[-1,.93,.2,.98],[.5,.91,.2,.92],[1.9,.9,.22,.88],[2.35,.8,.32,.72]],c:[[-2,.56,.88,.96],[-.75,.66,.88,1.32],[-.1,.66,.88,1.34],[.62,.68,.86,.94]],roof:[-1,-.05],stripes:1,chrome:1,bars:1},
 {name:'Nueve Once',sub:'Aleta de ballena, 1973',s:[1.04,1.08,1.08,1],col:4,r:.33,ax:[1.22,-1.22],b:[[-2.1,.6,.36,.7],[-1.75,.9,.24,.88],[-1.1,.94,.2,.94],[0,.84,.2,.88],[1.2,.84,.22,.84],[1.85,.68,.28,.68],[2.1,.46,.36,.54]],c:[[-1.85,.44,.78,.86],[-.9,.62,.8,1.24],[-.05,.64,.8,1.32],[.78,.62,.8,.88]],roof:[-.95,0],wing:[-1.8,1.04,.62],round:1,band:1},
 {name:'Alas de Gaviota',sub:'La joya plateada, 1954',s:[1.055,1.04,1.06,1.1],col:5,r:.34,ax:[1.3,-1.25],b:[[-2.2,.44,.36,.62],[-1.8,.74,.26,.86],[-.9,.88,.2,.92],[.4,.86,.2,.9],[1.6,.82,.22,.84],[2.15,.6,.3,.64]],c:[[-1.5,.4,.8,.9],[-.8,.58,.82,1.28],[-.2,.6,.82,1.3],[.42,.6,.82,.92]],roof:[-.85,-.12],round:1,chrome:1},
 {name:'La Cuña',sub:'El póster de los ochenta, 1985',s:[1.08,1.1,1.02,1.12],col:1,r:.35,ax:[1.3,-1.3],b:[[-2.1,.92,.34,.86],[-1.8,1,.2,.94],[-.7,1,.16,.9],[.4,.95,.16,.74],[1.5,.93,.18,.54],[2.15,.84,.22,.34]],c:[[-1.75,.5,.8,.92],[-.7,.58,.78,1.1],[-.15,.6,.74,1.1],[1.15,.68,.56,.64]],roof:[-.75,-.1],wing:[-2,1.24,.98],bars:1}
].map((c,i)=>({...c,i,top:c.s[0],acc:c.s[1],grip:c.s[2],tur:c.s[3]}));
const sta=(st,z)=>{let i=0;while(i<st.length-2&&z>st[i+1][0])i++;const a=st[Math.max(0,i-1)],b=st[i],c=st[i+1],d=st[Math.min(st.length-1,i+2)],t=clamp((z-b[0])/(c[0]-b[0]),0,1);return[z,...[1,2,3].map(k=>{const m=(c[k]-a[k])/(c[0]-a[0])*(c[0]-b[0]),n=(d[k]-b[k])/(d[0]-b[0])*(c[0]-b[0]),u=t*t,v=u*t;return(2*v-3*u+1)*b[k]+(v-2*u+t)*m+(-2*v+3*u)*c[k]+(v-u)*n})]};
const loft=(st,n=3.4,steps=26,M=24)=>{const p=[],ix=[],z0=st[0][0],z1=st[st.length-1][0];for(let i=0;i<=steps;i++){const[z,w,a,b]=sta(st,lerp(z0,z1,i/steps));for(let k=0;k<M;k++){const t=k/M*Math.PI*2,c=Math.cos(t),s=Math.sin(t);p.push(w*Math.sign(c)*Math.abs(c)**(2/n),(a+b)/2+(b-a)/2*Math.sign(s)*Math.abs(s)**(2/n),z)}}
 for(let i=0;i<steps;i++)for(let k=0;k<M;k++){const a=i*M+k,b=i*M+(k+1)%M;ix.push(a,b,a+M,b,b+M,a+M)}
 for(const[e,f]of[[0,1],[steps,0]]){const c=p.length/3,[z,,a,b]=sta(st,e?z1:z0);p.push(0,(a+b)/2,z);for(let k=0;k<M;k++){const u=e*M+k,v=e*M+(k+1)%M;f?ix.push(c,v,u):ix.push(c,u,v)}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
const mat=(color,o={})=>new T3.MeshStandardMaterial({color,roughness:.6,...o});
const M_GLASS=mat('#16222e',{roughness:.08,metalness:.6}),M_BLACK=mat('#17181d',{roughness:.8}),M_RIM=mat('#c9ccd2',{roughness:.25,metalness:.8}),M_CHROME=mat('#e6e8ea',{roughness:.12,metalness:1}),M_WHITE=mat('#f8f5ec',{roughness:.4}),M_RED=mat('#a01010',{emissive:'#ff2a1a',emissiveIntensity:.8}),M_LAMP=mat('#fffbe8',{emissive:'#fff2c0',emissiveIntensity:.9});
const wheelGeo={},makeCar=(i,col)=>{const c=CARS[i],G=new T3.Group(),paint=mat(PAINT[col],{roughness:.26,metalness:.35}),add=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o},bx=(m,w,h,d,x,y,z)=>add(new T3.BoxGeometry(w,h,d),m,x,y,z),n=c.round?2.5:4;
 const body=new T3.Group();G.add(body);const B=(...a)=>{const o=bx(...a);body.add(o);return o};
 body.add(add(loft(c.b,n),paint));body.add(add(loft(c.c,c.round?2.8:3.6),M_GLASS));
 const[r0,r1]=c.roof,rs=[0,.33,.66,1].map(t=>{const[z,w,,y]=sta(c.c,lerp(r0,r1,t));return[z,w*.93,y-.09,y+.018]});body.add(add(loft(rs,3.2,8),c.roofc?mat(c.roofc,{roughness:.6}):paint));
 // Pilares: cintas del color de la carrocería sobre la cabina
 for(const z of[r0-.05,r1+.02,(r0+r1)/2]){const[,w,a,b]=sta(c.c,z);for(const s of[1,-1]){const o=B(c.roofc?mat(c.roofc):paint,.05,(b-a)*.95,.07,s*w*.965,(a+b)/2,z);o.rotation.z=s*.08}}
 const zb=c.b[0][0],zf=c.b[c.b.length-1][0],rear=sta(c.b,zb+.1),front=sta(c.b,zf-.12);
 if(c.stripes){for(const s of[.16,-.16]){const st=[0,.25,.5,.75,1].map(t=>{const z=lerp(zb+.12,zf-.12,t),[,,,y]=sta(c.b,z);return[z,.1,y-.1,y+.012]}).map(q=>q);const m=add(loft(st,6,20,12),c.col==i?M_WHITE:M_WHITE);m.position.x=s;body.add(m);const rt=rs.map(q=>[q[0],.1,q[2],q[3]+.012]),k=add(loft(rt,6,6,12),M_WHITE);k.position.x=s;body.add(k)}}
 if(c.fend)for(const z of c.ax)for(const s of[1,-1]){const f=add(new T3.SphereGeometry(1,18,12),paint,s*(sta(c.b,z)[1]+.03),c.r+.13,z);f.scale.set(.2,c.fend[0],c.fend[1]);body.add(f)}
 if(c.wing){const[z,y,w]=c.wing;B(paint,w*2,.05,.34,0,y,z);for(const s of[1,-1]){B(M_BLACK,.05,y-.8,.16,s*w*.7,(y+.8)/2,z+.04);B(paint,.04,.2,.4,s*w,y+.02,z)}}
 const ry=(rear[2]+rear[3])/2+.06,rw=rear[1]*.72;
 if(c.band)B(M_RED,rw*2.1,.1,.3,0,ry,zb+.09);else if(c.bars)for(const s of[1,-1])for(let k=0;k<3;k++)B(M_RED,.09,.17,.4,s*(rw-k*.13),ry,zb+.14);
 else for(const s of[1,-1]){const l=c.round?add(new T3.SphereGeometry(.08,12,10),M_RED,s*(c.fend?rear[1]+.3:rw*1.05),ry,zb+(c.fend?.3:.1)):B(M_RED,.32,.12,.36,s*rw*.88,ry,zb+.12);if(c.round){l.scale.y=1.5;body.add(l)}}
 const fy=(front[2]+front[3])/2+.08,fw=front[1]*.78;for(const s of[1,-1]){const l=add(new T3.SphereGeometry(c.round?.13:.1,14,10),M_LAMP,s*(c.fend?front[1]+.3:fw),fy,zf-(c.fend?.26:.1));l.scale.z=.6;if(!c.round)l.scale.x=1.6;body.add(l)}
 B(M_WHITE,.44,.12,.03,0,rear[2]+.12,zb-.015);for(const[z,q]of[[zb-.03,rear],[zf+.02,front]])B(c.chrome?M_CHROME:M_BLACK,q[1]*1.8,.09,.12,0,q[2]-.02,z);
 for(const s of[1,-1]){const e=add(new T3.CylinderGeometry(.045,.045,.16,10),M_CHROME,s*.32,.26,zb-.02);e.rotation.x=Math.PI/2;body.add(e);B(paint,.12,.09,.08,s*(sta(c.c,r1+.25)[1]+.24),sta(c.c,r1+.3)[2]+.12,r1+.3)}
 const wg=wheelGeo[c.r]??={t:new T3.CylinderGeometry(c.r,c.r,.24,22).rotateZ(Math.PI/2),r:new T3.CylinderGeometry(c.r*.62,c.r*.62,.25,18).rotateZ(Math.PI/2),s:new T3.BoxGeometry(.262,c.r*1.1,.05)};
 const wheels=[];for(const[k,z]of c.ax.entries())for(const s of[1,-1]){const h=new T3.Group();h.position.set(s*(sta(c.b,z)[1]+(c.fend?.17:0)-.06),c.r,z);const w=new T3.Group();h.add(w);add(wg.t,M_BLACK,0,0,0,w);add(wg.r,M_RIM,0,0,0,w);for(let q=0;q<3;q++)add(wg.s,M_BLACK,0,0,0,w).rotation.x=q*Math.PI/3;G.add(h);wheels.push({h,w,front:!k})}
 const sh=new T3.Mesh(new T3.PlaneGeometry(2.7,5.2).rotateX(-Math.PI/2),BLOB);sh.position.y=.03;G.add(sh);
 G.userData={wheels,body,paint,r:c.r};return G};
let BLOB;
// ---------- Circuitos ----------
const HALF=7.2,WALL=11.4;
const TRACKS=[
 {name:'La Costa',sub:'Curvas rápidas junto al mar',sky:['#1b86d6','#bfe9f5'],sun:'#fff4d6',si:3,amb:1.1,dir:[-60,80,40],ground:['#dcc58c','#c9b277'],far:'#8fb2b0',sea:1,kind:'costa',p:[[0,0,1],[0,95,1],[14,175,2],[62,218,4],[122,196,5],[134,128,4],[182,88,3],[244,112,4],[298,72,5],[282,4,3],[210,-22,2],[168,-78,1],[96,-112,1],[24,-92,1],[0,-46,1]]},
 {name:'El Puerto',sub:'Horquillas entre contenedores, de noche',sky:['#0b1240','#6b4a94'],sun:'#9fb4ff',si:1.4,amb:2,dir:[50,80,-30],ground:['#54536e','#4b4a63'],far:'#2a2a5c',night:1,kind:'puerto',p:[[0,0],[0,85],[22,132],[74,142],[104,102],[92,52],[122,12],[172,20],[186,76],[184,136],[222,172],[272,150],[282,86],[272,8],[252,-58],[196,-86],[120,-74],[52,-94],[6,-58]]},
 {name:'La Sierra',sub:'Puerto de montaña al atardecer',sky:['#d8566a','#ffd08a'],sun:'#ffc27a',si:3.4,amb:2,dir:[70,42,30],ground:['#6f8a4a','#8c8a4c'],far:'#7a4d6b',kind:'sierra',p:[[0,0,0],[0,86,3],[-28,146,7],[-92,166,11],[-124,216,15],[-82,268,19],[-10,256,23],[58,272,26],[112,234,27],[98,176,24],[54,132,20],[86,84,15],[150,82,11],[182,32,8],[146,-22,5],[84,-34,2],[46,-84,1],[6,-58,0]]},
 {name:'Gran Vía',sub:'Esquinas de 90 grados en el centro',sky:['#4f7fd0','#ffcf9e'],sun:'#ffdfae',si:3,amb:2,dir:[-50,70,-40],ground:['#a59a98','#9a8f8e'],far:'#8a7690',kind:'ciudad',p:[[0,0],[0,70],[0,140],[8,184],[44,202],[96,200],[126,174],[128,132],[152,106],[206,102],[238,76],[242,20],[234,-34],[196,-56],[150,-60],[122,-88],[88,-116],[34,-116],[4,-86],[0,-40]]}
];
const buildPath=t=>{if(t.s)return t;const cv=new T3.CatmullRomCurve3(t.p.map(([x,z,y=0])=>new T3.Vector3(x,y,z)),true,'centripetal');cv.arcLengthDivisions=2400;const L=cv.getLength(),N=Math.round(L/2),pts=cv.getSpacedPoints(N);pts.pop();const s=[];
 for(let i=0;i<N;i++){const a=pts[(i-1+N)%N],b=pts[(i+1)%N],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);s.push({x:pts[i].x,y:pts[i].y,z:pts[i].z,tx:dx/l,tz:dz/l,h:Math.atan2(dx,dz),sl:(b.y-a.y)/l})}
 const raw=s.map((q,i)=>angle(s[(i+2)%N].h-s[(i-2+N)%N].h)/(4*L/N));s.forEach((q,i)=>{q.k=0;for(let j=-3;j<=3;j++)q.k+=raw[(i+j+N)%N]/7});t.s=s;t.N=N;t.L=L;t.st=L/N;return t};
const angle=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
// Punto del circuito a distancia d y desplazado o metros a la izquierda
const locate=(t,d,o=0)=>{const f=mod(d,t.L)/t.st,i=Math.floor(f)%t.N,u=f-Math.floor(f),a=t.s[i],b=t.s[(i+1)%t.N],h=a.h+angle(b.h-a.h)*u;return{x:lerp(a.x,b.x,u)+Math.cos(h)*o,z:lerp(a.z,b.z,u)-Math.sin(h)*o,y:lerp(a.y,b.y,u),h,sl:lerp(a.sl,b.sl,u),k:lerp(a.k,b.k,u)}};
const canvasTex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping}return t};
const ribbon=(t,l,r,yl,yr,m,rep=12,show)=>{const p=[],uv=[],ix=[];for(let i=0;i<=t.N;i++){const q=t.s[i%t.N],c=q.tz,s=-q.tx;p.push(q.x+c*l,q.y+yl,q.z+s*l,q.x+c*r,q.y+yr,q.z+s*r);uv.push(0,i*t.st/rep,1,i*t.st/rep);if(i<t.N&&(!show||show(q,i))){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new T3.Mesh(g,m);o.receiveShadow=true;return o};
const world=t=>{if(t.g)return t.g;buildPath(t);const G=t.g=new T3.Group(),R=dice(t.name.length*91+7),night=t.night,city=t.kind=='ciudad';
 const near=(x,z,step=3)=>{let b=1e9,y=0;for(let i=0;i<t.N;i+=step){const q=t.s[i],d=(q.x-x)**2+(q.z-z)**2;if(d<b){b=d;y=q.y}}return[Math.sqrt(b),y]};
 // Asfalto
 const road=canvasTex(256,512,(x,w,h)=>{x.fillStyle=night?'#5a5a70':city?'#5e5b64':'#575a62';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},${R()*.09})`;x.fillRect(R()*w,R()*h,2,2)}x.fillStyle='#00000018';x.fillRect(60,0,34,h);x.fillRect(162,0,34,h);x.fillStyle='#f4f1e6';x.fillRect(8,0,6,h);x.fillRect(w-14,0,6,h);if(city)for(const a of[85,168])x.fillRect(a,0,4,h*.45);else{x.fillStyle='#f0c544';x.fillRect(w/2-2,0,5,h*.5)}},1);
 G.add(ribbon(t,HALF,-HALF,.04,.04,mat('#fff',{map:road,roughness:.9,envMapIntensity:.35})));
 const kerb=canvasTex(8,64,(x)=>{x.fillStyle='#e5262b';x.fillRect(0,0,8,32);x.fillStyle='#f6f2ea';x.fillRect(0,32,8,32)},1),km=mat('#fff',{map:kerb});
 const hot=(q,i)=>{for(let j=-6;j<=6;j++)if(Math.abs(t.s[(i+j+t.N)%t.N].k)>.014)return true};G.add(ribbon(t,HALF+1,HALF-.1,.07,.09,km,3,hot),ribbon(t,-HALF+.1,-HALF-1,.09,.07,km,3,hot));
 const side=mat(city?'#b9aeab':night?'#5d5c78':t.kind=='sierra'?'#8f8a5e':'#d9c48e',{roughness:1,envMapIntensity:.4});G.add(ribbon(t,WALL+5,HALF,-1.2,.02,side),ribbon(t,-HALF,-WALL-5,.02,-1.2,side));
 // Barreras
 const rail=canvasTex(64,64,(x)=>{x.fillStyle=night?'#8c8ca8':'#cfd3d6';x.fillRect(0,0,64,64);x.fillStyle='#00000022';x.fillRect(20,0,8,64);x.fillRect(40,0,8,64)},1),rr=canvasTex(8,64,x=>{x.fillStyle='#e5262b';x.fillRect(0,0,8,32);x.fillStyle='#fff';x.fillRect(0,32,8,32)},1),wm=o=>mat('#fff',{map:o,side:T3.DoubleSide,roughness:.6});
 for(const s of[1,-1]){const a=s*(WALL+.9);G.add(ribbon(t,a,a,-.3,.95,wm(rail),4,(q,i)=>!hot(q,i)),ribbon(t,a,a,-.3,1.05,wm(rr),4,hot))}
 // Terreno: sigue la altura del circuito y se ondula al alejarse
 {const n=110,S=900,g=new T3.PlaneGeometry(S,S,n,n).rotateX(-Math.PI/2),cx=t.cx=t.s.reduce((a,q)=>a+q.x,0)/t.N,cz=t.cz=t.s.reduce((a,q)=>a+q.z,0)/t.N,a=g.attributes.position,col=[],c1=new T3.Color(t.ground[0]),c2=new T3.Color(t.ground[1]),c=new T3.Color(),samp=t.s.filter((_,i)=>i%5==0);
  for(let i=0;i<a.count;i++){const x=a.getX(i)+cx,z=a.getZ(i)+cz;let w=0,y=0,b=1e9;for(const q of samp){const d=(q.x-x)**2+(q.z-z)**2,v=1/(d*d+50);w+=v;y+=v*q.y;if(d<b)b=d}b=Math.sqrt(b);y/=w;const far=clamp((b-22)/60,0,1),wave=Math.sin(x*.031)*Math.cos(z*.027)+Math.sin(x*.011+z*.017);y+=-1.15-(1-clamp((b-10)/12,0,1))*.5;if(t.kind=='sierra')y+=far*(7+wave*9);if(t.sea&&x<-24)y=Math.min(y,-(-24-x)*.16);a.setXYZ(i,x,y,z);c.copy(c1).lerp(c2,clamp(.5+wave*.3+R()*.3,0,1));col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T3.Float32BufferAttribute(col,3));g.computeVertexNormals();const o=new T3.Mesh(g,mat('#fff',{vertexColors:true,roughness:1,envMapIntensity:.4,flatShading:t.kind=='sierra'}));o.receiveShadow=true;G.add(o);
  t.ground3=(x,z)=>{const u=(x-cx+S/2)/S*n,v=(z-cz+S/2)/S*n,i=Math.round(clamp(v,0,n))*(n+1)+Math.round(clamp(u,0,n));return a.getY(i)}}
 if(t.sea||t.kind=='puerto'){const o=new T3.Mesh(new T3.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),mat(night?'#1d2a63':'#159bb8',{roughness:.18,metalness:.3}));o.position.set(t.cx,t.sea?-1.6:-2.6,t.cz);G.add(o)}
 // Decorado repetido
 const inst=(parts,list)=>{if(!list.length)return;const m=new T3.Matrix4(),q=new T3.Quaternion(),e=new T3.Euler(),c=new T3.Color();for(const[g,mt,tint]of parts){const o=new T3.InstancedMesh(g,mt,list.length);list.forEach((v,i)=>{e.set(0,v.r||0,0);m.compose(new T3.Vector3(v.x,v.y,v.z),q.setFromEuler(e),new T3.Vector3(v.w||v.s||1,v.h||v.s||1,v.d||v.s||1));o.setMatrixAt(i,m);if(tint)o.setColorAt(i,c.set(v.c))});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o)}};
 const along=(step,off,f,clear=8)=>{const l=[];for(let d=step*.5;d<t.L-step*.4;d+=step)for(const s of[1,-1]){const o=(WALL+off+R()*0)*s,q=locate(t,d,o);if(near(q.x,q.z)[0]<WALL+clear*.5+1.5)continue;const v=f(q,s,d);if(v)l.push({x:q.x,z:q.z,y:Math.max(t.ground3(q.x,q.z),q.y-1.3),r:q.h,...v})}return l};
 const cyl=(a,b,h,n=7,y=h/2)=>new T3.CylinderGeometry(a,b,h,n).translate(0,y,0),bxg=(w,h,d,x=0,y=h/2,z=0)=>new T3.BoxGeometry(w,h,d).translate(x,y,z);
 const lampParts=[[cyl(.09,.13,7),mat('#3a3c4c')],[bxg(2.2,.12,.16,1,6.95),mat('#3a3c4c')],[bxg(.9,.12,.3,1.9,6.86),mat('#fff3c4',{emissive:'#ffe9a8',emissiveIntensity:night?3:.2})]];
 const lamps=along(night?34:46,.9,(q,s)=>({r:q.h+(s>0?Math.PI:0)}),3);inst(lampParts,lamps);
 if(night){const glow=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#ffeeb0');g.addColorStop(1,'#ffeeb000');x.fillStyle=g;x.fillRect(0,0,64,64)}),pm=new T3.MeshBasicMaterial({map:glow,transparent:true,opacity:.3,depthWrite:false,blending:T3.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4});
  const pools=lamps.map(l=>({x:l.x-0,z:l.z,y:0,l})).map(({l})=>{const s=near(l.x,l.z,1);return{x:l.x+Math.cos(l.r)*6,z:l.z-Math.sin(l.r)*6,y:s[1]+.09,s:1}});inst([[new T3.PlaneGeometry(20,20).rotateX(-Math.PI/2),pm]],pools);G.children[G.children.length-1].castShadow=false}
 const winTex=(base,lit)=>canvasTex(256,256,(x)=>{x.fillStyle=base;x.fillRect(0,0,256,256);for(let r=0;r<6;r++)for(let k=0;k<5;k++){const on=lit&&R()<.5;x.fillStyle=lit===2?(on?'#ffdc85':'#000'):on?'#ffdc85':night?'#2c2d52':'#7fb0c4';x.fillRect(14+k*49,14+r*36,30,24);if(lit!==2){x.fillStyle='#00000030';x.fillRect(10+k*49,39+r*36,38,3)}}if(lit!==2){x.fillStyle='#2a2838';x.fillRect(0,230,256,26);for(let i=0;i<16;i++){x.fillStyle=i%2?'#fff4e2':'#c92f3a';x.fillRect(i*16,224,16,10)}}});
 const box=bxg(1,1,1),roof=mat('#6b6270'),bld=(list)=>{const w=mat('#fff',{map:winTex('#ffffff',night?1:0)});if(night){R();w.emissive=new T3.Color('#ffd27a');w.emissiveMap=winTex('#000',2);w.emissiveIntensity=.7}inst([[box,[w,w,roof,roof,w,w],1]],list)};
 const trunk=mat('#7a4e2d'),leaf=mat('#2f8a4c',{flatShading:true,side:T3.DoubleSide}),pine=mat('#2b6147',{flatShading:true});
 const palm=()=>{const g=[];for(let i=0;i<9;i++){const a=i/9*6.283,p=[];for(let k=0;k<4;k++){const u=k/3*3.1,y=6.6+Math.sin(k/3*2.6)*.9-k*k*.16,w=k==3?.03:.42;for(const s of[1,-1])p.push(Math.cos(a)*u-Math.sin(a)*w*s,y-(s>0?0:.12),Math.sin(a)*u+Math.cos(a)*w*s)}g.push(p)}const v=[],ix=[];for(const p of g){const b=v.length/3;v.push(...p);for(let k=0;k<3;k++)ix.push(b+k*2,b+k*2+1,b+k*2+2,b+k*2+1,b+k*2+3,b+k*2+2)}const o=new T3.BufferGeometry();o.setAttribute('position',new T3.Float32BufferAttribute(v,3));o.setIndex(ix);o.computeVertexNormals();return o};
 const PINE=[[cyl(.2,.3,1.6),trunk],[new T3.ConeGeometry(2.2,3.6,7).translate(0,3,0),pine],[new T3.ConeGeometry(1.7,3,7).translate(0,4.9,0),pine],[new T3.ConeGeometry(1.1,2.4,7).translate(0,6.7,0),pine]],PALM=[[cyl(.16,.28,6.7),trunk],[palm(),leaf]];
 const cols=['#e08a68','#eccb98','#c46a70','#e9e2d4','#d9a05c','#9fb0c0'];
 if(t.kind=='costa'){inst(PALM,along(15,3.5,()=>({s:.85+R()*.4,r:R()*6})));
  const hs=along(30,17,(q,s)=>q.x<-8?null:{w:9+R()*4,h:4.5+R()*3,d:8+R()*3,c:R()<.7?'#fbf6ea':'#f3dcc0'},20);bld(hs);inst([[new T3.ConeGeometry(.78,.34,4,1).rotateY(Math.PI/4).translate(0,1.17,0),mat('#d5623a',{flatShading:true})]],hs);
  const us=[];for(let i=0;i<46;i++){const x=-22-R()*14,z=-120+R()*340;us.push({x,z,y:t.ground3(x,z)+.1,c:['#ee4b45','#ffd23c','#19a5b5','#fff'][i%4],r:R()*6})}const ok=us.filter(u=>near(u.x,u.z)[0]>17);inst([[cyl(.05,.05,2.3),mat('#eee')],[new T3.ConeGeometry(1.7,.7,10).translate(0,2.4,0),mat('#fff',{flatShading:true}),1]],ok)}
 if(t.kind=='sierra'){const l=[];for(let i=0;i<950;i++){const x=t.cx+(R()-.5)*620,z=t.cz+(R()-.5)*620,d=near(x,z,4)[0];if(d>17)l.push({x,z,y:t.ground3(x,z)-.3,s:.8+R()*1.1,r:R()*6})}inst(PINE,l);inst([[new T3.DodecahedronGeometry(1.2),mat('#8d8378',{flatShading:true})]],along(24,5,()=>R()<.6?{s:.5+R(),r:R()*6}:null))}
 if(t.kind=='puerto'){const cc=['#c94f35','#2f7f93','#d99a2b','#7a3f5e','#4f7a4a'],rib=canvasTex(128,32,x=>{x.fillStyle='#fff';x.fillRect(0,0,128,32);x.fillStyle='#00000040';for(let i=0;i<20;i++)x.fillRect(i*6.4,2,2.5,28)}),l=[];for(const v of along(14,7.5,()=>({}),7)){const n=1+Math.floor(R()*3);for(let k=0;k<n;k++)l.push({...v,y:v.y+k*2.7,w:5,h:2.65,d:12,c:cc[Math.floor(R()*5)]})}inst([[box,mat('#fff',{map:rib}),1]],l);
  bld(along(44,34,()=>R()<.6?{w:18,h:14+R()*20,d:18,c:cols[Math.floor(R()*6)]}:null,40));const ym=mat('#e0a02c');inst([[bxg(1,30,1,-6),ym],[bxg(1,30,1,6),ym],[bxg(13,1.4,1.4,0,30),ym],[bxg(1.6,1.6,44,0,31.5,8),ym],[bxg(5,2.6,3,0,17,22),mat('#c94f35')],[bxg(.12,14,.12,0,18,22),ym]],along(130,40,()=>({r:R()*6}),40))}
 if(city){bld(along(17,13,(q,s)=>({w:15,h:14+R()*20,d:16.2,c:cols[Math.floor(R()*6)]}),17));bld(along(40,48,()=>({w:24,h:26+R()*34,d:24,c:cols[Math.floor(R()*6)]}),60));inst([[cyl(.14,.2,2.2),trunk],[new T3.IcosahedronGeometry(1.7,1).translate(0,3.6,0),mat('#4f9a52',{flatShading:true})]],along(17,1.8,()=>({s:.9+R()*.3,r:R()*6}),4))}
 // Flechas en las curvas cerradas
 const ar=canvasTex(128,64,x=>{x.fillStyle='#e5262b';x.fillRect(0,0,128,64);x.strokeStyle='#fff';x.lineWidth=11;for(const a of[20,58,96]){x.beginPath();x.moveTo(a,10);x.lineTo(a+18,32);x.lineTo(a,54);x.stroke()}}),am=new T3.MeshStandardMaterial({map:ar,side:T3.DoubleSide,emissive:'#fff',emissiveMap:ar,emissiveIntensity:night?.5:.15});
 for(const s of[1,-1]){const l=[];for(let i=0;i<t.N;i+=7){const k=t.s[i].k;if(Math.abs(k)<.021||Math.sign(k)!=s)continue;const q=locate(t,i*t.st,-s*(WALL+1.3));if(near(q.x,q.z)[0]<WALL)continue;l.push({x:q.x,z:q.z,y:q.y+1.1,r:q.h})}const g=new T3.PlaneGeometry(2.6,1.3).translate(0,.65,0).rotateY(Math.PI);if(s>0)g.attributes.uv.array.forEach((v,i,a)=>{if(i%2==0)a[i]=1-v});inst([[g,am]],l)}
 // Meta
 const chk=canvasTex(256,64,x=>{for(let i=0;i<32;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#fff':'#15161d';x.fillRect(i*8,j*8,8,8)}}),ban=canvasTex(1024,128,x=>{x.fillStyle='#e5262b';x.fillRect(0,0,1024,128);for(let i=0;i<64;i++)for(let j=0;j<2;j++)if((i+j)%2){x.fillStyle='#fff';x.fillRect(i*16,96+j*16,16,16)}x.fillStyle='#fff';x.font='italic bold 78px Arial';x.textAlign='center';x.fillText('CALLE MÍTICA',512,78)}),q=locate(t,0),fin=new T3.Group();
 const ln=new T3.Mesh(new T3.PlaneGeometry(HALF*2,3).rotateX(-Math.PI/2),mat('#fff',{map:chk}));ln.position.y=.075;fin.add(ln);for(const f of[0,Math.PI]){const b=new T3.Mesh(new T3.PlaneGeometry(23,2.8),mat('#fff',{map:ban,emissive:'#fff',emissiveMap:ban,emissiveIntensity:night?.5:.1}));b.position.set(0,7.2,f?-.3:.3);b.rotation.y=f;fin.add(b)}for(const s of[1,-1])fin.add(new T3.Mesh(bxg(.7,8.6,.7,s*11.6),mat('#22222e')));fin.position.set(q.x,q.y,q.z);fin.rotation.y=q.h;G.add(fin);
 // Montañas lejanas
 {const l=[];for(let i=0;i<46;i++){const a=i/46*6.283,r=560+R()*120,x=t.cx+Math.cos(a)*r;if(t.sea&&x<t.cx-150)continue;l.push({x,z:t.cz+Math.sin(a)*r,y:-14,w:90+R()*80,h:city||night?40+R()*30:60+R()*80,d:90,r:R()*6})}inst([[city||night?bxg(.4,1,.4):new T3.ConeGeometry(1,1,6).translate(0,.5,0),new T3.MeshBasicMaterial({color:t.far,fog:false})]],l);G.children[G.children.length-1].castShadow=false}
 G.traverse(o=>{if(o.isMesh){o.matrixAutoUpdate=true}});return G};
// ---------- Escena ----------
const LAPS=2,renderer=new T3.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T3.PCFSoftShadowMap;
const scene=new T3.Scene(),camera=new T3.PerspectiveCamera(62,1,.3,1600),hemi=new T3.HemisphereLight('#fff','#887',1),sun=new T3.DirectionalLight('#fff',3),head=new T3.SpotLight('#fff0c0',0,60,.55,.6,1.2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:10,far:260});sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;scene.add(hemi,sun,sun.target,head,head.target);
BLOB=new T3.MeshBasicMaterial({map:canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,8,32,32,32);g.addColorStop(0,'#000000b0');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
const skyM=new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T3.Color()},b:{value:new T3.Color()},s:{value:new T3.Vector3()},c:{value:new T3.Color()},n:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 a,b,s,c;uniform float n;void main(){vec3 e=normalize(d);float h=clamp(e.y*2.2,0.,1.);vec3 k=mix(b,a,pow(h,.7));float g=dot(e,normalize(s));k=mix(k,c,smoothstep(.9965,.9975,g));k+=c*pow(max(g,0.),40.)*.25;if(n>.5){vec3 q=floor(e*140.);float r=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);k+=step(.9975,r)*h;}gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}),skyO=new T3.Mesh(new T3.SphereGeometry(1200,24,16),skyM);skyO.frustumCulled=false;scene.add(skyO);
const pm=new T3.PMREMGenerator(renderer),envs={};let T,ti=-1;
const setTrack=i=>{if(ti==i)return;if(T)T.g.visible=false;ti=i;T=TRACKS[i];const g=world(T);g.visible=true;if(!g.parent)scene.add(g);skyM.uniforms.a.value.set(T.sky[0]);skyM.uniforms.b.value.set(T.sky[1]);skyM.uniforms.s.value.set(...T.dir);skyM.uniforms.c.value.set(T.sun);skyM.uniforms.n.value=T.night?1:0;scene.fog=new T3.Fog(T.sky[1],T.night?90:140,T.night?620:760);sun.color.set(T.sun);sun.intensity=T.si;hemi.color.set(T.night?'#d9d6e4':'#ffffff').lerp(new T3.Color(T.sky[1]),.35);hemi.groundColor.set(T.ground[1]);hemi.intensity=T.amb;head.intensity=T.night?700:0;
 if(!envs[i]){const s=new T3.Scene(),m=skyO.clone();m.scale.setScalar(.05);s.add(m);envs[i]=pm.fromScene(s,.02,.1,100).texture}scene.environment=envs[i];clearMarks();drawMap()};
// Fotos de los coches para los menús
const shots={},photo=(()=>{let r,s,c;return(i,col)=>shots[i+'-'+col]??=(()=>{if(!r){r=new T3.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(360,220,false);r.toneMapping=T3.ACESFilmicToneMapping;s=new T3.Scene();s.add(new T3.HemisphereLight('#fff','#99a',2.4));const d=new T3.DirectionalLight('#fff',3.5);d.position.set(3,6,4);s.add(d);const p=new T3.PMREMGenerator(r),e=new T3.Scene();e.background=new T3.Color('#aab4c4');const w=new T3.Mesh(new T3.PlaneGeometry(14,5),new T3.MeshBasicMaterial({color:'#fff',side:2}));w.position.set(0,7,0);w.rotation.x=Math.PI/2;e.add(w);s.environment=p.fromScene(e).texture;c=new T3.PerspectiveCamera(20,360/220,.1,50);c.position.set(5.2,2.7,7.2);c.lookAt(0,.55,0)}const m=makeCar(i,col);s.add(m);r.render(s,c);s.remove(m);return r.domElement.toDataURL()})()})();
// Humo y marcas de rueda
const puffT=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#ffffffd0');g.addColorStop(.6,'#ffffff50');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64)}),puffs=Array.from({length:90},()=>{const s=new T3.Sprite(new T3.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);return{s,t:1}});let pi=0;
const puff=(x,y,z,c='#fff',big=1)=>{const p=puffs[pi=(pi+1)%puffs.length];p.t=0;p.big=big;p.y=y;p.s.visible=true;p.s.position.set(x+rnd(.2,-.2),y+.25,z+rnd(.2,-.2));p.s.material.color.set(c);p.s.material.rotation=rnd(6)};
const MN=1400,mg=new T3.BufferGeometry(),mp=new Float32Array(MN*12),mIx=[];for(let i=0;i<MN;i++)mIx.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);mg.setAttribute('position',new T3.BufferAttribute(mp,3));mg.setIndex(mIx);const marks=new T3.Mesh(mg,new T3.MeshBasicMaterial({color:'#0c0c10',transparent:true,opacity:.42,depthWrite:false,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));marks.frustumCulled=false;scene.add(marks);let mi=0;
const clearMarks=()=>{mp.fill(0);mg.attributes.position.needsUpdate=true};
const mark=(r,x,y,z,k,on)=>{const l=r.mk??={},p=l[k];if(on){const nx=Math.cos(r.phi)*.12,nz=-Math.sin(r.phi)*.12,c=[x+nx,y+.065,z+nz,x-nx,y+.065,z-nz];if(p){if(Math.hypot(c[0]-p[0],c[2]-p[2])<.45)return;mp.set([...p,...c],mi*12);mi=(mi+1)%MN;mg.attributes.position.needsUpdate=true}l[k]=c}else l[k]=null};

// ---------- Retos ----------
const RETOS=[
 {name:'Novato del barrio',goal:'Termina entre los 3 primeros',tr:0,riv:5,sk:.82,car:2,ok:s=>s.pos<=3,now:s=>`Vas ${s.pos}.º, necesitas ser 3.º`},
 {name:'Primer derrape',goal:'Consigue 5000 puntos derrapando',tr:1,riv:0,sk:0,dr:1,car:3,ok:s=>s.score>=5000,now:s=>`${fmt(s.score)} de 5000 puntos`},
 {name:'Contra el reloj',goal:'Baja La Sierra en menos de @T',max:0,tr:2,riv:0,sk:0,car:4,ok:s=>s.t<REL,now:s=>`Quedan ${Math.max(0,REL-s.t).toFixed(0)} s`},
 {name:'Cadena perfecta',goal:'Haz un solo derrape de 2500 puntos',tr:3,riv:0,sk:0,dr:1,car:5,ok:s=>s.bestDrift>=2500,now:s=>`Mejor derrape: ${fmt(s.bestDrift)} de 2500`},
 {name:'Duelo en Gran Vía',goal:'Gana a Chispa cara a cara',tr:3,riv:1,sk:.9,car:6,ok:s=>s.pos==1,now:s=>s.pos==1?'Vas ganando':'Chispa va delante'},
 {name:'Sin un rasguño',goal:'Queda entre los 3 primeros con 2 golpes como mucho',tr:0,riv:5,sk:.88,car:7,ok:s=>s.pos<=3&&s.hits<=2,now:s=>`Vas ${s.pos}.º, golpes ${s.hits} de 2`},
 {name:'Rey del derrape',goal:'Consigue 15.000 puntos en La Sierra',tr:2,riv:0,sk:0,dr:1,car:8,ok:s=>s.score>=15000,now:s=>`${fmt(s.score)} de 15.000 puntos`},
 {name:'La gran final',goal:'Gana en El Puerto a los mejores',tr:1,riv:5,sk:.95,car:9,ok:s=>s.pos==1,now:s=>`Vas ${s.pos}.º, hay que ganar`}
];
const REL=85;RETOS.forEach(r=>r.goal=r.goal.replace('@T',`${Math.floor(REL/60)}:${String(REL%60).padStart(2,'0')}`));
const RIVALS=['Chispa','Tuerca','Vega','Bujía','Luna'];

// ---------- Partida guardada ----------
let P={won:[],cars:[],car:0,cols:{},name:'',best:{},top:{}},muted=false;
try{const d=JSON.parse(localStorage.getItem('mitica3d')||'{}'),o=JSON.parse(localStorage.getItem('mitica')||'{}');P={...P,...d};P.name=String(d.name||o.name||'').slice(0,14);P.cars=[...new Set([...(d.cars||[]),...(o.won||[]).map(i=>i+2)])].filter(i=>CARS[i]);muted=localStorage.getItem('mitica-mute')=='1'}catch(e){}
const owned=i=>i<2||P.cars.includes(i);if(!CARS[P.car]||!owned(P.car))P.car=0;
const save=()=>{try{localStorage.setItem('mitica3d',JSON.stringify(P))}catch(e){}},colOf=i=>PAINT[P.cols[i]]?P.cols[i]:CARS[i].col;

// ---------- Carrera ----------
let mode='menu',S,R=[],keys={},race=null,shake=0,msgT=0,last=0,clock=0,view=0,camH=0,camV=null;
const clearCars=()=>{for(const r of R)if(r.m)scene.remove(r.m)};
const racer=(o,d,off)=>{const q=locate(T,d,off),r={d,o:off,x:q.x,z:q.z,y:q.y,h:q.h,phi:q.h,V:0,yaw:0,steer:0,drift:0,beta:0,t:0,fin:0,score:0,run:0,mult:1,chain:0,cool:0,bestDrift:0,sl:q.sl,k:0,...o};r.m=makeCar(r.car,r.col);r.idx=Math.round(mod(d,T.L)/T.st)%T.N;scene.add(r.m);if(!r.me){const c=canvasTex(256,64,x=>{x.fillStyle='#1d1a2bc8';x.beginPath();x.roundRect(8,6,240,50,12);x.fill();x.fillStyle='#fff';x.font='bold 34px "Barlow Semi Condensed",Arial';x.textAlign='center';x.fillText(r.name,128,43)});r.tag=new T3.Sprite(new T3.SpriteMaterial({map:c,transparent:true,depthWrite:false}));r.tag.scale.set(2,.5,1);r.tag.position.y=2.2;r.m.add(r.tag)}return r};
// o: {tr, riv, sk, dr (derrape), reto?, net?}
const launch=o=>{audio();race=o;clearCars();setTrack(o.tr);clearMarks();const n=o.net?o.net.length:o.riv+1,mine=o.net?o.net.findIndex(p=>p.me):n-1,grid=i=>[-8-i*6.5,n==1?0:i%2?-3:3];
 R=[];for(let i=0;i<n;i++){if(i==mine){S=racer({me:true,name:P.name||'Tú',car:P.car,col:colOf(P.car),nitro:.35,count:3.2,hits:0,inv:0,pos:n},...grid(i));R.push(S)}else R.push(o.net?racer({...o.net[i],human:true},...grid(i)):racer({name:RIVALS[i],car:o.sk>.92?5+i:[0,3,6,1,2][i],col:(i*3+1)%8,sk:o.sk+[.02,-.03,.004,-.045,-.015][i],lane:[2,-2.4,.6,-1,3][i]},...grid(i)))}
 shake=0;keys={};mode='play';camV=null;camH=S.h;$('panel').hidden=true;for(const k of['hud','pad','pause','cam','map'])$(k).hidden=false;$('goal').hidden=o.reto==null;$('pos').parentNode.hidden=n==1;$('msg').style.opacity=0;document.activeElement?.blur()};
const demo=()=>{mode='menu';race=null;clearCars();if(ti<0)setTrack(0);S=racer({me:true,name:'',car:P.car,col:colOf(P.car),nitro:0},22,0);R=[S];for(const k of['hud','pad','pause','cam','map'])$(k).hidden=true;$('msg').style.opacity=$('drift').style.opacity=0;quiet()};
const say=(t,s=1.2)=>{$('msg').textContent=t;$('msg').style.opacity=1;msgT=s},fmt=n=>Math.round(n).toLocaleString('es');
const goal=()=>T.L*LAPS;
const board=()=>[...R].sort((a,b)=>(a.gone?1:0)-(b.gone?1:0)||(race?.dr?b.score-a.score:a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.d-a.d));

// ---------- Sonido ----------
let ac,master,engine,engGain,nextNote=0,step=0;
const audio=()=>{if(ac){ac.resume().catch(()=>{});return}try{ac=new AudioContext();master=ac.createGain();master.gain.value=muted?0:.5;master.connect(ac.destination);
 engine=ac.createOscillator();engine.type='sawtooth';const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;engGain=ac.createGain();engGain.gain.value=0;engine.connect(f).connect(engGain).connect(master);engine.start()}catch(e){ac=null}};
const tone=(f,d=.12,type='square',v=.12,to=f,when=0)=>{if(!ac)return;const t=Math.max(ac.currentTime,when),o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(master);o.start(t);o.stop(t+d)};
const CH=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]],mid=n=>440*2**((n-69)/12);
const music=()=>{if(!ac||mode!='play')return;if(nextNote<ac.currentTime)nextNote=ac.currentTime+.05;while(nextNote<ac.currentTime+.15){const c=CH[Math.floor(step/16)%4],i=step%16;
 if(i%2==0)tone(mid(c[0]-12+(i%8==6?12:0)),.16,'triangle',.22,mid(c[0]-12+(i%8==6?12:0)),nextNote);
 if([0,3,6,8,11,14].includes(i))tone(mid(c[(i+step/16|0)%3]+12),.13,'square',.035,mid(c[(i+step/16|0)%3]+12),nextNote);
 if(i%8==0)tone(120,.12,'sine',.4,40,nextNote);step++;nextNote+=.115}};


let skidG;const skid=v=>{if(!ac)return;if(!skidG){const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=b;n.loop=true;f.type='bandpass';f.frequency.value=1150;f.Q.value=5;skidG=ac.createGain();skidG.gain.value=0;n.connect(f).connect(skidG).connect(master);n.start()}skidG.gain.setTargetAtTime(v,ac.currentTime,.05)};
const quiet=()=>{if(engGain)engGain.gain.setTargetAtTime(0,ac.currentTime,.05);if(skidG)skid(0)};

// ---------- Física ----------
const TOP=52;
const project=r=>{let b=1e9,bi=r.idx;for(let j=-12;j<=12;j++){const i=(r.idx+j+T.N)%T.N,q=T.s[i],d=(q.x-r.x)**2+(q.z-r.z)**2;if(d<b){b=d;bi=i}}r.idx=bi;const q=T.s[bi],dx=r.x-q.x,dz=r.z-q.z,a=dx*q.tx+dz*q.tz;let s=bi*T.st+a,dd=mod(s-mod(r.d,T.L)+T.L/2,T.L)-T.L/2;r.d+=dd;r.o=dx*q.tz-dz*q.tx;const l=locate(T,r.d);r.y=l.y;r.sl=l.sl;r.th=l.h;r.k=l.k};
const drive=(r,dt,k)=>{const c=CARS[r.car],want=(k.left?1:0)-(k.right?1:0),boost=r.boost=k.nitro&&r.nitro>0&&!k.brake;
 r.steer+=clamp(want-r.steer,-6.5*dt,6.5*dt);const st=r.steer,top=TOP*c.top*(boost?1.22:1),g=Math.sqrt(c.grip);
 if(!r.drift&&k.hand&&r.V>10&&Math.abs(st)>.22)r.drift=Math.sign(st);
 if(r.drift&&(r.V<7||!k.hand&&Math.abs(r.beta)<.14))r.drift=0;
 let dphi,yaw;
 if(r.drift){const aim=k.hand?r.drift*(.36+.36*st*r.drift):0;dphi=r.beta*(k.hand?1.95:1.5)*g;yaw=dphi+(aim-r.beta)*(k.hand?4.2:4.6);if(k.hand&&st*r.drift<-.5&&Math.abs(r.beta)<.1)r.drift=-r.drift}
 else{yaw=st*Math.min(2,19.5*g/Math.max(r.V,5))*clamp(r.V/6,0,1);dphi=yaw+r.beta*8}
 r.h+=yaw*dt;r.phi+=dphi*dt;r.beta=clamp(angle(r.h-r.phi),-.95,.95);r.h=r.phi+r.beta;r.yaw=yaw;
 if(k.brake)r.V-=26*dt;else if(r.V<top)r.V+=(boost?20:11.5)*c.acc*(1-(r.V/top)**2)*dt;else r.V-=7*dt;
 r.V-=Math.abs(r.beta)**1.5*8.5*dt+(r.drift?0:Math.abs(st)*r.V*.025*dt)+r.sl*7*dt;
 if(Math.abs(r.o)>HALF+.6)r.V-=r.V*.55*dt;r.V=Math.max(0,r.V);
 r.x+=Math.sin(r.phi)*r.V*dt;r.z+=Math.cos(r.phi)*r.V*dt;project(r);
 if(Math.abs(r.o)>WALL-.3){const s=Math.sign(r.o),l=locate(T,r.d,s*(WALL-.3));r.x=l.x;r.z=l.z;const rel=angle(r.phi-r.th),imp=Math.max(0,Math.sin(rel)*s);if(imp>.02){const back=Math.abs(rel)>Math.PI/2;r.phi=back?r.th+Math.PI:r.th-s*.05;r.h=r.phi+angle(r.h-r.phi)*.5;r.beta=clamp(angle(r.h-r.phi),-.5,.5);r.V*=1-clamp(imp*1.05,.04,.75);if(r.me)crash(imp)}}
 if(boost)r.nitro=Math.max(0,r.nitro-dt*.4/c.tur)};
const crash=i=>{if(i<.09)return;if(S.inv<=0&&i>.16){S.hits++;S.inv=1;if(S.run>150)say('¡Derrape perdido!',.9)}if(i>.12){S.run=0;S.mult=1;S.chain=0}shake=calm?0:clamp(i*1.6,.2,1);tone(150,.3,'sawtooth',.35,45)};
const scoreDrift=(r,dt)=>{const on=Math.abs(r.beta)>.2&&r.V>11&&Math.abs(r.o)<HALF+1.5;if(on){r.cool=1.1;r.chain+=dt;r.mult=Math.min(5,1+Math.floor(r.chain/1.3));r.run+=Math.abs(r.beta)*r.V*dt*13*r.mult;r.nitro=Math.min(1,r.nitro+Math.abs(r.beta)*dt*.42)}
 else if(r.run>0&&(r.cool-=dt)<=0){if(r.run>=100){r.score+=r.run;r.bestDrift=Math.max(r.bestDrift,r.run);if(r.run>400){say(r.run>3000?'¡Mítico!':r.run>1500?'¡Derrapazo!':'¡Bien!',.9);tone(784,.12,'square',.1);tone(1175,.2,'square',.1,1175,ac?ac.currentTime+.1:0)}}r.run=0;r.mult=1;r.chain=0}};
const rival=(r,dt)=>{if(r.human){const n=r.net;if(n){const e=Math.min(1,(performance.now()-n.at)/1000),g=n.d+n.s*e;r.d+=n.s*dt;r.d=Math.abs(g-r.d)>25?g:lerp(r.d,g,1-Math.exp(-dt*7));r.o=lerp(r.o,n.o,1-Math.exp(-dt*9));r.rh=lerp(r.rh||0,n.h,1-Math.exp(-dt*9));r.V=Math.abs(n.s);r.beta=n.b;r.steer=0}}
 else{let v=TOP*r.sk*(1+clamp((S.d-r.d)/140,-1,1)*.05);for(let a=0;a<60;a+=6){const k=Math.abs(locate(T,r.d+a).k),c=Math.sqrt(25*r.sk*r.sk/Math.max(k,.001));v=Math.min(v,Math.sqrt(c*c+2*13*a))}if(r.fin)v=20;r.V+=clamp(v-r.V,-24*dt,10.5*dt);r.d+=r.V*dt;const k=locate(T,r.d+8).k,to=clamp(r.lane*(1-Math.min(1,Math.abs(k)*30))+Math.sign(k)*Math.min(4,Math.abs(k)*130)+(r.push||0),-HALF+1.2,HALF-1.2);r.push=(r.push||0)*(1-dt*1.5);r.o+=clamp(to-r.o,-4*dt,4*dt);r.beta=lerp(r.beta,Math.abs(k)>.016?clamp(k*r.V*.5,-.6,.6):0,1-Math.exp(-dt*4));r.rh=r.beta;if(!r.fin&&r.d>=goal())r.fin=S.t-(r.d-goal())/r.V}
 const q=locate(T,r.d,r.o);r.x=q.x;r.z=q.z;r.y=q.y;r.sl=q.sl;r.h=q.h+(r.rh||0);r.phi=q.h};
let badT=0,stopT=0;
const update=dt=>{clock+=dt;shake=Math.max(0,shake-dt*2.5);for(const p of puffs)if(p.t<1){p.t+=dt/1.1;const s=(.9+p.t*3.6)*p.big;p.s.scale.set(s,s,1);p.s.position.y=p.y+s*.42+p.t*.6;p.s.material.opacity=(1-p.t)*.5;if(p.t>=1)p.s.visible=false}
 if(mode=='menu'||mode=='pause')return;
 if(mode=='end'){S.t+=dt;const l=locate(T,S.d+14);S.V=Math.max(12,S.V-9*dt);S.d+=S.V*dt;S.o*=1-dt;const q=locate(T,S.d,S.o);S.x=q.x;S.z=q.z;S.y=q.y;S.sl=q.sl;S.phi=q.h;S.beta*=1-dt*3;S.h=S.phi+S.beta;S.drift=0;for(const r of R)if(r!=S)rival(r,dt);return}
 if(msgT>0&&(msgT-=dt)<=0)$('msg').style.opacity=0;
 if(S.count>0){const a=Math.ceil(S.count);S.count-=dt;const b=Math.ceil(S.count);if(b!=a&&b<=3||!S.shown){S.shown=true;if(b>0){say(Math.min(3,b));tone(440,.15)}else{say('¡Ya!');tone(880,.4)}}if(S.count>0)return}
 music();S.t+=dt;S.inv-=dt;const l0=Math.floor(S.d/T.L);drive(S,dt,keys);scoreDrift(S,dt);
 for(const r of R)if(r!=S&&!r.gone){rival(r,dt);const dx=S.x-r.x,dz=S.z-r.z,d=Math.hypot(dx,dz);if(d<2.5&&d>.01){const p=(2.5-d)/d,ah=dx*Math.sin(S.phi)+dz*Math.cos(S.phi);S.x+=dx*p*.8;S.z+=dz*p*.8;if(!r.human)r.push=clamp((r.push||0)+(r.o>S.o?1:-1)*6*dt,-3,3);if(ah<-.8&&S.V>r.V)S.V=Math.max(r.V*.94,S.V-60*dt);else if(ah>.8&&!r.human&&r.V>S.V)r.V=S.V*.94;project(S);if(clock-(S.bump||0)>.5){S.bump=clock;tone(120,.12,'square',.2,70)}}}
 // Atascado o en sentido contrario: vuelve a la pista
 const wrong=Math.cos(angle(S.h-S.th))<-.2;badT=wrong?badT+dt:0;stopT=S.V<3&&S.t>3&&!keys.brake?stopT+dt:0;if(badT>.6&&msgT<=0)say('¡Sentido contrario!',.8);if(badT>1.8||stopT>2)respawn();
 const l1=Math.floor(S.d/T.L);if(l1>l0&&l1==LAPS-1&&l1>(S.lapSaid||0)){S.lapSaid=l1;say('¡Última vuelta!',1.6);[523,659,784].forEach((f,i)=>tone(f,.2,'square',.1,f,ac?ac.currentTime+i*.09:0))}
 S.pos=board().indexOf(S)+1;
 if(engine){engine.frequency.setTargetAtTime(48+(S.V%17)/17*62+S.V*.9,ac.currentTime,.04);engGain.gain.setTargetAtTime(.11,ac.currentTime,.1);skid(Math.abs(S.beta)>.18&&S.V>9?.22:0)}
 if(S.d>=goal())finish()};
const respawn=()=>{const q=locate(T,S.d);Object.assign(S,{x:q.x,z:q.z,h:q.h,phi:q.h,beta:0,drift:0,V:12,steer:0,run:0,mult:1,chain:0});badT=stopT=0;project(S)};
const finish=()=>{if(S.run>=100){S.score+=S.run;S.bestDrift=Math.max(S.bestDrift,S.run)}S.run=0;S.fin=S.t-(S.d-goal())/Math.max(S.V,1);S.t=S.fin;S.score=Math.round(S.score);
 for(const r of R)if(!r.human&&!r.fin&&r!=S)r.guess=S.t+(goal()-r.d)/(34*r.sk);S.pos=board().indexOf(S)+1;mode='end';keys={};quiet();
 const pb=race.dr?P.top[race.tr]||0:P.best[race.tr]||1e9;S.rec=race.dr?S.score>pb:S.fin<pb;if(S.rec)race.dr?P.top[race.tr]=S.score:P.best[race.tr]=S.fin;let win=null;
 if(race.reto!=null){const q=RETOS[race.reto];win=q.ok(S);S.first=win&&!P.won.includes(race.reto);if(S.first){P.won.push(race.reto);if(!P.cars.includes(q.car))P.cars.push(q.car)}}S.win=win;save();
 [523,659,784,1047].forEach((f,i)=>tone(win===false?f/2:f,.25,'square',.1,win===false?f/2:f,ac?ac.currentTime+i*.12:0));
 sendMe(true);for(const k of['hud','pad','pause','cam','map'])$(k).hidden=true;$('msg').style.opacity=$('drift').style.opacity=0;go('result')};

// ---------- Imagen ----------
const size=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio||1,quality));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};let quality=touch?1.5:1.75,slow=0,fastN=0;
const place3=(r,dt)=>{const m=r.m;m.visible=!r.gone;m.position.set(r.x,r.y+.05,r.z);m.rotation.set(0,0,0);m.rotation.order='YXZ';m.rotation.y=r.h;m.rotation.x=-Math.atan(r.sl)*Math.cos(angle(r.h-(r.th??r.phi)));const u=m.userData;u.body.rotation.z=lerp(u.body.rotation.z,clamp((r.yaw||0)*.02*Math.min(r.V,30)/10+r.beta*.09,-.09,.09),.15);u.body.rotation.x=lerp(u.body.rotation.x,r.boost?-.02:0,.1);
 for(const w of u.wheels){w.w.rotation.x+=r.V*dt/u.r;if(w.front)w.h.rotation.y=clamp((r.steer||0)*.38-r.beta*.75,-.6,.6)}
 const sl=Math.abs(r.beta)>.19&&r.V>8,off=Math.abs(r.o)>HALF+.4&&r.V>8;if(mode=='play'||mode=='end'){const ax=CARS[r.car].ax[1],w=.72;for(const s of[1,-1]){const x=r.x+Math.sin(r.h)*ax+Math.cos(r.h)*w*s,z=r.z+Math.cos(r.h)*ax-Math.sin(r.h)*w*s;mark(r,x,r.y,z,s,sl&&!off);if((sl||off)&&(r.acc=(r.acc||0)+dt)>(r.me?.028:.07)){r.acc=0;puff(x,r.y,z,off?T.ground[0]:'#f4f4f8',r.me?1:.8)}}
  if(r.boost)for(const s of[1,-1])puff(r.x-Math.sin(r.h)*2.2+Math.cos(r.h)*.32*s,r.y,r.z-Math.cos(r.h)*2.2-Math.sin(r.h)*.32*s,'#ff9a3c',.3)}};
const VIEWSET=[[6.4,2.5,1.1,6],[9.5,4.4,1,6],[-.45,1.12,1.0,14]];
const look=new T3.Vector3(),cp=new T3.Vector3();
const cam=dt=>{const tall=camera.aspect<.8;if(mode=='menu'){const a=calm?.7:clock*.22+.7,g=screen=='garage'||screen=='garageRoom',r=tall?8.6:6.6;camera.position.set(S.x+Math.sin(a)*r,S.y+1.9,S.z+Math.cos(a)*r);look.set(S.x,S.y+(tall?1.9:1.3),S.z);camera.fov=tall?62:50;camera.updateProjectionMatrix();camera.lookAt(look);return}
 const[b,h,ly,f]=VIEWSET[mode=='end'?1:view],in1=view==2&&mode!='end',dir=in1?S.h:S.phi+S.beta*.38;camH=in1?dir:camH+angle(dir-camH)*(1-Math.exp(-dt*7));const sp=clamp(S.V/TOP,0,1.2),bk=b+(in1?0:sp*1.1+(S.boost?.6:0)+(tall?1.6:0));cp.set(S.x-Math.sin(camH)*bk,S.y+h+(in1?0:S.sl*-bk*.6),S.z-Math.cos(camH)*bk);if(shake){cp.x+=rnd(1,-1)*shake*.18;cp.y+=rnd(1,-1)*shake*.18}
 camera.position.copy(cp);look.set(S.x+Math.sin(camH)*f,S.y+ly+S.sl*f,S.z+Math.cos(camH)*f);camera.lookAt(look);const fv=(tall?70:58)+sp*10+(S.boost?5:0);if(Math.abs(camera.fov-fv)>.05){camera.fov=lerp(camera.fov,fv,1-Math.exp(-dt*5));camera.updateProjectionMatrix()}};
const mc=$('map').getContext('2d');let mapB;const drawMap=()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of T.s){a=Math.min(a,q.x);b=Math.max(b,q.x);c=Math.min(c,q.z);d=Math.max(d,q.z)}const k=212/Math.max(b-a,d-c);mapB=(x,z)=>[120-(x-(a+b)/2)*k,120-(z-(c+d)/2)*k]};
const mapDraw=()=>{mc.clearRect(0,0,240,240);for(const[c,w]of[['#1d1a2bd0',16],['#ffffff',7]]){mc.strokeStyle=c;mc.lineWidth=w;mc.lineJoin='round';mc.beginPath();T.s.forEach((q,i)=>i%4||mc.lineTo(...mapB(q.x,q.z)));mc.closePath();mc.stroke()}for(const r of[...R].reverse().sort((a,b)=>(a.me?1:0)-(b.me?1:0)))if(!r.gone){const[x,y]=mapB(r.x,r.z);mc.fillStyle=PAINT[r.col];mc.strokeStyle=r.me?'#ffd23c':'#1d1a2b';mc.lineWidth=r.me?5:3;mc.beginPath();mc.arc(x,y,r.me?11:8,0,7);mc.fill();mc.stroke()}};
const draw=dt=>{for(const r of R)place3(r,mode=='pause'||mode=='menu'?0:dt);cam(dt);skyO.position.copy(camera.position);sun.position.set(S.x+T.dir[0],S.y+T.dir[1],S.z+T.dir[2]);sun.target.position.set(S.x,S.y,S.z);if(T.night){const f=Math.sin(S.h),c=Math.cos(S.h);head.position.set(S.x+f*1.5,S.y+1.6,S.z+c*1.5);head.target.position.set(S.x+f*16,S.y,S.z+c*16)}
 for(const r of R)if(r.tag){const d=camera.position.distanceTo(r.m.position);r.tag.visible=d>10&&d<75;if(d<4.8)r.m.visible=false}renderer.render(scene,camera);
 if(mode=='play'||mode=='pause'){mapDraw();$('pos').textContent=S.pos;$('of').textContent='/'+R.length;$('lap').textContent=clamp(Math.floor(S.d/T.L)+1,1,LAPS)+'/'+LAPS;$('time').textContent=clock2(S.t);$('kmh').textContent=Math.round(S.V*3.6);$('nitro').firstChild.style.width=S.nitro*100+'%';$('total').textContent=`Derrape: ${fmt(S.score)}`;if(race.reto!=null)$('goal').textContent=RETOS[race.reto].now(S);$('drift').style.opacity=S.run>60&&mode=='play'?1:0;if(S.run>60){$('dp').textContent=fmt(S.run);$('dm').textContent=S.mult>1?`Multiplicador x${S.mult}`:'Derrapando'}}};
const frame=t=>{const real=(t-last)/1000||0;let dt=Math.min(race?.net?.25:.05,real);last=t;if(real<.2&&mode=='play'&&!document.hidden){slow=lerp(slow||.016,real,.03);if(slow>.03&&++fastN>50){fastN=0;slow=.016;if(quality>1){quality=Math.max(1,quality-.35);size()}else if(sun.castShadow)sun.castShadow=false}}for(let r=dt;r>1e-6;r-=1/90)update(Math.min(r,1/90));draw(dt);requestAnimationFrame(frame)};
// ---------- Pantallas ----------
let screen='home',pickTr=0,pickSk=1,pickDr=0;
const paintCars=()=>{};
const pic=(i,col=colOf(i),dark)=>`<img alt="" src="${photo(i,col)}" ${dark?'class="dark"':''}>`;
const back=(to='home',t='Volver')=>`<button class="btn k" data-go="${to}">${t}</button>`;
const trackBtns=(sel,dis)=>`<div class="grid">${TRACKS.map((t,i)=>`<button class="card ${i==sel?'sel':''}" data-track="${i}" ${dis?'disabled':''}><h3>${t.name}</h3><span>${t.sub}</span>${P.best[i]?`<span class="p">Mejor tiempo ${clock2(P.best[i])}</span>`:''}${P.top[i]?`<span class="p">Mejor derrape ${fmt(P.top[i])}</span>`:''}</button>`).join('')}</div>`;
const kindBtns=(sel,dis)=>`<div class="seg" role="group" aria-label="Tipo de prueba">${['Carrera','Derrape'].map((n,i)=>`<button data-dr="${i}" class="${i==sel?'sel':''}" ${dis?'disabled':''}>${n}</button>`).join('')}</div>`;
const place=r=>r.gone?'Se fue':race?.dr?`${fmt(r.score)} puntos`:r.fin?clock2(r.fin):r.guess?clock2(r.guess):'En carrera';
const VIEWS={
 home:()=>`<h1>Calle Mítica 3D</h1><div class="home"><button class="btn" data-go="quick">Carrera rápida</button><button class="btn" data-go="retos">Retos</button><button class="btn" data-go="friends">Con amigos</button><button class="btn" data-go="garage">Garaje</button></div>`,
 quick:()=>`<h2>Carrera rápida</h2><div class="row">${kindBtns(pickDr)}</div>${trackBtns(pickTr)}<div class="row" ${pickDr?'hidden':''}><div class="seg" role="group" aria-label="Dificultad">${['Tranquila','Picada','Salvaje'].map((n,i)=>`<button data-sk="${i}" class="${i==pickSk?'sel':''}">${n}</button>`).join('')}</div></div><div class="row">${back()}<button class="btn" data-act="quick">Correr</button></div>
 <p style="margin-top:18px">${pickDr?'Gana quien suma más puntos derrapando, no quien llega antes. ':''}${touch?'El coche acelera solo. En las curvas, gira y mantén pulsado Derrape.':'El coche acelera solo. Flechas o A y D para girar, abajo para frenar, espacio para derrapar, mayúsculas para el turbo y C para cambiar de cámara.'} Gira hacia dentro para cerrar el derrape y hacia fuera para abrirlo. Derrapar carga el turbo.</p>`,
 retos:()=>`<h2>Retos: ${P.won.length} de ${RETOS.length}</h2><div class="grid">${RETOS.map((r,i)=>{const w=P.won.includes(i),open=w||i<P.won.length+3;return`<button class="card ${w?'sel':''}" data-reto="${i}" ${open?'':'disabled'}>${pic(r.car,CARS[r.car].col,!w)}<h3>${r.name}</h3><span>${open?r.goal:'Supera más retos para abrirlo'}</span><span class="p">${w?'Conseguido: ':'Premio: '}${CARS[r.car].name}</span></button>`}).join('')}</div><div class="row">${back()}</div>`,
 garage:()=>`<h2>Garaje</h2><div class="row" role="group" aria-label="Pintura">${PAINT.map((c,i)=>`<button class="sw ${colOf(P.car)==i?'sel':''}" style="background:${c}" data-paint="${i}" aria-label="Color ${i+1}"></button>`).join('')}</div><div class="grid">${CARS.map((c,i)=>{const o=owned(i),q=RETOS.find(r=>r.car==i),bar=(n,v,a,b)=>`${n}<i style="--w:${clamp((v-a)/(b-a)*85+15,8,100)}%"></i>`;return`<button class="card ${P.car==i?'sel':''}" data-pick="${i}" ${o?'':'disabled'}>${pic(i,colOf(i),!o)}<h3>${c.name}</h3><span>${o?c.sub:`Se gana en «${q.name}»`}</span><div class="st">${bar('Velocidad',c.top,.94,1.08)}${bar('Aceleración',c.acc,.9,1.18)}${bar('Agarre',c.grip,.9,1.28)}${bar('Turbo',c.tur,.95,1.15)}</div></button>`}).join('')}</div><div class="row">${back()}</div>`,
 friends:()=>`<h2>Con amigos</h2><p style="margin-top:10px">${DIRECT?'Crea una sala y pasa el enlace. Nadie necesita cuenta.':'Crea una sala y pasa el código.'} Cada uno corre desde su dispositivo, hasta 8 a la vez.</p>
 <div class="row"><label>Tu nombre<input id="nick" maxlength="14" autocomplete="off" value="${esc(P.name)}"></label></div><div class="row"><button class="btn" data-act="create">Crear sala</button></div>
 <div class="row"><label>Código de la sala<input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" value="${esc(invite)}"></label><button class="btn" style="align-self:end" data-act="join">Entrar</button></div><p id="net" role="status" style="margin-top:14px;color:var(--sun)">${esc(netMsg)}</p><div id="open"></div><div class="row">${back()}</div>`,
 room:()=>{const l=people(),h=host(),mine=h&&h.sameTab,tr=clamp(h?.presence.trk|0,0,3);return`<h2>Sala</h2><div class="code big">${esc(code.toUpperCase())}</div>${DIRECT?'<p>Pasa el enlace y tus amigos entran directos.</p><div class="row"><button class="btn" data-act="invite">Invitar amigos</button><button class="btn k" data-go="nameRoom">Cambiar nombre</button></div>':'<p>Abrid este mismo enlace, entrad en «Con amigos» y escribid el código.</p>'}
 <ol>${l.map(p=>`<li class="${p.sameTab?'me':''}"><b>${p==h?'★':''}</b>${pic(carOf(p),colP(p))}<span>${esc(nameOf(p))}</span><span>${p.presence.st=='race'?'Corriendo':p==h?'Anfitrión':'Listo'}</span></li>`).join('')}</ol><div class="row">${kindBtns(h?.presence.dr?1:0,!mine)}</div>${trackBtns(tr,!mine)}
 <div class="row">${back('leave','Salir')}<button class="btn k" data-go="garageRoom">Cambiar coche</button>${mine?`<button class="btn" data-act="start" ${l.length<2?'disabled':''}>${l.length<2?'Esperando amigos':'Empezar carrera'}</button>`:'<p>El anfitrión elige circuito y da la salida.</p>'}</div>`},
 nameRoom:()=>`<h2>Tu nombre</h2><div class="row"><label>Así te verán en la carrera<input id="nick" maxlength="14" autocomplete="off" value="${esc(P.name)}"></label></div><div class="row"><button class="btn" data-go="room">Listo</button></div>`,
 garageRoom:()=>VIEWS.garage().replace('data-go="home"','data-go="room"'),
 pause:()=>`<h2>${race.net?'¿Dejar la carrera?':'En pausa'}</h2><p style="margin-top:10px">${race.net?'La carrera sigue mientras lo piensas.':race.reto!=null?RETOS[race.reto].goal:T.name}</p><div class="row">${back('quit','Abandonar')}${race.net?'':'<button class="btn k" data-act="again">Reiniciar</button>'}<button class="btn" data-act="resume">Seguir</button></div>`,
 result:()=>{const r=race.reto!=null?RETOS[race.reto]:null,l=race.net||race.dr?board():board().sort((a,b)=>(a.fin||a.guess)-(b.fin||b.guess));return`<h2>${r?S.win?'¡Reto superado!':'¡Casi! Prueba otra vez':R.length==1?'¡Terminado!':S.pos==1?'¡Has ganado!':`Has quedado ${S.pos}.º`}</h2>
 ${S.first?`<div class="prize">${pic(r.car,CARS[r.car].col)}<h3>${CARS[r.car].name} ya es tuyo</h3><span>${CARS[r.car].sub}</span></div>`:r?`<p style="margin-top:8px">${r.goal}</p>`:''}
 <ol>${l.map((q,i)=>`<li class="${q==S?'me':''}"><b>${i+1}</b>${pic(q.car,q.col)}<span>${esc(q.name)}</span><span>${place(q)}</span></li>`).join('')}</ol><p style="margin-top:12px">${race.dr?`Tiempo ${clock2(S.fin)}. `:`${fmt(S.score)} puntos de derrape. `}Mejor derrape: ${fmt(S.bestDrift)}. Golpes: ${S.hits}.${S.rec?' ¡Nuevo récord en este circuito!':''}</p>
 <div class="row">${race.net?`<button class="btn" data-go="room">Volver a la sala</button>`:`${back(r?'retos':'quick')}${S.first?`<button class="btn" data-act="use">Conducirlo</button>`:''}<button class="btn ${S.first?'k':''}" data-act="again">Otra vez</button>`}</div>`}
};
let lastHtml='';
const render=()=>{if($('panel').hidden)return;const html=`<div class="in">${VIEWS[screen]()}</div>`;if(html==lastHtml)return;lastHtml=html;const y=$('panel').scrollTop,a=document.activeElement?.dataset,k=a&&Object.entries(a)[0];$('panel').className=screen=='home'?'':'solid';$('panel').innerHTML=html;$('panel').scrollTop=y;paintCars();if(k)[...$('panel').querySelectorAll(`[data-${k[0]}]`)].find(e=>e.dataset[k[0]]==k[1])?.focus({preventScroll:true});if(screen=='friends')rooms()};
const go=s=>{if(s=='leave'){leave();s='friends'}if(s=='quit'){const n=race.net,r=race.reto;if(n)sendQuit();demo();s=n?'room':r!=null?'retos':'home'}
 if(mode=='end'&&s!='result'){demo()}
 if(s=='room'&&!room)s='friends';if(s=='room')pushLobby();screen=s;$('panel').hidden=false;lastHtml='';render();$('panel').scrollTop=0;if(mode=='menu'&&!touch)$('panel').querySelector('.btn:not(.k):not(:disabled)')?.focus({preventScroll:true})};
const pause=()=>{if(mode!='play')return;if(!race.net)mode='pause';keys={};$('pad').hidden=$('pause').hidden=$('cam').hidden=true;quiet();go('pause')};
const resume=()=>{mode='play';$('cam').hidden=false;$('panel').hidden=true;$('pad').hidden=$('pause').hidden=false;document.activeElement?.blur()};
const startReto=i=>{const r=RETOS[i];launch({tr:r.tr,riv:r.riv,sk:r.sk,dr:r.dr,reto:i})};
const ACT={quick:()=>launch({tr:pickTr,riv:pickDr?0:5,sk:[.8,.88,.95][pickSk],dr:pickDr}),again:()=>launch({...race}),resume,use:()=>{P.car=RETOS[race.reto].car;save();go('retos')},create:()=>enter(Array.from({length:4},()=>'abcdefghjkmnpqrstuvwxyz'[Math.floor(rnd(23))]).join(''),true),join:()=>enter($('code').value.trim().toLowerCase()),start:()=>hostStart(),invite:async()=>{const u=location.href,b=$('panel').querySelector('[data-act=invite]');if(touch&&navigator.share){try{await navigator.share({title:'Calle Mítica 3D',text:'¡Corre contra mí!',url:u});return}catch(e){if(e.name=='AbortError')return}}try{await navigator.clipboard.writeText(u);b.textContent='¡Enlace copiado!'}catch(e){b.textContent='Copia la dirección de arriba'}setTimeout(()=>{if(b.isConnected)b.textContent='Invitar amigos'},2500)}};
$('panel').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audio();const d=b.dataset;
 if(d.go)go(d.go);else if(d.act)ACT[d.act]();else if(d.track!=null){if(room&&screen=='room')say2({trk:+d.track});else pickTr=+d.track;render()}else if(d.dr){if(room&&screen=='room')say2({dr:+d.dr});else pickDr=+d.dr;render()}else if(d.sk){pickSk=+d.sk;render()}else if(d.reto)startReto(+d.reto);
 else if(d.pick){P.car=+d.pick;save();demo();pushLobby();render()}else if(d.paint){P.cols[P.car]=+d.paint;save();demo();pushLobby();render()}else if(d.room)enter(d.room)};
$('panel').oninput=e=>{if(e.target.id=='nick'){P.name=e.target.value.slice(0,14);save()}if(e.target.id=='code')invite=e.target.value};
$('panel').onkeydown=e=>{if(e.target.id=='code'&&e.key=='Enter'){e.preventDefault();ACT.join()}};

// ---------- Salas en tiempo real ----------
// ---------- Conexión directa entre navegadores, sin cuentas (PeerJS) ----------
// Quien crea la sala hace de centro: recibe el estado de cada piloto y lo reparte.
const directLobby=()=>({peers:()=>[],onPeers:()=>()=>{},presence:async()=>{},join:(name,create)=>new Promise((ok,no)=>{
 const id='mitica-es-'+name,opts=window.MITICA_PEER||{},me=create?id:'p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36),all={},conns={},listeners=[];
 let peer,hub,mine={},order=1,ready=false,dead=false,dirty=false,tries=0,retry;
 const snap=()=>Object.entries(all).map(([p,x])=>({peer:p,presence:x,by:null,isMe:p==me,sameTab:p==me,kind:'viewer',guest:false}));let peers=[];
 const fire=()=>{peers=snap();listeners.forEach(l=>l.f({peers}))};
 const end=(code,msg)=>{if(dead)return;dead=true;clearInterval(timer);clearTimeout(retry);clearTimeout(limit);document.removeEventListener('visibilitychange',wake);try{peer?.destroy()}catch(e){}if(ready)listeners.forEach(l=>l.err?.({code}));else no({code,message:msg})};
 const done=()=>{if(ready)return;ready=true;clearTimeout(limit);fire();ok(room)};
 const plain=p=>p&&typeof p=='object'&&!Array.isArray(p)&&JSON.stringify(p).length<4000;
 const open=()=>{peer=new Peer(me,opts);
  peer.on('open',()=>{if(create){all[me]={...mine,j:0};done()}else if(!hub?.open)dial()});
  peer.on('disconnected',()=>{if(!dead&&!peer.destroyed)setTimeout(()=>{if(!dead&&peer.disconnected&&!peer.destroyed)peer.reconnect()},1500)});
  peer.on('connection',c=>{if(!create){c.close();return}c.on('open',()=>{if(Object.keys(conns).length>=7){c.send({full:1});setTimeout(()=>c.close(),500);return}
    conns[c.peer]={c,at:Date.now(),j:order++};dirty=true});
   c.on('data',m=>{const k=conns[c.peer];if(!k||k.c!=c)return;k.at=Date.now();if(m?.bye)drop(c.peer);else if(plain(m?.p)){all[c.peer]={...m.p,j:k.j};delete all[c.peer].go;dirty=true}});
   c.on('close',()=>conns[c.peer]?.c==c&&drop(c.peer))});
  peer.on('error',e=>{if(dead)return;
   if(e.type=='peer-unavailable'){if(!ready){waiting?.();retry=setTimeout(dial,3000)}}
   else if(e.type=='unavailable-id'){if(create&&++tries<12){peer.destroy();retry=setTimeout(open,2500)}else end('taken')}
   else if(e.type=='browser-incompatible')end('unsupported');
   else if(!ready&&['network','server-error','socket-error','socket-closed'].includes(e.type)){if(++tries<5){peer.destroy();retry=setTimeout(open,2000)}else end('offline')}})};
 const drop=p=>{if(!conns[p])return;try{conns[p].c.close()}catch(e){}delete conns[p];delete all[p];dirty=true};
 let seenHub=0;
 const dial=()=>{if(dead||ready||peer.destroyed)return;if(peer.disconnected){peer.reconnect();return}const old=hub;const c=hub=peer.connect(id,{reliable:true,serialization:'json'});try{old?.close()}catch(e){}
  retry=setTimeout(()=>{if(!ready&&hub==c)dial()},12000);
  c.on('open',()=>{clearTimeout(retry);c.send({p:mine})});
  c.on('data',m=>{if(hub!=c)return;seenHub=Date.now();if(m?.full){end('full');return}if(!m?.all||!m.all[me])return;for(const k in all)if(!m.all[k])delete all[k];for(const k in m.all)if(plain(m.all[k]))all[k]=k==me?{...mine,j:m.all[k].j}:m.all[k];if(ready)fire();else done()});
  c.on('close',()=>{if(hub==c&&ready)end('host_left')})};
 // Quien reparte agrupa los cambios; el resto avisa de que sigue aquí
 let beat=0;const timer=setInterval(()=>{const now=Date.now();if(create){if(dirty||now-beat>4000){dirty=false;beat=now;const m={all};for(const k in conns)if(conns[k].c.open)conns[k].c.send(m);if(ready)fire()}for(const k in conns)if(now-conns[k].at>60000)drop(k)}
  else if(ready){if(now-beat>4000){beat=now;if(hub.open)hub.send({p:mine})}if(now-seenHub>60000&&!document.hidden)end('host_left')}},60);
 const wake=()=>{if(!document.hidden){seenHub=Date.now();for(const k in conns)conns[k].at=Date.now();if(peer?.disconnected&&!peer.destroyed)peer.reconnect()}};document.addEventListener('visibilitychange',wake);
 const limit=setTimeout(()=>end('timeout'),90000);
 const room={peers:()=>peers,onPeers:(f,err)=>{const l={f,err};listeners.push(l);setTimeout(()=>f({peers}));return()=>listeners.splice(listeners.indexOf(l),1)},
  presence:async p=>{if(dead)return;mine={...mine,...p};for(const k in mine)if(mine[k]==null)delete mine[k];all[me]={...mine,j:all[me]?.j??0};if(create)dirty=true;else{beat=Date.now();if(hub.open)hub.send({p:mine})}fire()},
  leave:async()=>{if(dead)return;try{if(!create&&hub.open)hub.send({bye:1})}catch(e){}dead=true;clearInterval(timer);document.removeEventListener('visibilitychange',wake);const p=peer;setTimeout(()=>p.destroy(),200)}};
 addEventListener('pagehide',()=>{if(!dead&&!create&&hub?.open)try{hub.send({bye:1})}catch(e){}});
 const waiting=()=>net('Buscando la sala. Si quien la creó tiene el juego en segundo plano, pídele que vuelva a abrirlo.');
 open()})});

const DIRECT=typeof directLobby=='function';
let lobby=null,room=null,code='',invite=(/^#sala-([a-z]{4})$/.exec(location.hash)||[])[1]||'',netMsg='',joined=0,lastSend=0,seen='',joining=false;
const say2=p=>room?.presence(p).catch(()=>{});
const nameOf=p=>String(p.presence.n||'Piloto').slice(0,14),carOf=p=>CARS[p.presence.c]?+p.presence.c:0,colP=p=>PAINT[p.presence.k]?+p.presence.k:0;
const people=()=>room?room.peers().filter(p=>p.kind=='viewer'&&p.presence.n).sort((a,b)=>(+a.presence.j||0)-(+b.presence.j||0)||(a.peer<b.peer?-1:1)).slice(0,8):[];
const host=()=>people()[0];
const net=t=>{netMsg=t;const e=$('net');if(e)e.textContent=t};
const pushLobby=()=>{if(!room||race?.net&&mode!='menu')return;say2({n:P.name||'Piloto',c:P.car,k:colOf(P.car),j:joined,st:'lobby',p:null})};
const enter=async(c,create)=>{if(joining)return;P.name=($('nick')?.value||P.name).trim().slice(0,14);if(DIRECT&&!P.name)P.name='Piloto '+Math.floor(rnd(100,10));if(!P.name){net('Escribe tu nombre primero.');$('nick')?.focus();return}save();
 if(!/^[a-z]{4}$/.test(c)){net('El código tiene 4 letras.');return}
 if(!lobby){net('El multijugador no está conectado. Abre el juego en claude.ai con tu sesión iniciada y espera unos segundos.');return}
 joining=true;net('Entrando en la sala…');
 try{room=await lobby.join('3d-'+c,create);if(DIRECT)try{create?sessionStorage.setItem('mitica-host',c):sessionStorage.removeItem('mitica-host')}catch(e){}code=c;joined=Date.now();seen='';netMsg='';lobby.presence({room:c,n:P.name}).catch(()=>{});try{history.replaceState(null,'','#sala-'+c)}catch(e){}
  const mineRoom=room;room.onPeers(ch=>onRoom(ch),()=>{if(room==mineRoom){room=null;net(DIRECT?'La sala se ha cerrado: quien la creó ha salido o ha perdido la conexión.':'Se ha cortado la conexión con la sala.');if(mode=='menu')go('friends');else if(race?.net)for(const q of R)if(q.human&&!q.fin)q.gone=true;if(screen=='result')render()}});pushLobby();go('room')}
 catch(e){room=null;net(e?.code=='full'?'La sala está llena: caben 8 pilotos.':e?.code=='timeout'?'No se encontró la sala. Comprueba que quien la creó la tenga abierta.':e?.code=='offline'?'No se pudo conectar. Revisa tu conexión a internet.':e?.code=='not_permitted'?'Tu cuenta no puede entrar en salas de este juego.':'No se pudo entrar en la sala. Prueba otra vez.')}
 joining=false};
const leave=()=>{try{sessionStorage.removeItem('mitica-host')}catch(e){}room?.leave().catch(()=>{});room=null;lobby?.presence({room:null}).catch(()=>{});invite='';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}};
const hostStart=()=>{const l=people(),h=host();if(!h?.sameTab||l.length<2)return;say2({go:{id:Date.now().toString(36),tr:clamp(h.presence.trk|0,0,3),dr:h.presence.dr?1:0,who:l.filter(p=>p.presence.st!='race').map(p=>p.peer)}})};
const onRoom=()=>{if(!room)return;const l=people(),h=l[0],me=l.find(p=>p.sameTab),s=h?.presence.go;
 if(s&&s.id!==seen&&Array.isArray(s.who)){seen=s.id;if(me&&s.who.includes(me.peer)&&(mode=='menu'||mode=='end')){const grid=s.who.map(id=>l.find(p=>p.peer==id)).filter(Boolean).map(p=>({peer:p.peer,name:nameOf(p),car:carOf(p),col:colP(p),me:p.sameTab}));say2({st:'race',p:null});launch({tr:clamp(s.tr|0,0,3),net:grid,dr:s.dr?1:0,id:s.id,riv:0})}}
 if(race?.net){for(const r of R)if(r.human){const p=l.find(q=>q.peer==r.peer);if(!p||p.presence.st=='lobby'&&!r.fin&&S.t>3)r.gone=!r.fin;else{const q=p.presence.p;if(q&&q.id===race.id&&[q.d,q.o,q.h,q.s,q.b,q.sc].every(Number.isFinite)&&q!==r.raw){r.raw=q;r.net={d:clamp(q.d,-200,goal()+2000),o:clamp(q.o,-WALL,WALL),h:clamp(q.h,-3.2,3.2),s:clamp(q.s,-90,90),b:clamp(q.b,-1,1),at:performance.now()};r.score=clamp(q.sc,0,1e6);if(q.f>0&&!r.fin){r.fin=+q.f;if(mode=='play'||mode=='end')S.pos=board().indexOf(S)+1}}}}}
 if(screen=='room'||screen=='result'&&race?.net)render()};
const sendMe=force=>{if(!room||!race?.net||mode=='menu'||!force&&performance.now()-lastSend<70)return;lastSend=performance.now();say2({p:{id:race.id,d:+S.d.toFixed(2),o:+S.o.toFixed(2),h:+angle(S.h-(S.th??S.phi)).toFixed(3),s:S.count>0?0:+(S.V*Math.cos(angle(S.phi-(S.th??S.phi)))).toFixed(1),b:+S.beta.toFixed(2),sc:Math.round(S.score),f:S.fin||0}})};
const sendQuit=()=>{race=null;mode='menu';pushLobby()};
setInterval(()=>{if(mode=='play'||mode=='end')sendMe()},70);
const rooms=()=>{const b=$('open');if(!b||!lobby)return;const m={};for(const p of lobby.peers())if(/^[a-z]{4}$/.test(p.presence.room)&&!p.sameTab)(m[p.presence.room]??=[]).push(nameOf(p));b.innerHTML=Object.keys(m).length?`<h3 style="margin-top:20px">Salas abiertas ahora</h3><div class="grid">${Object.entries(m).slice(0,12).map(([c,n])=>`<button class="card" data-room="${c}"><h3>${c.toUpperCase()}</h3><span>${esc(n.slice(0,8).join(', '))}</span></button>`).join('')}</div>`:''};
const connect=async()=>{if(DIRECT){lobby=directLobby();let h='';try{h=sessionStorage.getItem('mitica-host')||''}catch(e){}if(invite){net('Entrando en la sala…');enter(invite,h==invite)}addEventListener('hashchange',()=>location.reload());}};


// ---------- Controles ----------
const MAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brake',KeyS:'brake',Space:'hand',ShiftLeft:'nitro',ShiftRight:'nitro',ArrowUp:'none',KeyW:'none'};
addEventListener('keydown',e=>{const esc=e.code=='Escape'||e.code=='KeyP'&&e.target.tagName!='INPUT';if(mode=='play'&&$('panel').hidden){const k=MAP[e.code];if(k){keys[k]=true;e.preventDefault()}if(esc&&!e.repeat)pause()}else if(screen=='pause'&&esc&&!e.repeat&&!$('panel').hidden)resume()});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)keys[k]=false});
document.querySelectorAll('#pad button').forEach(b=>{const set=v=>e=>{e.preventDefault();keys[b.dataset.k]=v;b.classList.toggle('on',v);if(v)try{b.setPointerCapture(e.pointerId)}catch(_){}};b.onpointerdown=set(true);b.onpointerup=b.onpointercancel=b.onlostpointercapture=set(false)});
addEventListener('contextmenu',e=>{if(e.target.tagName!='INPUT')e.preventDefault()});
$('pause').onclick=pause;const nextCam=()=>{view=(view+1)%3};$('cam').onclick=()=>{nextCam();$('cam').blur()};addEventListener('keydown',e=>{if(e.code=='KeyC'&&mode=='play'&&!e.repeat)nextCam()});
const mute=()=>{$('off').classList.toggle('m',muted);$('off').setAttribute('aria-label',muted?'Activar sonido':'Silenciar');if(master)master.gain.value=muted?0:.5};
$('off').onclick=()=>{muted=!muted;try{localStorage.setItem('mitica-mute',muted?1:0)}catch(e){}mute();$('off').blur()};
const away=()=>{if(race&&!race.net)pause();else keys={}};addEventListener('blur',away);document.addEventListener('visibilitychange',()=>document.hidden&&away());addEventListener('resize',()=>size());

setTrack(0);size();mute();demo();go(invite?'friends':'home');connect();renderer.compile(scene,camera);$('load').remove();requestAnimationFrame(frame);
