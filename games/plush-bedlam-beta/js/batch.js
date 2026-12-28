/* Potato only: far less for the graphics chip in a match, with the same things on screen.
   A venue is some four hundred separate pieces. Here the ones that stand still are sewn into a few big pieces and drawn at once.
   The originals stay where they are, unseen; the moment one moves, breaks, changes colour or is picked up it is drawn by itself
   again and unpicked from the big piece. And two lamps do the work of ten, because every lamp is worked out for every dot.
   Produced by Jack Orville Rose Jr */
'use strict';
const Batch={L:[],n:0,
 /* the lamp over the ring and the dark-match lamp stay. What the others gave goes into the soft light from above */
 lamps(){const S=[],keep=new Set([World.key,World.lamp0]);let hemi=null,sum=0;World.g.traverse(l=>{if(!l.isLight)return;if(l.isHemisphereLight){hemi=hemi||l;return}S.push(l)});if(!S.some(l=>keep.has(l)))keep.add(S.sort((a,b)=>b.intensity-a.intensity)[0]);
  for(const l of S)if(!keep.has(l)){l.layers.mask=0;sum+=Math.min(1,l.intensity/(l.isPointLight?12:60))}
  if(!hemi){hemi=new THREE.HemisphereLight('#e8e0d8','#3a3430',0);World.g.add(hemi)}hemi.intensity+=Math.min(1.1,sum*.42);World.pl=[]},
 key(o){const m=o.material;if(Array.isArray(m)||!m||m.transparent||m.alphaTest||m.opacity<1||!m.visible||m.wireframe||o.renderOrder||m.colorWrite===false)return'';const g=o.geometry,A=g.attributes;if(!A.position||!A.normal&&!m.isMeshBasicMaterial||g.morphAttributes.position||A.position.isInterleavedBufferAttribute)return'';
  const f=(o.castShadow?'c':'')+(o.receiveShadow?'r':'')+'|'+m.side,own=m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile,wear=!!m.userData.W,real=!!m.userData.real;if(own&&!wear&&!real)return'';
  if(!real&&!m.map&&!m.normalMap&&!m.emissiveMap&&!m.roughnessMap&&!m.flatShading){if(m.isMeshBasicMaterial&&!m.map)return'B'+(m.toneMapped?1:0)+(m.fog?1:0)+f;if(m.type==='MeshStandardMaterial'&&!(m.emissive.r+m.emissive.g+m.emissive.b))return'S'+(m.metalness>.45?1:0)+Math.round(m.roughness*3)+(wear?'w':'')+f}
  return m.uuid+f+Object.keys(A).sort().join()},
 build(){this.L=[];if(!View.potato||!World.g)return;const T=new Map();World.g.updateMatrixWorld(true);
  World.g.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.geometry.isInstancedBufferGeometry||o.layers.mask!==1||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender||o.userData.solo)return;const k=this.key(o);if(!k)return;(T.get(k)||T.set(k,[]).get(k)).push(o)});
  for(const[k,l]of T){if(l.length<3)continue;const plain=k[0]==='S'&&k.length<20||k[0]==='B'&&k.length<20,m0=l[0].material,names=plain?['position','normal','color']:Object.keys(l[0].geometry.attributes);let nv=0,ni=0;for(const o of l){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}if(nv>400000)continue;
   const D={};for(const n of names)D[n]=new Float32Array(nv*(n==='color'&&plain?3:l[0].geometry.attributes[n]?.itemSize||3));const I=new Uint32Array(ni);let v=0,i=0;const N=new THREE.Matrix3(),q=new THREE.Vector3();
   for(const o of l){const g=o.geometry,A=g.attributes,c=A.position.count,M=o.matrixWorld,flip=M.determinant()<0;N.getNormalMatrix(M);
    for(let a=0;a<c;a++){q.fromBufferAttribute(A.position,a).applyMatrix4(M).toArray(D.position,(v+a)*3);if(A.normal&&D.normal)q.fromBufferAttribute(A.normal,a).applyMatrix3(N).normalize().toArray(D.normal,(v+a)*3)}
    if(plain){const C=o.material.color,vc=o.material.vertexColors&&A.color;for(let a=0;a<c;a++){D.color[(v+a)*3]=C.r*(vc?vc.getX(a):1);D.color[(v+a)*3+1]=C.g*(vc?vc.getY(a):1);D.color[(v+a)*3+2]=C.b*(vc?vc.getZ(a):1)}}
    else for(const n of names){if(n==='position'||n==='normal')continue;const s=A[n],z=s.itemSize;for(let a=0;a<c;a++)for(let b=0;b<z;b++)D[n][(v+a)*z+b]=s.getComponent(a,b)}
    const i0=i,X=g.index,cn=X?X.count:c;for(let a=0;a<cn;a+=3){const x=X?X.getX(a):a,y=X?X.getX(a+1):a+1,w=X?X.getX(a+2):a+2;I[i++]=v+x;I[i++]=v+(flip?w:y);I[i++]=v+(flip?y:w)}
    this.L.push({o,m:o.material,c:o.material.color?.getHex(),e:M.elements.slice(),i0,i1:i,k:null});v+=c}
   const G=new THREE.BufferGeometry();for(const n of names)G.setAttribute(n,new THREE.BufferAttribute(D[n],plain?3:l[0].geometry.attributes[n].itemSize));G.setIndex(new THREE.BufferAttribute(I,1));
   let mat=m0;if(plain){if(k[0]==='B')mat=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,toneMapped:m0.toneMapped,fog:m0.fog,side:m0.side});else{let r=0;for(const o of l)r+=o.material.roughness/l.length;mat=(k.includes('w')?std:(c,r,m,o)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}))('#ffffff',r,m0.metalness>.45?.8:0,{vertexColors:true,side:m0.side,envMapIntensity:m0.envMapIntensity})}}
   const b=new THREE.Mesh(G,mat);b.castShadow=l[0].castShadow;b.receiveShadow=l[0].receiveShadow;b.frustumCulled=false;b.matrixAutoUpdate=false;b.name='batch';World.g.add(b);for(const o of l)o.layers.mask=0;for(const r of this.L)if(!r.k)r.k=b}
  this.g=World.g},
 /* once a frame: anything that is not where or what it was is let out */
 check(){if(!this.L.length)return;if(this.g!==World.g){this.L=[];return}View.S.updateMatrixWorld();let out=0;for(const r of this.L){const o=r.o;let ok=o.material===r.m&&(r.c===undefined||r.m.color.getHex()===r.c);if(ok){const e=o.matrixWorld.elements,f=r.e;for(let i=0;i<16;i++)if(Math.abs(e[i]-f[i])>1e-4){ok=false;break}}if(ok){let q=o;while(q&&q!==World.g){if(!q.visible)break;q=q.parent}ok=q===World.g}
   if(!ok){r.k.geometry.index.array.fill(0,r.i0,r.i1);r.k.geometry.index.needsUpdate=true;o.layers.mask=1;r.gone=1;out=1}}if(out)this.L=this.L.filter(r=>!r.gone)},
 /* every shader for the match is handed over together while the loading picture is up */
 async warm(){const R=View.R;R.setRenderTarget(View.rt);let p;/* the sewn-in originals need no shaders of their own */for(const r of this.L)r.o.visible=false;try{p=R.compileAsync(View.S,View.C)}catch(e){}for(const r of this.L)r.o.visible=true;R.setRenderTarget(null);if(p)await Promise.race([p.catch(()=>{}),new Promise(r=>setTimeout(r,3000))])}
};
