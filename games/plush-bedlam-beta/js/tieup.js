/* Tie-ups: a grapple is a hold first and a throw second. Press Grapple near somebody and you step in and lock up. Then you can
   walk them about, knee them, whip them, or pick the throw you want from the four shown on the screen. The one being held can
   fight out of it, and everything asked for is what happens. Produced by Jack Orville Rose Jr */
'use strict';
(()=>{
const{clip:mk,st,vs,END,FS}=MK,GV={G:['g',.14,0,.03]};
/* collar and elbow, seen from the one who asked for it */
const FA=(t,o={})=>st(t,{y:.88,p:14,b:16,z:.02,h:[-12,0,0],L:['o:neck',.06,.02,-.10],R:['o:uarmL',.02,-.06,.02],l:['r',.16,0,.20],q:['r',.17,0,-.26],c:.6,...o}),FV=(t,o={})=>vs(t,{z:.92,y:.88,p:14,b:16,h:[-12,0,0],L:['o:neck',.06,.02,-.10],R:['o:uarmL',.02,-.06,.02],...GV,c:.6,...o});
const RA_=(t,o={})=>st(t,{y:.84,p:10,b:12,z:.02,L:['o:spine',.10,.02,.22],R:['o:spine',-.10,-.02,.22],l:['r',.18,0,.14],q:['r',.18,0,-.24],c:.8,...o}),RV=(t,o={})=>vs(t,{w:0,z:.72,y:.90,p:6,b:14,h:[4,0,0],H:['c',.10,-.34,.24],...GV,...o});
const M=(id,A,V,ev=[])=>MV[id]={id,n:'Tie-up',kind:'tie',dmg:0,A:mk(A),V:mk(V),ev,len:99,ok:1};
M('tieup',[st(0),FA(.22),FA(.72,{x:.03,b:19,s:3}),FA(1.22)],[vs(0,{z:.92}),FV(.22),FV(.72,{b:13,s:3}),FV(1.22)]);
M('waist',[st(0),RA_(.22),RA_(.72,{b:15,x:-.03}),RA_(1.22)],[vs(0,{w:0,z:.72}),RV(.22),RV(.72,{b:18,s:-4}),RV(1.22)]);
M('tieknee',[FA(0),FA(.10,{y:.92,b:4,q:['r',.12,.10,-.30]}),{t:.20,y:.94,b:26,p:4,z:.10,q:['r',.05,.52,.40],f:[0,30],X:1},FA(.42)],[FV(0),FV(.12,{b:12}),FV(.22,{b:44,p:8,y:.84,z:.98,X:1}),FV(.42)],[[.19,'hit',1,'body']]);MV.tieknee.dmg=4;
CL.reach=mk([st(0),{t:.10,y:.88,p:18,b:14,H:['c',.10,.02,.46],c:0,h:[-14,0,0]},{t:.42,y:.88,p:20,b:12,H:['c',.06,.02,.50]},{t:.50,y:.90,p:10,b:14,H:['c',.10,-.10,.40]}]);
CL.breakoff=mk([st(0),{t:.10,y:.90,p:-6,b:-10,H:['c',.26,.06,.30],c:0,X:1},{t:.34,y:.92,p:-2,b:2},{t:.46,...END,...FS}]);
const on=()=>!(typeof Tape!=='undefined'&&Tape.on),human=w=>w.ctl==='p1'||w.ctl==='p2',O={grapple:Game.grapple,pair:Game.pairStep,solo:Game.solo,unpair:Game.unpair,think:Game.think},SKIP=/superplex|mudhole|monkeyflip/;
/* a press is remembered a little longer than it was, so one made during a move is not lost */
const hit0=Pad.prototype.hit;Pad.prototype.hit=function(b){hit0.call(this,b);if(this.n!==9)this.q[b]=.30};
const pushV=(w,x,z)=>{w.kx=x;w.kz=z};
const groggy=v=>v.state==='stun'||v.tG>Game.time;
Object.assign(Game,{
 grapple(w,foe,dir,run){
  const plain=!on()||!foe||w.weapon||!foe.up||foe.pair||foe.state==='corner'||foe.state==='run'||foe.state==='perch'||foe.gettingUp&&foe.state==='react'||Math.abs((w.gy||0)-(foe.gy||0))>.3||this.R.fists||w.jack||foe.jack||foe.jg||this.R.royal&&this.nearRope(foe,foe.state==='stun'?1.5:.95)||this.R.dumps;
  const d=foe?w.dist(foe):9;if(plain||this.helper(w,foe)&&(foe.state==='stun'||foe.dmg>45)&&d<1.7){/* close enough to throw as before, or not a standing rival at all */return O.grapple.call(this,w,foe,dir,run)}
  if(run&&d<1.7)return this.whip(w,foe);
  if(d>2.7){w.play(CL.reach,'react',.08);w.rc={foe,miss:1};return}
  if(d>1.22){w.play(CL.reach,'react',.07);w.yaw=w.facing(foe);w.rc={foe,dir};w.vx=w.vz=0;Snd.swish();return}
  this.tieUp(w,foe)},
 /* lock up. Somebody ready for it turns it round */
 tieUp(a,v){if(a.pair||v.pair)return;if(human(v)&&v.guard>0){v.guard=0;return this.reverse(v,a)}if(v.ctl==='cpu'&&!groggy(v)&&Math.random()<this.counterOdds(v,a,.05))return this.reverse(v,a);
  const rear=Math.cos(angd(v.yaw,v.facing(a)))<-.35,g=groggy(v),ry=a.facing(v),P=a.pos.clone();P.y=World.floorAt(P.x,P.z);const p=this.pair(a,v,rear?MV.waist:MV.tieup,P,ry,{sure:1});if(!p)return;Snd.slap(.6);this.stop=Math.max(this.stop,.02);
  Object.assign(p,{tie:1,rear,g,T:0,k:p.k,esc:0,kn:0,wait:a.ctl==='cpu'?.45+Math.random()*.7-this.diff*.12:0,lim:g?3.6:3.0,m0:0});for(const w of[a,v]){if(w.P)w.P.q={}}for(const w of[a,v])Game.jolt&&Game.jolt(w,w===a?-Math.sin(ry):Math.sin(ry),w===a?-Math.cos(ry):Math.cos(ry),.25);v.guard=0;TieUI.show(p)},
 /* what each direction would do right now */
 tieMoves(p){const w=p.a;return p.rear?{f:w.mv.rf,s:w.mv.rs,b:w.mv.slp||'sleeper',u:w.mv.rf}:p.g?{f:w.mv.wf,s:w.mv.ws,b:w.mv.wb,u:w.mv.wf}:{f:w.mv.f,s:w.mv.s,b:w.mv.b,u:w.mv.u}},
 tieDir(p,w,face){const m=Math.hypot(w.mx||0,w.mz||0);if(m<.3)return'u';const f=(Math.sin(face)*w.mx+Math.cos(face)*w.mz)/m;return f>.6?'f':f<-.6?'b':'s'},
 tieThrow(p,id){const{a,v}=p,m=MV[id];if(!m)return;this.unpair(p);a.state=v.state='free';if(p.g)v.state='stun',v.clip=CL.stun,v.stun=1;TieUI.hide();if(m.kind==='hold')return this.holdIt(a,v,id);this.throwIt(a,v,id,{sure:v.ctl==='cpu',rev:1});if(a.pair)UI.tag(a,m.n)},
 tieBreak(p,by){const{a,v}=p,o=by===a?v:a;const x=o.pos.x-by.pos.x,z=o.pos.z-by.pos.z,d=Math.hypot(x,z)||1;this.unpair(p);a.state=v.state='free';TieUI.hide();by.play(CL.breakoff,'react',.12);o.play(CL.gut&&!p.g?CL.breakoff:CL.stagger,'react',.10);pushV(o,x/d*3.4,z/d*3.4);pushV(by,-x/d*.8,-z/d*.8);this.jolt&&this.jolt(o,x/d,z/d,.6);by.tieT=o.tieT=this.time+.5;Snd.slap(.5);UI.tag(by,by===v?'Breaks free':'Shove')},
 pairStep(p,dt){if(!p.tie||p.m.kind!=='tie')return O.pair.call(this,p,dt);const{a,v}=p;p.T+=dt;
  if(p.m===MV.tieknee){if(p.t>=.42){p.m=MV.tieup;p.t=.22;p.e=0;a.rig.snap(.12);v.rig.snap(.12)}}else if(p.t>=1.22)p.t-=1.0;
  O.pair.call(this,p,dt);if(a.pair!==p||!dt)return;if(this.over||!this.fight){this.unpair(p);a.free();v.free();TieUI.hide();return}
  const A=a.P||{},V=v.P||{},take=(P,b)=>P.take&&P.take(b),ry=p.ry,fx=Math.sin(ry),fz=Math.cos(ry);
  /* the stick walks the pair about. Strength decides whose way it goes */
  let ax=a.mx||0,az=a.mz||0,vx=p.g?0:v.mx||0,vz=p.g?0:v.mz||0;if(a.ctl==='cpu'){ax=fx*.5;az=fz*.5}if(v.ctl==='cpu'){vx=-fx*.45;vz=-fz*.45}const wa=.7+a.l.pow*.07,wv=.7+v.l.pow*.07,k=1.25/(wa+wv)*2;const mx=(ax*wa*1.25+vx*wv)*k*.5,mz=(az*wa*1.25+vz*wv)*k*.5;p.O.x+=mx*dt;p.O.z+=mz*dt;const side=ax*fz-az*fx;p.ry+=side*1.7*dt;p.mv=Math.hypot(mx,mz);
  const rest=p.m===MV.tieknee&&p.t<.34;
  /* the one in the hold */
  if(human(v)){if(take(V,'counter')){if(p.T<.32||p.esc>.72){this.unpair(p);a.state=v.state='free';TieUI.hide();return this.reverse(v,a)}p.esc+=.16}for(const b of['strike','grapple','action'])if(take(V,b))p.esc+=.12;p.esc=Math.max(0,p.esc-dt*.10)}
  else p.esc+=dt*(p.g?.10:[.16,.27,.40][this.diff]*(.8+v.l.tec*.04)*(1-clamp(v.dmg/190))*(1+(v.beat||0)*.01));
  if(p.esc>=1){if(!human(v)&&Math.random()<.30+this.diff*.12&&!p.g){this.unpair(p);a.state=v.state='free';TieUI.hide();return this.reverse(v,a)}return this.tieBreak(p,v)}
  if(p.T>p.lim)return this.tieBreak(p,p.g?a:v);
  TieUI.step(p);if(rest)return;
  /* the one doing it */
  if(human(a)){if(p.T<.10)return;if(take(A,'fin')&&a.stock>0){const f=v;this.unpair(p);a.state='free';f.state='stun';f.clip=CL.stun;f.stun=1;TieUI.hide();return this.finisher(a,f)}
   if(take(A,'counter'))return this.tieBreak(p,a);
   if(A.run&&Math.hypot(a.mx,a.mz)>.4||take(A,'action')){const dir=Math.hypot(a.mx,a.mz)>.4?Math.atan2(a.mx,a.mz):ry;this.unpair(p);a.state=v.state='free';TieUI.hide();return this.whip2(a,v,dir)}
   if(take(A,'grapple'))return this.tieThrow(p,this.tieMoves(p)[this.tieDir(p,a,ry)]);
   if(take(A,'strike')&&!p.rear&&p.kn<4){p.kn++;p.m=MV.tieknee;p.t=0;p.e=0;p.lim+=.45;p.esc=Math.max(0,p.esc-.10);a.rig.snap(.06);v.rig.snap(.06)}}
  else if(p.T>p.wait){const r=Math.random();if(r<.22&&!p.rear&&p.kn<2){p.kn++;p.m=MV.tieknee;p.t=0;p.e=0;p.wait=p.T+.5}else if(r<.34)this.unpair(p),a.state=v.state='free',TieUI.hide(),this.whip2(a,v,ry);else this.tieThrow(p,this.tieMoves(p)['fbsu'[Math.random()*4|0]])}},
 unpair(p){if(p.tie)TieUI.hide();return O.unpair.call(this,p)},
 /* reaching for somebody: a short lunge that ends in a hold if they are still there */
 solo(w,dt){const r=w.rc;if(r&&w.clip===CL.reach){const f=r.foe,d=w.dist(f);w.yaw+=angd(w.yaw,w.facing(f))*Math.min(1,dt*16);const ok=f.up&&!f.pair&&Math.abs((f.gy||0)-(w.gy||0))<.4&&!(f.state==='corner');if(!r.miss&&ok&&d<1.20&&w.t>.05){w.rc=null;w.state='free';return this.tieUp(w,f)}if(w.t<.40&&d>1.0){const k=5.4*dt;w.pos.x+=Math.sin(w.yaw)*k;w.pos.z+=Math.cos(w.yaw)*k}}else if(r)w.rc=null;return O.solo.call(this,w,dt)}});
/* ---------- on the screen: the four throws, laid out the way the stick points ---------- */
const TieUI=window.TieUI={el:null,p:null,
 make(){const e=this.el=document.createElement('div');e.id='tie';e.innerHTML='<style>#tie{position:absolute;left:50%;bottom:clamp(74px,13vh,130px);transform:translateX(-50%);width:min(560px,92vw);height:176px;pointer-events:none;opacity:0;transition:opacity .12s;font:400 20px/1.1 Anton,Impact,sans-serif;color:var(--bone);text-shadow:0 2px 5px #000,0 0 10px #000}#tie.on{opacity:1}#tie b{position:absolute;font-weight:400;background:rgba(12,7,5,.80);padding:7px 14px;white-space:nowrap;transform:translate(-50%,-50%);transition:left .12s,top .12s,background .08s}#tie b.y{background:var(--red)}#tie b i{font-style:normal;color:var(--brass);margin-right:.4em}#tie .c{left:50%;top:50%}#tie u{position:absolute;left:0;right:0;bottom:-34px;text-align:center;text-decoration:none;font:700 17px/1.2 "Barlow Condensed","Arial Narrow",sans-serif}#tie s{position:absolute;left:25%;right:25%;top:-14px;height:9px;background:rgba(10,6,5,.8);text-decoration:none}#tie s::before{content:"";position:absolute;inset:0;transform-origin:left;transform:scaleX(var(--v,0));background:var(--red)}#tie.def b{display:none}#tie.def u{bottom:60px;font-size:26px}@media(max-height:480px){#tie{height:104px;bottom:34px;left:47%;font-size:15px;width:min(430px,48vw)}#tie b{padding:4px 9px}#tie u{font-size:14px;bottom:-24px}}@media(max-width:640px) and (orientation:portrait){#tie{height:140px;bottom:266px;top:auto;font-size:15px;width:94vw}#tie b{padding:4px 8px;max-width:31vw;box-sizing:border-box;white-space:normal;text-align:center}#tie u{font-size:14px;bottom:-26px}}</style><b class="d0"></b><b class="d1"></b><b class="d2"></b><b class="d3"></b><b class="c"></b><s></s><u></u>';$('#hud').append(e);this.b=[...e.querySelectorAll('b')];this.u=e.querySelector('u');this.s=e.querySelector('s')},
 show(p){if(!this.el)this.make();const me=human(p.a)?p.a:human(p.v)?p.v:null;this.p=me?p:null;this.el.classList.toggle('on',!!me);if(!me)return;const def=me===p.v;this.def=def;this.el.classList.toggle('def',def);const two=me.ctl==='p2',K=UI.touch?{k:'Grapple',j:'Strike',r:'Pin',l:'Counter',f:'Finish'}:Game.padOn?{k:'B',j:'X',r:'A',l:'Y',f:'L1'}:two?{k:'2',j:'1',r:'5',l:'3',f:'0'}:{k:'K',j:'J',r:'I',l:'L',f:'Space'};this.K=K;
  if(def){this.u.textContent=`Tap ${K.l} to fight out`;return}const M=Game.tieMoves(p);this.id=[M.f,M.b,M.s,M.s];const n=i=>(MV[i]||{}).n||'';this.txt=[n(M.f),n(M.b),n(M.s),n(M.s),n(M.u)];this.last='';this.u.innerHTML=`Stick picks, <b style="all:unset;color:var(--brass)">${K.k}</b> throws &nbsp; ${K.j} knee &nbsp; ${K.r} whip &nbsp; ${K.l} let go${me.stock>0?` &nbsp; ${K.f} finisher`:''}`},
 step(p){if(this.p!==p)return;this.s.style.setProperty('--v',clamp(p.esc).toFixed(2));if(this.def)return;const c=Game.cam.y,scr=y=>{const x=Math.sin(y),z=Math.cos(y);return[x*Math.cos(c)-z*Math.sin(c),x*Math.sin(c)+z*Math.cos(c)]},[X,Y]=scr(p.ry);/* nearest of the four ways the stick can point */const f=Math.abs(X)>Math.abs(Y)?(X>0?0:2):(Y>0?1:3),slot=[f,(f+2)%4,(f+1)%4,(f+3)%4],pos=[[83,50],[50,88],[17,50],[50,12]],ar=['▶','▼','◀','▲'],d=Game.tieDir(p,p.a,p.ry),mg=Math.hypot(p.a.P?.x||0,p.a.P?.y||0),sd=mg<.3?-1:Math.abs(p.a.P.x)>Math.abs(p.a.P.y)?(p.a.P.x>0?0:2):(p.a.P.y>0?1:3);
  for(let i=0;i<4;i++){const e=this.b[i],s=slot[i];e.style.left=pos[s][0]+'%';e.style.top=pos[s][1]+'%';const t=ar[s]+this.txt[i];if(e.t!==t){e.t=t;e.innerHTML=`<i>${ar[s]}</i>${esc(this.txt[i])}`}const hot=d!=='u'&&(d==='f'?i===0:d==='b'?i===1:i>1&&s===sd);e.classList.toggle('y',!!hot)}const e=this.b[4];if(e.t!==this.txt[4]){e.t=this.txt[4];e.textContent=this.txt[4]}e.classList.toggle('y',d==='u')},
 hide(){this.p=null;this.el&&this.el.classList.remove('on')}};
const end0=Game.end;Game.end=function(...a){TieUI.hide();return end0.apply(this,a)};
/* which controls to name on the screen */
const poll0=Pad.prototype.poll;Pad.prototype.poll=function(dt,two){poll0.call(this,dt,two);if(this.n===0&&this.pb.some(Boolean))Game.padOn=1};addEventListener('keydown',()=>{Game.padOn=0});
})();
