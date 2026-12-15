import * as THREE from './vendor/three.module.js';
import { PRINT_PNG } from './print-data.js';
(function(){
var cv=document.getElementById('unboxing-canvas'),R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}
catch(e){document.getElementById('unbox-error').classList.add('show');return;}
R.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<700?1.5:2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
var S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,80);
var PI=Math.PI,clamp=function(x){return Math.min(1,Math.max(0,x))};
var seg=function(p,a,b){return clamp((p-a)/(b-a))};
var ease=function(t){return t*t*(3-2*t)};
var aniso=R.capabilities.getMaxAnisotropy();

/* materials */
var black=new THREE.MeshStandardMaterial({color:0x0e0e0e,roughness:.9,metalness:.02});
var ivory=new THREE.MeshStandardMaterial({color:0xe9e0cd,roughness:.95,side:THREE.DoubleSide});
var gold=new THREE.MeshStandardMaterial({color:0xc9c9c9,roughness:.32,metalness:.78});
var pack=new THREE.Group();S.add(pack);
function box(w,h,d,m,x,y,z,par){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(par||pack).add(o);return o}
function plane(w,h,x,y,z,ry,rx){var o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),ivory);o.position.set(x,y,z);if(ry)o.rotation.y=ry;if(rx)o.rotation.x=rx;o.receiveShadow=true;pack.add(o)}

/* base box */
var W=4,H=1.5,D=3,t=.08;
box(W,t,D,black,0,t/2,0);
[-1,1].forEach(function(s){
  box(W,H,t,black,0,H/2,s*(D/2-t/2));
  box(t,H,D-2*t,black,s*(W/2-t/2),H/2,0);
  box(W,.03,t+.002,gold,0,H+.015,s*(D/2-t/2));
  box(t+.002,.03,D-2*t,gold,s*(W/2-t/2),H+.015,0);
  plane(W-2*t,H-t,0,(H+t)/2,s*(D/2-t-.003));
  plane(D-2*t,H-t,s*(W/2-t-.003),(H+t)/2,0,PI/2);
});
plane(W-2*t,D-2*t,0,t+.003,0,0,-PI/2);

/* lid */
var LW=W+.2,LD=D+.2,LH=.6,lid=new THREE.Group();lid.position.y=H-.4;pack.add(lid);
box(LW,.1,LD,black,0,LH+.05,0,lid);
[-1,1].forEach(function(s){
  box(LW,LH,t,black,0,LH/2,s*(LD/2-t/2),lid);
  box(t,LH,LD-2*t,black,s*(LW/2-t/2),LH/2,0,lid);
  box(LW+.003,.025,t+.003,gold,0,.0125,s*(LD/2-t/2),lid);
  box(t+.003,.025,LD-2*t,gold,s*(LW/2-t/2),.0125,0,lid);
  /* slim silver band around the lid skirt */
  box(LW+.014,.07,.014,gold,0,LH*.55,s*(LD/2+.002),lid);
  box(.014,.07,LD+.014,gold,s*(LW/2+.002),LH*.55,0,lid);
});

/* VÉRACOUR wordmark on lid */
var lc=document.createElement('canvas');lc.width=1024;lc.height=256;
var ltex=new THREE.CanvasTexture(lc);ltex.colorSpace=THREE.SRGBColorSpace;ltex.anisotropy=aniso;
function drawLogo(){var g=lc.getContext('2d');g.clearRect(0,0,1024,256);g.fillStyle='#e6e4df';g.textAlign='center';g.textBaseline='middle';
  g.font='300 120px "Cormorant Garamond",Georgia,serif';if('letterSpacing' in g)g.letterSpacing='14px';g.fillText('VÉRACOUR',512,120);
  g.fillRect(380,196,264,3);ltex.needsUpdate=true}
drawLogo();
if(document.fonts&&document.fonts.load){document.fonts.load('300 120px "Cormorant Garamond"').then(drawLogo).catch(function(){})}
var logo=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.65),new THREE.MeshBasicMaterial({map:ltex,transparent:true}));
logo.position.set(0,LH+.103,0);logo.rotation.x=-PI/2;lid.add(logo);

/* tissue */
function tissue(y){
  var g=new THREE.Group();g.position.set(0,y,-(D/2-.15));
  var geo=new THREE.PlaneGeometry(3.6,2.7,24,18),ps=geo.attributes.position;
  for(var i=0;i<ps.count;i++)ps.setZ(i,Math.sin(ps.getX(i)*3.1+y*9)*.03+Math.cos(ps.getY(i)*4.3+y*5)*.03);
  geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xf3eee2,roughness:1,side:THREE.DoubleSide,transparent:true,opacity:1}));
  m.rotation.x=-PI/2;m.position.z=1.35;m.castShadow=true;g.add(m);pack.add(g);return g}
var t1=tissue(.8),t2=tissue(.86);

/* folded Natural Selection cotton tee */
var cotton=new THREE.MeshStandardMaterial({color:0xf4f3ef,roughness:.94,metalness:0});
var garment=new THREE.Group();garment.position.y=.41;pack.add(garment);
var nc=document.createElement('canvas');nc.width=nc.height=128;var ng=nc.getContext('2d');ng.fillStyle='#fff';ng.fillRect(0,0,128,128);
for(var ni=0;ni<2600;ni++){ng.fillStyle='rgba(0,0,0,'+(Math.random()*.14)+')';ng.fillRect(Math.random()*128,Math.random()*128,1.5,1.5)}
var ntex=new THREE.CanvasTexture(nc);ntex.wrapS=ntex.wrapT=THREE.RepeatWrapping;ntex.repeat.set(3,3);cotton.bumpMap=ntex;cotton.bumpScale=.5;
var gsh=new THREE.Shape(),gw=1.3,gd=.9,gr=.22;
gsh.moveTo(-gw+gr,-gd);gsh.lineTo(gw-gr,-gd);gsh.quadraticCurveTo(gw,-gd,gw,-gd+gr);gsh.lineTo(gw,gd-gr);gsh.quadraticCurveTo(gw,gd,gw-gr,gd);
gsh.lineTo(-gw+gr,gd);gsh.quadraticCurveTo(-gw,gd,-gw,gd-gr);gsh.lineTo(-gw,-gd+gr);gsh.quadraticCurveTo(-gw,-gd,-gw+gr,-gd);
var gg0=new THREE.ExtrudeGeometry(gsh,{depth:.5,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:5,curveSegments:10});
gg0.rotateX(-PI/2);gg0.center();
var body=new THREE.Mesh(gg0,cotton);body.castShadow=body.receiveShadow=true;garment.add(body);
var GT=.32; /* half-height of folded stack */
var collar=new THREE.Mesh(new THREE.TorusGeometry(.34,.055,12,28,PI),cotton);collar.rotation.x=PI/2;collar.position.set(0,GT-.01,-.86);collar.castShadow=true;garment.add(collar);
/* the real handwritten graphic, from the supplied artwork */
var printMat=new THREE.MeshStandardMaterial({transparent:true,roughness:1,metalness:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
new THREE.TextureLoader().load(PRINT_PNG,function(t){t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;printMat.map=t;printMat.needsUpdate=true});
var printPlane=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.214),printMat);printPlane.rotation.x=-PI/2;printPlane.position.set(0,GT+.003,.08);garment.add(printPlane);
/* hang tag */
var tc=document.createElement('canvas');tc.width=256;tc.height=384;
var tg=tc.getContext('2d');tg.fillStyle='#0e0e0e';tg.fillRect(0,0,256,384);
tg.strokeStyle='#cfcfcf';tg.lineWidth=2;tg.strokeRect(14,14,228,356);
tg.fillStyle='#ecebe7';tg.textAlign='center';tg.textBaseline='alphabetic';
function fitText(txt,y,px,maxW,ls){var s=px;do{tg.font='300 '+s+'px Georgia,serif';if('letterSpacing' in tg)tg.letterSpacing=ls+'px';s--}while(tg.measureText(txt).width>maxW&&s>8);tg.fillText(txt,128+(ls/2),y)}
fitText('VÉRACOUR',118,34,196,3);
fitText('NATURAL SELECTION',196,19,196,1.5);
tg.fillRect(98,218,60,1.5);
fitText('THE FIRST PIECE',250,15,196,1.5);
fitText('PURE WHITE COTTON',298,14,196,1.5);
fitText('320 GSM',324,14,196,1.5);
var ttex=new THREE.CanvasTexture(tc);ttex.colorSpace=THREE.SRGBColorSpace;ttex.anisotropy=aniso;
var tag=new THREE.Group();
var tb=new THREE.Mesh(new THREE.BoxGeometry(.55,.8,.02),black);tb.castShadow=true;tag.add(tb);
var tf=new THREE.Mesh(new THREE.PlaneGeometry(.55,.8),new THREE.MeshStandardMaterial({map:ttex,roughness:.5,metalness:.3}));tf.position.z=.0105;tag.add(tf);
garment.add(tag);
var tagA=new THREE.Vector3(.85,GT+.02,.5),tagB=new THREE.Vector3(1.0,GT+.45,1.0);
var strGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
var str=new THREE.Line(strGeo,new THREE.LineBasicMaterial({color:0xbdbdbd}));str.frustumCulled=false;garment.add(str);
var collarPt=new THREE.Vector3(.3,GT,-.7),tagTop=new THREE.Vector3(0,.4,0);

/* floor + lights */
var fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.6}));fl.rotation.x=-PI/2;fl.position.y=-.002;fl.receiveShadow=true;S.add(fl);
S.add(new THREE.HemisphereLight(0xc4c8cf,0x050505,.75*PI));
var key=new THREE.SpotLight(0xffffff,2.6*PI*30,0,.5,.6,2);key.position.set(5,10,6);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;S.add(key);
var rim=new THREE.DirectionalLight(0xffffff,1.6*PI);rim.position.set(-6,4,-6);S.add(rim);
var warm=new THREE.PointLight(0xdde4ee,1.1*PI*14,14,2);warm.position.set(-3,2,3);S.add(warm);

/* camera path */
var KF=[
 [0,[6.5,4,8.5],[0,.7,0]],
 [.2,[4.2,2.6,6.2],[0,.8,0]],
 [.4,[1.5,5.5,5.8],[0,1,0]],
 [.6,[0,6,4.2],[0,.9,0]],
 [.8,[3.2,3.4,5.2],[0,1.8,0]],
 [1,[1.8,3,7.2],[0,1.9,0]]];
var pos=new THREE.Vector3(),look=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),asp=1;
function camAt(p){
  var i=0;while(i<KF.length-2&&p>KF[i+1][0])i++;
  var u=ease(seg(p,KF[i][0],KF[i+1][0]));
  pos.set.apply(pos,KF[i][1]);b.set.apply(b,KF[i+1][1]);pos.lerp(b,u);
  look.set.apply(look,KF[i][2]);b.set.apply(b,KF[i+1][2]);look.lerp(b,u);
  var k=(asp<1?1+(1-asp)*2.7:1.2);pos.sub(look).multiplyScalar(k).add(look)}

/* input + loop */
var target=0,cur=0,mx=0,my=0,yaw=0,drag=false,lx=0;
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function onScroll(){var m=document.documentElement.scrollHeight-innerHeight;target=m>0?Math.min(1,Math.max(0,scrollY/m)):0}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(drag){yaw=Math.max(-1.4,Math.min(1.4,yaw+(e.clientX-lx)*.008));lx=e.clientX}});
cv.addEventListener('pointerdown',function(e){drag=true;lx=e.clientX});
addEventListener('pointerup',function(){drag=false});addEventListener('pointercancel',function(){drag=false});
var VW=1,VH=1;function resize(){var w=innerWidth,h=innerHeight;VW=w;VH=h;R.setSize(w,h,false);asp=w/h;cam.aspect=asp;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();onScroll();cur=target;

var pb=document.getElementById('unbox-progress-fill');
function frame(ms){
  var time=ms/1000;cur+=(target-cur)*(still?1:.07);var p=cur;
  var E=function(x,y){return ease(seg(p,x,y))};
  var l=E(.22,.42);
  lid.position.set(0,H-.4+l*3.8,-l*3.5);lid.rotation.set(-l*.9,0,l*.25);
  var a1=E(.42,.54),a2=E(.5,.62);
  t1.rotation.x=-a1*2.7;t1.position.y=.8+a1*.5;t1.visible=a1<1;t1.children[0].material.opacity=1-seg(p,.5,.56);
  t2.rotation.x=-a2*2.7;t2.position.y=.86+a2*.5;t2.visible=a2<1;t2.children[0].material.opacity=1-seg(p,.58,.64);
  var g=E(.62,.8);garment.position.y=.41+g*1.95;garment.rotation.y=E(.78,.95)*PI*2; /* lift clear of the rim first, then turn */
  var tg2=E(.84,.97);
  tag.position.lerpVectors(tagA,tagB,tg2);tag.rotation.x=-1.45+tg2*1.25+Math.sin(time*1.6)*.05*tg2;tag.updateMatrix();
  var tp=tagTop.clone().applyMatrix4(tag.matrix),sp=strGeo.attributes.position;
  sp.setXYZ(0,collarPt.x,collarPt.y,collarPt.z);sp.setXYZ(1,tp.x,tp.y,tp.z);sp.needsUpdate=true;
  pack.rotation.y=-.45+p*.9+yaw;
  camAt(p);cam.position.set(pos.x+(still?0:mx*.7),pos.y-(still?0:my*.5),pos.z);cam.lookAt(look);
  /* wide screens: move the model to the side opposite each caption; phones: lift it above the caption */
  if(asp>1.05){var sh=.15*Math.cos(p*5*PI);cam.setViewOffset(VW,VH,-sh*VW,0,VW,VH)}else{cam.setViewOffset(VW,VH,0,.2*VH,VW,VH)}
  pb.style.height=(p*100)+'%';
  R.render(S,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* captions */
var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('in',e.isIntersecting)})},{threshold:.5});
document.querySelectorAll('.unbox-card').forEach(function(c){io.observe(c)});
})();
