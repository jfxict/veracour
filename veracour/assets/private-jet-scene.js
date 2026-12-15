import * as THREE from './vendor/three.module.js';

function createJet(){
 const g=new THREE.Group();
 const white=new THREE.MeshPhysicalMaterial({color:0xf1f1ee,metalness:.28,roughness:.26,clearcoat:.9});
 const trim=new THREE.MeshStandardMaterial({color:0x9da2a4,metalness:.82,roughness:.24});
 const glass=new THREE.MeshPhysicalMaterial({color:0x101820,metalness:.55,roughness:.12,clearcoat:1});
 const dark=new THREE.MeshStandardMaterial({color:0x252a2d,metalness:.68,roughness:.3});
 // Smooth tapered fuselage along X; nose points right.
 const rings=[[-4.35,.06,.08],[-4.05,.2,.2],[-3.5,.34,.34],[-2.5,.46,.43],[0,.5,.46],[2.1,.44,.4],[3.1,.34,.31],[3.8,.2,.2],[4.0,.05,.06]];
 const v=[],ix=[],N=32;
 rings.forEach(([x,w,h],i)=>{for(let j=0;j<=N;j++){let a=j/N*Math.PI*2;v.push(x,Math.sin(a)*h,Math.cos(a)*w);if(i<rings.length-1&&j<N){let q=i*(N+1)+j,r=q+N+1;ix.push(q,r,q+1,q+1,r,r+1);}}});
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));fg.setIndex(ix);fg.computeVertexNormals();
 const fuselage=new THREE.Mesh(fg,white);fuselage.castShadow=true;g.add(fuselage);
 function wing(points,y,thick,mat){const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);points.slice(1).forEach(p=>shape.lineTo(p[0],p[1]));shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.055,bevelThickness:.045});const m=new THREE.Mesh(geo,mat);m.rotation.x=Math.PI/2;m.position.y=y;g.add(m);m.castShadow=true;return m;}
 // Swept low wings and tailplanes, shown in three-quarter view.
 wing([[1.3,-.3],[-1.3,-.3],[-1.6,-3.1],[-.6,-3.1]],-.12,.12,white);
 wing([[1.3,.3],[-1.3,.3],[-1.6,3.1],[-.6,3.1]],-.12,.12,white);
 wing([[-3.25,-.12],[-2.15,-.08],[-2.8,-1.45],[-3.55,-1.35]],.08,.09,white);
 wing([[-3.25,.12],[-2.15,.08],[-2.8,1.45],[-3.55,1.35]],.08,.09,white);
 // cockpit windows and continuous passenger cabin glazing.
 const cockpit=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),glass);cockpit.scale.set(.42,.17,.3);cockpit.position.set(3.0,.3,0);g.add(cockpit);
 for(let side of [-1,1]){
   for(let i=0;i<9;i++){const x=-1.9+i*.47;const w=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),glass);w.scale.set(1,.7,.18);w.position.set(x,.25,side*.405);g.add(w);}
   // Engine nacelles beneath rear wing roots.
   const eng=new THREE.Mesh(new THREE.CylinderGeometry(.24,.29,1.65,24,1,true),white);eng.rotation.z=Math.PI/2;eng.position.set(-2.55,.2,side*.78);g.add(eng);
   const intake=new THREE.Mesh(new THREE.CylinderGeometry(.205,.205,.018,24),dark);intake.rotation.z=Math.PI/2;intake.position.set(-1.72,.2,side*.78);g.add(intake);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.205,.025,8,24),trim);rim.rotation.y=Math.PI/2;rim.position.copy(intake.position);g.add(rim);
   const exhaust=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.04,20),dark);exhaust.rotation.z=Math.PI/2;exhaust.position.set(-3.38,.2,side*.78);const pyl=new THREE.Mesh(new THREE.BoxGeometry(1,.07,.4),white);pyl.position.set(-2.55,.2,side*.55);g.add(pyl);g.add(exhaust);
 }
 // Vertical tail fin.
 (function(){const sh=new THREE.Shape();sh.moveTo(-2,.3);sh.lineTo(-3.6,.3);sh.lineTo(-3.8,1.8);sh.lineTo(-3.2,1.8);sh.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelSegments:2,bevelSize:.03,bevelThickness:.03}),white);m.position.z=-.05;m.castShadow=true;g.add(m);})();
 // Fine silver line along fuselage and tail.
 const stripe=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,6.1,8),trim);stripe.rotation.z=Math.PI/2;stripe.position.set(-.55,-.02,.0);g.add(stripe);
 g.rotation.y=-.5;g.rotation.z=.05;g.scale.setScalar(.92);
 return g;
}
function mount(root){
 if(root.dataset.jetReady==='1')return;root.dataset.jetReady='1';
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch(e){root.classList.add('jet-fallback');return;}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 root.appendChild(renderer.domElement);
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,2.2,10);camera.lookAt(0,.1,0);
 scene.add(new THREE.HemisphereLight(0xf1f3f5,0x22272d,1.8));
 const key=new THREE.DirectionalLight(0xffffff,3.3);key.position.set(-3,7,6);scene.add(key);
 const rim=new THREE.DirectionalLight(0xaab7c3,2.4);rim.position.set(5,3,-5);scene.add(rim);
 const jet=createJet();scene.add(jet);
 const variant=root.dataset.variant||'offer';
 const resize=()=>{let w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h>1.6?30:(w/h>1.1?34:40);camera.position.z=variant==='offer'?(w/h>1.6?8.4:9.6):10;camera.lookAt(0,.1,0);camera.updateProjectionMatrix();};
 const ro=new ResizeObserver(resize);ro.observe(root);resize();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let raf=0,visible=true,last=performance.now();
 const io=new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible&&!raf)raf=requestAnimationFrame(tick);},{threshold:.01});io.observe(root);
 function tick(now){raf=0;if(!visible)return;let t=now*.001;if(!reduced){jet.position.x=Math.sin(t*.22)*.12;jet.position.y=Math.sin(t*.8)*.035;jet.rotation.z=.05+Math.sin(t*.4)*.009;jet.rotation.y=-.5+Math.sin(t*.18)*.05;}renderer.render(scene,camera);if(!reduced)raf=requestAnimationFrame(tick);}
 raf=requestAnimationFrame(tick);
 requestAnimationFrame(()=>root.classList.remove('jet-fallback'));
 root._jetDispose=()=>{cancelAnimationFrame(raf);raf=0;visible=false;ro.disconnect();io.disconnect();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m.dispose())});renderer.dispose();renderer.forceContextLoss();if(renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);};
}
const live=new Set();
export function scan(){
 document.querySelectorAll('[data-private-jet-3d]').forEach(el=>{if(live.has(el))return;live.add(el);try{mount(el)}catch(e){el.classList.add('jet-fallback');console.warn('Jet viewer fallback',e)}});
 live.forEach(el=>{if(!el.isConnected){if(el._jetDispose)el._jetDispose();live.delete(el)}});
}
