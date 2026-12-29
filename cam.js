// Kamera: macht aus Einzelfotos mit Tiefenkarte eine Fahrt. Eigene Fotos ersetzen die Beispielbilder.
const OWN={},FILM=['gt','suvg','ev','van'];
const LABEL={front:'Außen',rear:'Heck',inside:'Innenraum',boot:'Kofferraum',wheel:'Räder',light:'Licht'};
function shotsOf(id){const o=OWN[id],has=k=>o?.[k];if(has('front'))return Object.keys(LABEL).filter(has);return Object.keys(LABEL).filter(k=>has(k)||k=='front'||k=='wheel'||k=='light'||FILM.includes(id))}
const srcOf=(id,k)=>OWN[id]?.[k]||`img/${id}-${k}.jpg`,depthOf=(id,k)=>OWN[id]?.[k]||(k!='front'&&k!='rear')?null:`img/d/${id}-${k}.jpg?v=2`;
const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D A,Ad,B,Bd;uniform vec4 av,bv;uniform vec4 ap,bp;uniform float mixv,wipe;
vec3 shot(sampler2D T,sampler2D D,vec4 v,vec4 q){vec3 s=vec3(0);float j0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float n=v.w>.001||abs(q.z)>.001?12.:1.;
 for(float i=0.;i<n;i++){float k=n>1.?(i+j0)/n-.5:0.;float z=v.z*(1.+v.w*k);vec2 e=v.xy+(u-.5)/z+vec2(q.z*k,0);float half_=.5/v.z;
  e=clamp(e,vec2(.004),vec2(.996));vec2 r=e;for(int j=0;j<3;j++){float d=texture(D,r).r;r=clamp(e+q.xy*(d-.549)/v.z,vec2(.004),vec2(.996));}
  s+=texture(T,r).rgb;}return s/n;}
void main(){vec3 c=mixv<1.?shot(A,Ad,av,ap):vec3(0);float m=wipe>=0.?step(u.x,wipe):mixv;if(m>0.)c=mix(c,shot(B,Bd,bv,bp),m);o=vec4(c,1);}`;
class Cam{
  constructor(cv,W=1280){this.cv=cv;cv.width=W;cv.height=Math.round(W*878/1600);this.t=new Map;const g=this.g=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
    if(!g){this.x=cv.getContext('2d');return}cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{this.t.clear();this.init()});this.init()}
  init(){const g=this.g,P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));g.attachShader(P,h)}
    g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    this.u={};for(const n of['A','Ad','B','Bd','av','bv','ap','bp','mixv','wipe'])this.u[n]=g.getUniformLocation(P,n);['A','Ad','B','Bd'].forEach((n,i)=>g.uniform1i(this.u[n],i));g.viewport(0,0,this.cv.width,this.cv.height)}
  tex(src,mip){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);return t}
  static img(u){return new Promise((r,n)=>{const i=new Image;i.onload=()=>r(i);i.onerror=n;i.src=u})}
  static flat(){const c=document.createElement('canvas');c.width=4;c.height=32;const x=c.getContext('2d');x.fillStyle='#8c8c8c';x.fillRect(0,0,4,32);return c}
  load(id,k){const key=id+'/'+k+'/'+(OWN[id]?.[k]||'');let r=this.t.get(key);if(r){this.t.delete(key);this.t.set(key,r);return r}
    r={ok:false};this.t.set(key,r);const d=depthOf(id,k);r.p=Promise.all([Cam.img(srcOf(id,k)),d?Cam.img(d).catch(Cam.flat):Cam.flat()]).then(([i,e])=>{if(this.g){r.c=this.tex(i,1);r.d=this.tex(e)}else r.i=i;r.ok=true},()=>{});
    if(this.t.size>12){for(const[o,v]of this.t){if(v.ok&&v!==r){if(this.g){this.g.deleteTexture(v.c);this.g.deleteTexture(v.d)}this.t.delete(o);break}}}return r}
  // a,b: {id,k, v:[x,y,zoom,unschärfe], p:[parallaxe x,y, wischen, tiefe]}
  draw(a,b,mix=0,wipe=-1){const A=this.load(a.id,a.k),B=b&&this.load(b.id,b.k);if(!A.ok&&!B?.ok)return false;let q=a,Q=A;if(!A.ok){q=b;Q=B;mix=0;wipe=-1}if(!B?.ok){mix=0;wipe=-1}
    if(!this.g){const x=this.x,W=this.cv.width,H=this.cv.height,D=(r,s)=>{const z=s.v[2];x.drawImage(r.i,W/2-s.v[0]*W*z,H/2-s.v[1]*H*z,W*z,H*z)};x.globalAlpha=1;D(Q,q);if(wipe>0){x.save();x.beginPath();x.rect(0,0,W*wipe,H);x.clip();D(B,b);x.restore()}else if(mix>0){x.globalAlpha=mix;D(B,b);x.globalAlpha=1}return true}
    const g=this.g,u=this.u,bind=(n,t)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t)};bind(0,Q.c);bind(1,Q.d);const R=B?.ok?B:Q,s=B?.ok?b:q;bind(2,R.c);bind(3,R.d);
    g.uniform4fv(u.av,fit(q.v));g.uniform4fv(u.ap,q.p);g.uniform4fv(u.bv,fit(s.v));g.uniform4fv(u.bp,s.p);g.uniform1f(u.mixv,mix);g.uniform1f(u.wipe,wipe);g.drawArrays(g.TRIANGLES,0,3);return true}
}
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t;
// Bildausschnitt bleibt immer im Foto
function fit(v){const h=.5/v[2];return[Math.max(h,Math.min(1-h,v[0])),Math.max(h,Math.min(1-h,v[1])),v[2],v[3]]}
// Ruhige Fahrt in einem Foto, h = 0..1 über die Dauer
const HOLD={front:[.5,.5,1.05,1.1],rear:[.5,.5,1.05,1.13],inside:[.45,.55,1.04,1.3],boot:[.5,.52,1.04,1.24],wheel:[.5,.5,1.12,1.2],light:[.5,.5,1.12,1.22]};
function hold(id,k,h,T=0){const s=HOLD[k];return{id,k,v:[lerp(.5,s[0],h),lerp(.5,s[1],h),lerp(s[2],s[3],h),0],p:[.05*Math.sin(T*.4)+(h-.5)*.07,0,0,0]}}
// Übergang von Foto a nach b, t = 0..1. Zielpunkte im Startfoto:
const AIM={front:{wheel:[.505,.73],light:[.30,.57],inside:[.46,.27]},rear:{inside:[.71,.27],boot:[.72,.5],wheel:[.43,.77]},boot:{inside:[.5,.36]}};
// Räder und Licht sind exakte Ausschnitte des Außenfotos (38 % der Breite), beide Bilder laufen deckungsgleich
const CROP=1/.38;
function move(id,k,k2,t,T,h=1){const e=ease(t),A=hold(id,k,h,T),B=hold(id,k2,0,T),aim=AIM[k]?.[k2],back=AIM[k2]?.[k],bell=Math.sin(Math.PI*t),own=OWN[id]||{};let m;
  const near=(F,D,at)=>{D.v=[.5+(F.v[0]-at[0])*CROP,.5+(F.v[1]-at[1])*CROP,F.v[2]/CROP,F.v[3]];D.p=[0,0,0,0]};
  const exact=(a,b)=>a=='front'&&(b=='wheel'||b=='light')&&!own[b]&&!own.front;
  if(aim){const x=exact(k,k2),z0=A.v[2],z=x?CROP*B.v[2]:k2=='boot'?2.1:k2=='wheel'||k2=='light'?2.6:5.2,zz=z0*Math.pow(z/z0,e),w=1-(1-e)*z0/zz;A.v=[lerp(A.v[0],aim[0],w),lerp(A.v[1],aim[1],w),zz,(x?.05:.4)*bell];A.p=A.p.map(q=>q*(1-e));
    if(x){m=cl((zz/CROP-1)/(B.v[2]-1));if(m>0)near({v:fit(A.v)},B,aim)}else{m=ease(cl((t-.5)/.32));B.v[2]*=lerp(k2=='boot'?1:.97,1,e);B.v[3]=.25*(1-e)}}
  else if(back){const x=exact(k2,k),z1=B.v[2],z=x?CROP*A.v[2]:k=='boot'?2.1:4.6,q=1-e,zz=z1*Math.pow(z/z1,q),w=1-(1-q)*z1/zz,az=A.v[2];B.v=[lerp(B.v[0],back[0],w),lerp(B.v[1],back[1],w),zz,(x?.05:.36)*bell];B.p=B.p.map(p=>p*e);
    if(x){m=1-cl((zz/CROP-1)/(az-1));if(m<1)near({v:fit(B.v)},A,back)}else{A.v[2]=lerp(az,1,e);A.v[3]=.22*e;m=ease(cl((t-.18)/.32))}}
  else{A.v[2]=lerp(A.v[2],1.24,e);B.v[2]=lerp(1.24,B.v[2],e);A.v[0]+=.1*e;B.v[0]-=.1*(1-e);A.p[2]=.11*bell;B.p[2]=.11*bell;m=ease(cl((t-.3)/.4))}
  return[A,B,m]}
// Ein eigenes Foto auf das Bildformat zuschneiden
async function ownPhoto(id,k,file){const u=URL.createObjectURL(file),i=await Cam.img(u),W=1500,H=823,c=document.createElement('canvas'),z=Math.max(W/i.naturalWidth,H/i.naturalHeight);c.width=W;c.height=H;c.getContext('2d').drawImage(i,(W-i.naturalWidth*z)/2,(H-i.naturalHeight*z)/2,i.naturalWidth*z,i.naturalHeight*z);URL.revokeObjectURL(u);(OWN[id]??={})[k]=c.toDataURL('image/jpeg',.86)}
