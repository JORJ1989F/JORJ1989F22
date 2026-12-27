/* Stuffing: every toy is as wide as it looks. Bodies meet at their real surface, dent where they press together, bounce apart
   when they collide, and wobble afterwards. Works from the solid shapes each toy carries (see contact.js and plush.js).
   Produced by Jack Orville Rose Jr */
'use strict';
const STUFF=(()=>{
const A=new V3(),B=new V3(),C=new V3(),D=new V3(),N=new V3(),P=new V3(),R=new V3(),T=new V3(),QV=new Q4(),BODY=['hips','spine','chest','head','thighL','thighR'],LIMB=['uarmL','uarmR','farmL','farmR','shinL','shinR','footL','footR'],ALL=[...BODY,...LIMB];
/* one solid shape as a line with a thickness. o is moved by off */
const FT={};for(const n of['footL','footR'])FT[n]={b:BI[n],e:new V3(0,-.03,.15),r:.078,k:1};
function seg(rig,name,a,b,off){const c=rig.cap[name]||FT[name],p=rig.pos[c.b],q=rig.rot[c.b];b.copy(c.e).multiplyScalar(rig.s).applyQuaternion(q).add(p);if(name==='head')a.copy(b);else a.copy(p);if(off){a.sub(off);b.sub(off)}return c}
/* trunks are wider than they are deep */
function thick(rig,c,n){if(!(c.k>1.02||c.k<.98))return c.r*rig.s;T.copy(n).applyQuaternion(QV.copy(rig.rot[c.b]).invert());return c.r*rig.s*Math.hypot(T.x*c.k,T.y,T.z)}
/* nearest points of two lines: returns the distance, n points from the second to the first */
function near(p1,q1,p2,q2,n){A.copy(q1).sub(p1);B.copy(q2).sub(p2);C.copy(p1).sub(p2);const a=A.lengthSq(),e=B.lengthSq(),f=B.dot(C);let s,t;if(a<1e-8&&e<1e-8){s=t=0}else if(a<1e-8){s=0;t=clamp(f/e)}else{const c=A.dot(C);if(e<1e-8){t=0;s=clamp(-c/a)}else{const b=A.dot(B),d=a*e-b*b;s=d>1e-9?clamp((b*f-c*e)/d):.5;t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c/a)}else if(t>1){t=1;s=clamp((b-c)/a)}}}
 n.copy(p1).addScaledVector(A,s).sub(P.copy(p2).addScaledVector(B,t));return n.length()}
const s1=BODY.map(()=>[new V3(),new V3(),null]),s2=BODY.map(()=>[new V3(),new V3(),null]),a1=new V3(),b1=new V3();
/* the deepest place two bodies share, after moving the first by m. give is how much of their thickness may squash */
function deepest(v,a,m,give,out){let best=0;for(let i=0;i<BODY.length;i++){const p=s1[i];a1.copy(p[0]).add(m);b1.copy(p[1]).add(m);for(let j=0;j<BODY.length;j++){const q=s2[j];const d=near(a1,b1,q[0],q[1],N);if(d>.9)continue;if(d<1e-4)N.set(0,1,0);else N.divideScalar(d);const r=(thick(v,p[2],N)+thick(a,q[2],N))*(1-give);const k=r-d;if(k>best){best=k;out.copy(N)}}}return best}
function load(v,a,off){for(let i=0;i<BODY.length;i++){s1[i][2]=seg(v,BODY[i],s1[i][0],s1[i][1],off);s2[i][2]=seg(a,BODY[i],s2[i][0],s2[i][1],null)}}
/* how far the first body has to go to be out of the second, starting from start. Works from the pose alone, so it cannot jitter */
function apart(v,a,off,out,start,give=.15){if(start)out.copy(start);else out.set(0,0,0);if(!v.cap||!a.cap||!v.ok||!a.ok)return out;load(v,a,off);for(let i=0;i<14;i++){const k=deepest(v,a,out,give,R);if(k<.003)break;out.addScaledVector(R,k*(i<4?.75:.55))}return out.clampLength(0,.80*v.s)}
/* the older code asked for this while it was posing. Now it is all done in one place, further down */
CT.apart=(v,a,off,out,start)=>start?out.copy(start):out.set(0,0,0);
/* ---------- dents: the skin of each toy knows where the others are and gives way to them ---------- */
const NQ=12,HEAD=`
uniform vec4 uSqA[${NQ}];uniform vec4 uSqB[${NQ}];uniform vec3 uCore,uCor2;uniform float uSqN;varying float vSq;`,
 BODYG=(arm)=>`
 vSq=0.;if(uSqN>.5){vec3 ax=uCor2-uCore;vec3 co=uCore+ax*clamp(dot(transformed-uCore,ax)/max(dot(ax,ax),1e-5),0.,1.);vec3 p0=transformed;
 for(int i=0;i<${NQ};i++){if(float(i)>=uSqN)break;vec3 a=uSqA[i].xyz,b=uSqB[i].xyz-a;float R=uSqA[i].w;vec3 c=a+b*clamp(dot(p0-a,b)/max(dot(b,b),1e-6),0.,1.);vec3 d=p0-c;float l=length(d),k=R-l;
  float h=abs(uSqB[i].w);if(k>-.09){vec3 e=co-c;float el=length(e);vec3 n=normalize(d/max(l,1e-3)*clamp(l/R,0.,1.)+e/max(el,1e-3)*(1.15-clamp(l/R,0.,1.)*.75));${arm?'h*=uSqB[i].w>0.?1.-zn.y*.75:1.;':''}
   float m=max(k,0.);m=m/(1.+m*1.6);transformed+=n*m*h;vSq=max(vSq,smoothstep(-.09,.03,k)*min(1.,h*1.6));}}}`;
const patch=(mat,arm)=>{const f=mat.onBeforeCompile,key=mat.customProgramCacheKey();mat.onBeforeCompile=function(s,r){f.call(this,s,r);const u=mat.userData.sq;if(u)Object.assign(s.uniforms,u);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+HEAD).replace('#include <skinning_vertex>','#include <skinning_vertex>'+BODYG(arm));
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSq;').replace('#include <opaque_fragment>','outgoingLight*=1.-vSq*.42;\n#include <opaque_fragment>')};mat.customProgramCacheKey=()=>key+'sq2';mat.needsUpdate=true};
const uniforms=()=>({uSqA:{value:Array.from({length:NQ},()=>new THREE.Vector4())},uSqB:{value:Array.from({length:NQ},()=>new THREE.Vector4())},uCore:{value:new V3()},uCor2:{value:new V3()},uSqN:{value:0}});
/* a body gets its dents the first time it is put into a match */
function fit(w){const b=w.b;if(b.sq)return b.sq;const u=b.sq=uniforms();for(const[m,arm]of[[b.mat,1],[b.bm,0]])if(m){m.userData.sq=u;patch(m,arm)}return u}
const L=Array.from({length:40},()=>({a:new V3(),b:new V3(),r:0,h:0,k:0})),X0=new V3(),X1=new V3();
/* gather what each toy is being pressed by, nearest first */
function press(ws){const W=ws.filter(w=>w.rig&&w.rig.ok&&w.rig.cap&&w.b.mat&&w.b.group.visible!==false);for(const w of W){const u=fit(w),g=w.rig;let n=0;for(const o of W){if(o===w)continue;const h=o.rig;if(g.pos[0].distanceToSquared(h.pos[0])>5.3)continue;
   for(const k of ALL){if(n>=L.length)break;const e=L[n],c=seg(h,k,e.a,e.b,null),limb=LIMB.includes(k);let m=-9;for(const j of ALL){const q=seg(g,j,X0,X1,null),d=near(e.a,e.b,X0,X1,N);if(d>1e-4)N.divideScalar(d);m=Math.max(m,thick(h,c,N)+thick(g,q,N)-d)}if(m<-.02)continue;e.r=c.r*h.s*(c.k>1?1+(c.k-1)*.45:1)+(limb?.004:.010)*h.s;/* a limb sinks into a belly. two bellies share it */e.h=limb?.85:.56;e.t=limb;e.k=m;n++}}
  const S=L.slice(0,n).sort((a,b)=>b.k-a.k).slice(0,NQ);S.forEach((e,i)=>{u.uSqA.value[i].set(e.a.x,e.a.y,e.a.z,e.r);u.uSqB.value[i].set(e.b.x,e.b.y,e.b.z,e.t?-e.h:e.h)});u.uSqN.value=S.length;w.pressed=S.length?S[0].k:0;const p=g.pos;u.uCore.value.copy(p[BI.hips]);u.uCor2.value.copy(p[BI.head]).addScaledVector(X0.copy(g.cap.head.e).multiplyScalar(g.s).applyQuaternion(g.rot[BI.head]),.8)}}
/* the last word on a pose: whatever the moves asked for, two bodies are never drawn inside each other. Moves the whole figure,
   bones included, before the other one's hands are placed on it */
const O0=new V3(),MV0=new V3(),D0=new V3(),GV=.09;
function shift(rig,m){for(const q of rig.pos)q.add(m);for(const q of rig.wr)q.add(m);for(const q of rig.an)q.add(m);if(rig.hp)rig.hp.add(m);if(rig.flp)for(const f of rig.flp)f.p.add(m);for(const b of rig.bones){const e=b.matrixWorld.elements;e[12]+=m.x;e[13]+=m.y;e[14]+=m.z}}
/* ho is how far this toy is being held off the other. It is remembered from frame to frame, so it stays on the side it is on,
   grows no faster than a body moves and lets go gently */
const solve0=Rig.prototype.solve;Rig.prototype.solve=function(o,rp,ry,dt,opp,fl){const r=solve0.call(this,o,rp,ry,dt,opp,fl);let H=this.ho;const h=this.hard,on=h&&h.ok&&h.cap&&this.cap;if(!on&&!H)return r;if(!H)H=this.ho=new V3();const d=Math.max(dt||0,0);
 if(on){D0.copy(H).multiplyScalar(Math.exp(-5*d));apart(this,h,O0,MV0,D0,GV);if(this.hardUp&&MV0.y<0)MV0.y=0;const fy=rp.y;let lo=1e9;for(const n of BODY){const c=this.cap[n],p=this.pos[c.b];lo=Math.min(lo,p.y-c.r*this.s*(n==='head'?.6:.9))}/* nobody is pushed into the mat to make room */if(MV0.y<0&&lo+MV0.y<fy)MV0.y=Math.min(0,Math.max(MV0.y,fy-lo));
  D0.copy(MV0).sub(H);const m=(this.hq?14:7.5)*d,l=D0.length();if(l>m&&d>0)D0.multiplyScalar(m/l);H.add(D0)}
 else H.multiplyScalar(Math.exp(-7*d));
 if(H.lengthSq()<1e-7){this.ho=null;return r}shift(this,H);return r};
return{apart,seg,near,thick,press,fit,deepest,load,shift,BODY,ALL}})();
{const PS=Game.pairStep,UP=Game.unpair,PO=Game.pose;Game.pairStep=function(p,dt){const v=p.v.rig,a=p.a.rig,lift=v.ok?v.pos[0].y-p.O.y:9;p.low=v.ok&&a.ok&&(p.low?lift<.52*v.s:lift<.38*v.s)&&a.pos[0].y>v.pos[0].y-.05;const low=p.low,over=p.m.over||p.prop&&p.t>p.it-.2&&p.t<p.it+.2;v.hard=over||low?null:a;v.hardUp=0;v.hq=a.hq=p.t<.3?0:1;a.hard=over||!low?null:v;a.hardUp=1;if(p.b){p.b.rig.hard=v;p.b.rig.hardUp=0}PS.call(this,p,dt)};
 /* when a move ends, where a toy was held becomes where it is */
 Game.unpair=function(p){for(const w of[p.a,p.v,p.b])if(w){const g=w.rig,H=g.ho;g.hard=null;if(H&&g.st){g.st.P.x+=H.x;g.st.P.z+=H.z;H.x=H.z=0}}return UP.call(this,p)};
 /* on top of somebody who is down, for a pin or a drop: on them, not in them */
 Game.pose=function(w,dt){if(!w.pair){const g=w.rig,P=this.pin,o=P&&w===P.a?P.v:w.state==='atk'&&w.gt&&w.gt.state==='down'&&w.move&&w.move.kind==='ground'?w.gt:null;g.hard=o&&o.rig.ok?o.rig:null;g.hardUp=1;g.hq=0}return PO.call(this,w,dt)}}
/* ---------- standing toys take up room, and bounce ---------- */
{const NO=new Set(['out','gone','apron','ladder','cage','perch','climb','cross','walk','throwB','leave','dive']),o=new V3(),z=new V3(),n=new V3(),C0=Game.collide,S0=Game.sim;
 const loose=w=>!w.pair&&!w.show&&w.rig.ok&&!NO.has(w.state)&&!w.over&&!w.jack&&w.air==null&&!(Game.pin&&(w===Game.pin.a||w===Game.pin.v));
 const mv=(w,x,Z)=>{if(!x&&!Z)return;Game._shift(w.rig,x,Z);w.pos.x+=x;w.pos.z+=Z;if(w.x0!=null)w.x0+=x;if(w.z0!=null)w.z0+=Z};
 const jolt=(w,dx,dz,k)=>{const g=w.rig;g.kick('body',dx,dz,w.yaw,k);const S=g.sp.v;S[8]-=1.1*k;S[3]+=(Math.random()-.5)*160*k};
 Game.jolt=jolt;
 Game.collide=function(dt){C0.call(this,dt);if(!dt||this.ws.some(w=>w.show))return;const L=this.ws.filter(loose);
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.abs((a.gy||0)-(b.gy||0))>.6||a.rig.pos[0].distanceToSquared(b.rig.pos[0])>4)continue;const da=a.lying||a.state==='down',db=b.lying||b.state==='down';if(da||db)continue;
   const hitting=a.state==='atk'||b.state==='atk';STUFF.load(a.rig,b.rig,z.set(0,0,0));const k=STUFF.deepest(a.rig,b.rig,z,hitting?.26:.12,n);if(k<.004)continue;let x=n.x,Z=n.z,l=Math.hypot(x,Z);if(l<.2){x=a.pos.x-b.pos.x;Z=a.pos.z-b.pos.z;l=Math.hypot(x,Z)||1}x/=l;Z/=l;
   const m=Math.min(k/Math.max(l,.45),9*dt),ra=a.state==='corner'?0:b.state==='corner'?1:clamp(b.wt/(a.wt+b.wt),.2,.8);mv(a,x*m*ra,Z*m*ra);mv(b,-x*m*(1-ra),-Z*m*(1-ra));
   /* running into somebody is a bounce, not a stop */
   const vr=(b.vx-a.vx)*x+(b.vz-a.vz)*Z;if(vr>1.5&&!(this.time<(a.bnT||0)&&this.time<(b.bnT||0))&&this.fight&&!hitting){a.bnT=b.bnT=this.time+.35;const e=vr*.75;for(const[w,s,r]of[[a,1,ra],[b,-1,1-ra]]){w.kx=(w.kx||0)+x*s*e*2*r;w.kz=(w.kz||0)+Z*s*e*2*r;w.vx*=.2;w.vz*=.2;if(w.state==='run'){w.state='free';w.whipped=false;w.reb=0}jolt(w,x*s,Z*s,clamp(e*.45,.3,1.5))}Snd.mat(.35);this.shake(.02)}
   else if(vr>.05){a.vx+=x*vr*ra;a.vz+=Z*vr*ra;b.vx-=x*vr*(1-ra);b.vz-=Z*vr*(1-ra)}}};
 const C1=Game.collide;Game.collide=function(dt){C1.call(this,dt);if(!dt||this.ws.some(w=>w.show))return;const free=this.ws.filter(w=>!w.pair&&w.rig.ok&&!NO.has(w.state)&&!w.over&&!w.jack&&w.air==null&&!(this.pin&&(w===this.pin.a||w===this.pin.v)));
  const part=(a,b,s,give)=>{if(Math.abs((a.gy||0)-(b.gy||0))>.7||a.rig.pos[0].distanceToSquared(b.rig.pos[0])>4)return;STUFF.load(a.rig,b.rig,z.set(0,0,0));const k=STUFF.deepest(a.rig,b.rig,z,give,n);if(k<.005)return;let x=n.x,Z=n.z,l=Math.hypot(x,Z);if(l<.25){x=a.rig.pos[0].x-b.rig.pos[0].x;Z=a.rig.pos[0].z-b.rig.pos[0].z;l=Math.hypot(x,Z)||1}const m=Math.min(k,s*dt)/l;return[x*m,Z*m]};
  /* anybody near a grapple is shouldered out of the way of it */
  for(const p of this.pairs)for(const u of[p.a,p.v])if(u.rig.ok)for(const w of free){const e=part(w,u,w.lying||w.state==='down'?3.5:7,.12);if(e)mv(w,e[0],e[1])}
  /* nobody lies inside anybody else */
  for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){const a=free[i],b=free[j],da=a.lying||a.state==='down',db=b.lying||b.state==='down';if(!da&&!db)continue;if(a.state==='atk'&&a.gt===b||b.state==='atk'&&b.gt===a)continue;const e=part(a,b,da&&db?2.2:4,.14);if(!e)continue;const ra=da&&!db?.25:db&&!da?.75:.5;mv(a,e[0]*ra,e[1]*ra);mv(b,-e[0]*(1-ra),-e[1]*(1-ra))}};
 /* dents are worked out once everybody is where they will be drawn */
 const R0=View.render;View.render=function(dt){if(Game.live&&Game.ws.length&&!window.NOSQ)STUFF.press(Game.ref&&Game.ref.rig.cap?[...Game.ws,Game.ref]:Game.ws);return R0.call(this,dt)}}

/* ---------- stuffing moves: a knock sets it swinging, and it takes a moment to settle ---------- */
{const K=[150,150,150,140,140,140,80,80,190],C=[8,8,8,6.5,6.5,6.5,10,10,8];
 Rig.prototype.springs=function(dt){const S=this.sp;if(!S||!(dt>0))return S&&S.x;const n=Math.ceil(dt/.009),h=dt/n;for(let q=0;q<n;q++)for(let j=0;j<9;j++){S.v[j]+=(-K[j]*S.x[j]-C[j]*S.v[j])*h;S.x[j]+=S.v[j]*h}for(let j=0;j<6;j++)S.x[j]=clamp(S.x[j],-62,62);for(let j=6;j<8;j++)S.x[j]=clamp(S.x[j],-.24,.24);S.x[8]=clamp(S.x[8],-.26,.20);return S.x};
 /* loose limbs swing further and longer */
 Rig.prototype.hang=function(i,W,lm,dt){const H=this.hg||(this.hg=[0,1,2,3].map(()=>({q:new V3(),v:new V3(),ok:0}))),h=H[i];if(!h.ok||h.q.distanceToSquared(W)>.8||!(dt>0)){h.q.copy(W);h.v.set(0,0,0);h.ok=1;return}const n=Math.ceil(dt/.009),e=dt/n,u=Math.min(1,lm*1.5),k=lerp(900,62,u),c=lerp(34,4.2,u);for(let q=0;q<n;q++){h.v.x+=((W.x-h.q.x)*k-h.v.x*c)*e;h.v.y+=((W.y-h.q.y)*k-h.v.y*c-7.5*lm)*e;h.v.z+=((W.z-h.q.z)*k-h.v.z*c)*e;h.q.addScaledVector(h.v,e)}W.lerp(h.q,Math.min(1,.62+lm))};
 /* a body squashes towards the ground whichever way it is lying, not only when it is standing */
 const m=new THREE.Matrix4(),u=new V3(),qi=new Q4(),S=(b,d,k,p)=>{const j=k-p;m.set(p+j*d.x*d.x,j*d.x*d.y,j*d.x*d.z,0,j*d.y*d.x,p+j*d.y*d.y,j*d.y*d.z,0,j*d.z*d.x,j*d.z*d.y,p+j*d.z*d.z,0,0,0,0,1);b.matrixWorld.multiply(m)};
 Toy.stretch=function(r){for(let i=0;i<4;i++){const a=i<2?r.arm[i]:r.legs[i-2],k=a.k||1;if(k<1.004)continue;const p=1/Math.sqrt(k);S(r.bones[BI[(i<2?'uarm':'thigh')+a.c]],a.d0,k,p);S(r.bones[BI[(i<2?'farm':'shin')+a.c]],i<2?a.d0:a.d2,k,p)}
  const q=clamp(((r.sp&&r.sp.x[8])||0)*1.55+(r.squash||0),-.36,.24);if(Math.abs(q)<.004)return;const w=1/Math.sqrt(1+q);for(const n of['hips','spine','chest','head']){const i=BI[n];u.set(0,1,0).applyQuaternion(qi.copy(r.rot[i]).invert());S(r.bones[i],u,1+(n==='head'?q*.6:q),n==='head'?1/Math.sqrt(1+q*.6):w)}}}
