/* VÉRACOUR 3D garment viewer — procedural cloth panels, real-time fabric response and 360° orbit. */
import * as THREE from './vendor/three.module.js';
import { PRINT_PNG } from './print-data.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { makeHQTee } from './tee-model-hq.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pointInPoly=(x,y,poly)=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))inside=!inside;}return inside;};
function makePanel(poly,material,kind,front=true){
 const nx=74,ny=88,verts=[],uvs=[],indices=[],grid=[];
 for(let j=0;j<=ny;j++){const row=[];const y=1.65-j/ny*3.3;for(let i=0;i<=nx;i++){const x=-1.35+i/nx*2.7;const id=verts.length/3;row.push(id);const fullness=Math.max(0,1-Math.pow(x/1.35,2));const drape=0.19*fullness + 0.025*Math.cos(y*2.1)*fullness;verts.push(x,y,(front?1:-1)*(0.075+drape));uvs.push(i/nx,1-j/ny);}grid.push(row);}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=-1.35+(i+.5)/nx*2.7,y=1.65-(j+.5)/ny*3.3;const neckCut=kind!=='pants'&&((x*x/.032)+(Math.pow(y-1.28,2)/.022)<1);if(!pointInPoly(x,y,poly)||neckCut)continue;const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];if(front)indices.push(a,d,b,b,d,c);else indices.push(a,b,d,b,c,d);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
 const m=material.clone();m.side=THREE.DoubleSide;return new THREE.Mesh(g,m);
}
function fabricTexture(tone,kind){
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');
 const base=tone==='white'?'#f7f7f5':'#171717';x.fillStyle=base;x.fillRect(0,0,512,512);
 for(let i=0;i<11000;i++){const a=Math.random()*.08;x.fillStyle=`rgba(${tone==='white'?'30,28,24':'255,255,255'},${a})`;x.fillRect(Math.random()*512,Math.random()*512,1,1);}
 x.strokeStyle=tone==='white'?'rgba(50,45,40,.07)':'rgba(255,255,255,.05)';x.lineWidth=1;
 for(let i=0;i<512;i+=5){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(512,i);x.stroke();}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;return tex;
}
function naturalSelectionPrint(){
 const tex=new THREE.TextureLoader().load(PRINT_PNG);
 tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;return tex;
}
function makeGarment(kind,tone){
 const color=tone==='white'?'#f8f8f6':'#202020';const tex=fabricTexture(tone,kind);
 const mat=new THREE.MeshPhysicalMaterial({color,map:tex,roughness:.94,metalness:0,clearcoat:.035,clearcoatRoughness:.9});
 const shirt=[[-.48,1.45],[-.83,1.23],[-1.25,.78],[-.98,.35],[-.78,.55],[-.72,-1.48],[.72,-1.48],[.78,.55],[.98,.35],[1.25,.78],[.83,1.23],[.48,1.45],[.22,1.25],[-.22,1.25]];
 const polo=[[-.48,1.45],[-.83,1.23],[-1.25,.78],[-.98,.35],[-.78,.55],[-.72,-1.48],[.72,-1.48],[.78,.55],[.98,.35],[1.25,.78],[.83,1.23],[.48,1.45],[.22,1.25],[.10,.93],[-.10,.93],[-.22,1.25]];
 const pants=[[-.62,1.55],[.62,1.55],[.56,.1],[.49,-1.58],[.06,-1.58],[0,-.15],[-.06,-1.58],[-.49,-1.58],[-.56,.1]];
 const poly=kind==='pants'?pants:kind==='polo'?polo:shirt;
 const group=new THREE.Group();group.add(makePanel(poly,mat,kind,true));group.add(makePanel(poly,mat,kind,false));
 if(kind==='tee'&&tone==='white'){
  const printMat=new THREE.MeshBasicMaterial({map:naturalSelectionPrint(),transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const printGeo=new THREE.PlaneGeometry(1.45,1.36,28,20);const pos=printGeo.attributes.position;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,.035*(1-Math.pow(x/.76,2))+.008*Math.cos(y*4));}printGeo.computeVertexNormals();
  const print=new THREE.Mesh(printGeo,printMat);print.position.set(0,.22,.285);group.add(print);
 }
 // Raised seam lines create tactile tailoring detail and catch the studio rim light.
 const seamMat=new THREE.MeshStandardMaterial({color:tone==='white'?'#d5d4d0':'#4a4a4a',roughness:1});
 const seam=(pts)=>{const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],.075)));group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,40,.006,5,false),seamMat));};
 if(kind==='pants'){seam([[-.55,1.45],[-.5,.5],[-.47,-.4],[-.49,-1.5]]);seam([[.55,1.45],[.5,.5],[.47,-.4],[.49,-1.5]]);seam([[-.6,1.48],[0,1.42],[.6,1.48]]);}
 else {seam([[-.48,1.43],[-.3,1.18],[0,1.08],[.3,1.18],[.48,1.43]]);seam([[-.72,.5],[-.68,-.4],[-.7,-1.43]]);seam([[.72,.5],[.68,-.4],[.7,-1.43]]);if(kind==='polo'){seam([[-.12,1.35],[-.1,1.0],[0,.88],[.1,1.0],[.12,1.35]]);}}
 group.userData.fabricMeshes=group.children.filter(o=>o.isMesh&&o.geometry.attributes.position);return group;
}
function startViewer(root){
 const kind=root.dataset.kind||'tee',tone=root.dataset.tone||'black';
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(root.clientWidth,root.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;root.appendChild(renderer.domElement);
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(34,root.clientWidth/root.clientHeight,.1,100);camera.position.set(0,0,8.4);
 scene.add(new THREE.HemisphereLight(0xe9e6df,0x171513,1.25));
 const softbox=new THREE.DirectionalLight(0xfff3df,2.15);softbox.position.set(-3.8,4.5,5.5);scene.add(softbox);
 const fill=new THREE.DirectionalLight(0xe4e8f0,0.72);fill.position.set(4,-1,4);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xffffff,2.35);rim.position.set(2.8,2.2,-4.5);scene.add(rim);
 const top=new THREE.SpotLight(0xf4ead8,34,16,Math.PI/5,.55,1.5);top.position.set(-1,5,3);scene.add(top);top.target.position.set(0,0,0);scene.add(top.target);
 let garment;if(kind==='tee'&&tone==='white'){garment=makeHQTee();garment.userData.fabricMeshes=[];garment.scale.setScalar(1.12);garment.position.y=.02;}else{garment=makeGarment(kind,tone);garment.scale.setScalar(kind==='pants'?.92:1.04);}scene.add(garment);
 // V34 — premium black stage: one white spotlight from above, floor pool, faint beam, contact shadow.
 if(kind==='tee'&&tone==='white'){
  scene.traverse(o=>{if(o.isHemisphereLight){o.intensity=.38;o.color.set(0xffffff);o.groundColor.set(0x050505)}});
  softbox.color.set(0xffffff);softbox.intensity=.55;fill.intensity=.18;rim.intensity=3.1;rim.color.set(0xffffff);
  top.visible=false;
  const spot=new THREE.SpotLight(0xffffff,95,14,.36,.55,1.2);spot.position.set(0,5.6,1.4);spot.target.position.set(0,-.2,0);scene.add(spot,spot.target);
  const glowTex=(inner,outer)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,inner);g.addColorStop(.55,'rgba(255,255,255,.10)');g.addColorStop(1,outer);x.fillStyle=g;x.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
  const pool=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshBasicMaterial({map:glowTex('rgba(255,255,255,.55)','rgba(255,255,255,0)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  pool.rotation.x=-Math.PI/2;pool.scale.set(2.3,1.5,1);pool.position.set(0,-1.62,0);scene.add(pool);
  const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  const contact=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
  contact.rotation.x=-Math.PI/2;contact.scale.set(1.15,.32,1);contact.position.set(0,-1.61,0);scene.add(contact);
  const beamTex=(()=>{const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.0)');g.addColorStop(.25,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,.02)');x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);return t})();
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,2.1,7.2,48,1,true),new THREE.MeshBasicMaterial({map:beamTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,opacity:.55}));
  beam.position.set(0,2.0,-.6);scene.add(beam);
  renderer.toneMappingExposure=1.08;
 }

 // Load the approved generated GLB when available; keep the local procedural model as a resilient fallback.
 if(root.dataset.model){
  const loader=new GLTFLoader();
  loader.load(root.dataset.model,(gltf)=>{
   const model=gltf.scene;
   const box=new THREE.Box3().setFromObject(model);
   const size=box.getSize(new THREE.Vector3());
   const center=box.getCenter(new THREE.Vector3());
   model.position.sub(center);
   const targetHeight=3.45;
   model.scale.setScalar(targetHeight/Math.max(size.y,0.001));
   model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.side=THREE.DoubleSide;if('roughness' in o.material)o.material.roughness=Math.max(.72,o.material.roughness||.8);}}});
   scene.remove(garment);garment=model;scene.add(garment);
   garment.userData.fabricMeshes=[];
  },undefined,(err)=>console.warn('VÉRACOUR GLB unavailable; using procedural fallback.',err));
 }
 const floor=new THREE.Mesh(new THREE.CircleGeometry(1.5,64),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.18}));floor.scale.set(1.8,.23,1);floor.position.set(0,-1.7,-.3);scene.add(floor);
 if(kind==='tee'&&tone==='white')floor.visible=false;
 let down=false,lastX=0,lastY=0,targetY=0,targetX=0,velocity=0,lastT=performance.now();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.addEventListener('garment-view',e=>{targetY=e.detail.view==='angle'?Math.PI*.22:e.detail.view==='back'?Math.PI:0;targetX=0;velocity=0;});
 root.addEventListener('pointerdown',e=>{down=true;lastX=e.clientX;lastY=e.clientY;root.setPointerCapture(e.pointerId);root.classList.add('is-dragging')});
 root.addEventListener('pointermove',e=>{if(!down||(typeof touches!=='undefined'&&touches.size>1))return;const dx=e.clientX-lastX,dy=e.clientY-lastY;targetY+=dx*.012;targetX=clamp(targetX+dy*.007,-.42,.42);velocity=dx*.001;lastX=e.clientX;lastY=e.clientY;});
 const stop=()=>{down=false;root.classList.remove('is-dragging')};root.addEventListener('pointerup',stop);root.addEventListener('pointercancel',stop);
 const ZOOM_FAR=8.4,ZOOM_NEAR=4.3;let zoom=ZOOM_FAR,zoomTarget=ZOOM_FAR;
 const setZoom=z=>{zoomTarget=clamp(z,ZOOM_NEAR,ZOOM_FAR);document.querySelectorAll('[data-zoom]').forEach(b=>{b.classList.toggle('active',zoomTarget<ZOOM_FAR-.3);b.setAttribute('aria-pressed',zoomTarget<ZOOM_FAR-.3)})};
 root.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();setZoom(zoomTarget+e.deltaY*.02)},{passive:false});
 document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{setZoom(zoomTarget<ZOOM_FAR-.3?ZOOM_FAR:ZOOM_NEAR);if(zoomTarget<ZOOM_FAR){targetY=0;targetX=0;velocity=0}}));
 const touches=new Map();let pinch0=0,zoom0=ZOOM_FAR;
 root.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const [a,b]=[...touches.values()];pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom0=zoomTarget;}});
 root.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2&&pinch0){const [a,b]=[...touches.values()];setZoom(zoom0*pinch0/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])));}});
 const endTouch=e=>{touches.delete(e.pointerId);if(touches.size<2)pinch0=0};root.addEventListener('pointerup',endTouch);root.addEventListener('pointercancel',endTouch);
 let raf=0,onScreen=true;const tick=now=>{if(!onScreen){raf=0;return;}const dt=Math.min(.04,(now-lastT)/1000);lastT=now;if(!down){targetY+=velocity;velocity*=.94;if(Math.abs(velocity)<.00002)velocity=0;if(!reduced)targetY+=dt*.055;}garment.rotation.y+=(targetY-garment.rotation.y)*.075;garment.rotation.x+=(targetX-garment.rotation.x)*.08;
  const t=now*.001;for(const mesh of garment.userData.fabricMeshes){const p=mesh.geometry.attributes.position;const original=mesh.geometry.userData.base||(mesh.geometry.userData.base=p.array.slice());for(let i=0;i<p.count;i++){const x=original[i*3],y=original[i*3+1],z=original[i*3+2];const edge=Math.pow(Math.abs(x)/1.25,2);const wave=Math.sin(y*5.2+t*1.5+x*2.4)*.018+Math.sin(y*11-t*1.1+x*5)*.006;const drape=(Math.sin(t*1.1+x*2.8)*.014+wave)*(0.3+edge*.7);p.setZ(i,z+(down?drape*.5:drape));p.setX(i,x+Math.sin(y*3+t+x*2)*.006*edge);}p.needsUpdate=true;mesh.geometry.computeVertexNormals();}
  zoom+=(zoomTarget-zoom)*(reduced?1:.1);const zk=(ZOOM_FAR-zoom)/(ZOOM_FAR-ZOOM_NEAR);camera.position.z=zoom;camera.position.y=.42*zk;camera.lookAt(0,.42*zk,0);renderer.render(scene,camera);raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);
 // V34 — pause rendering while the viewer is scrolled off screen (battery + smoother scrolling on phones)
 if('IntersectionObserver' in window){new IntersectionObserver(es=>{onScreen=es[0].isIntersecting;if(onScreen&&!raf){lastT=performance.now();raf=requestAnimationFrame(tick)}},{rootMargin:'80px'}).observe(root)}
 const resize=new ResizeObserver(()=>{const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)});resize.observe(root);
 root.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf)});
 root._dispose=()=>{cancelAnimationFrame(raf);resize.disconnect();renderer.dispose()};
}
document.querySelectorAll('[data-garment-3d]').forEach(root=>{try{startViewer(root)}catch(e){root.innerHTML=`<img class="garment-fallback-image" src="${root.dataset.fallback||'assets/private-capital-tee.webp'}" alt="Garment product view">`}});
