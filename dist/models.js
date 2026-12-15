/* Local, metric historic reconstructions. Architectural proportions are interpretive. */
(function(){
'use strict';
const T=THREE;
const materials={};
const material=(c,r=0.85,metal=0)=> materials[c+'-'+r+'-'+metal]||(materials[c+'-'+r+'-'+metal]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:metal}));
const colors={brick:'#a96d49',darkBrick:'#895940',mortar:'#c9aa83',cream:'#daceb1',slate:'#586569',wood:'#846b4f',darkWood:'#4b4235',glass:'#425d65',iron:'#485250',ballast:'#91877b',platform:'#bda88b',rail:'#a8adb0',grass:'#788c64',name:'#183f39'};
function mesh(group,geo,c,x=0,y=0,z=0){const m=new T.Mesh(geo,typeof c==='string'?material(c):c);m.position.set(x,y,z);group.add(m);return m}
function box(g,l,h,w,x,y,z,c){return mesh(g,new T.BoxGeometry(l,h,w),c,x,y,z)}
function roof(g,l,w,h,x,y,z,c=colors.slate,hip=0){
 let a=l/2,b=w/2, d=Math.max(0,a-hip);
 const verts=[-a,0,-b, a,0,-b,a,0,b,-a,0,b,-d,h,0,d,h,0];
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0,0,1,2,0,2,3]);geom.computeVertexNormals();
 return mesh(g,geom,material(c,0.9),x,y,z)
}
function cyl(g,r,h,x,y,z,c,top=r){return mesh(g,new T.CylinderGeometry(top,r,h,10),c,x,y,z)}
function windowPanel(g,x,y,z,w,h,face=1,arched=false){
 const color=colors.glass; const trim=.095;
 if(arched){
  const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h-w/2);shape.absarc(0,h-w/2,w/2,0,Math.PI,false);shape.lineTo(-w/2,0);
  const geo=new T.ShapeGeometry(shape);
  const m=mesh(g,geo,material(color,0.38),x,y-h/2,z);if(face<0)m.rotation.y=Math.PI;
 }else{
  box(g,w+trim*2,h+trim*2,.11,x,y,z,colors.cream);
  box(g,w,h,.13,x,y,z+.035*face,color);
  box(g,.04,h,.17,x,y,z+.05*face,colors.cream);
  box(g,w,.045,.17,x,y,z+.05*face,colors.cream);
  box(g,w+.24,.09,.22,x,y-h/2-.022,z+.066*face,colors.mortar);
  box(g,w+.18,.085,.15,x,y+h/2+.055,z+.026*face,colors.mortar);
 }
}
function tracks(g,len,x=0,z=0,y=.1,gauge=1.435){
 box(g,len,.16,2.6,x,y-.07,z,colors.ballast);
 for(let i=-len/2+.5;i<len/2;i+=1.9)box(g,.23,.10,2.4,x+i,y,z,colors.darkWood);
 for(const a of [-gauge/2,gauge/2])box(g,len,.13,.075,x,y+.12,z+a,colors.rail);
}
function platform(g,len,w,x,z,height=.65){
 box(g,len,height,w,x,height/2,z,colors.darkBrick);
 box(g,len,.14,w+.06,x,height,z,colors.platform);
 box(g,len,.10,.20,x,height+.07,z+(z>=0?-1:1)*(w/2-.06),colors.cream);
}
function chimney(g,x,z,y,h=2){box(g,.67,h,.66,x,y+h/2,z,colors.darkBrick);box(g,.88,.19,.87,x,y+h,z,colors.mortar);for(const i of [-.19,.19])cyl(g,.11,.34,x+i,y+h+.2,z,'#6b5948')}
function gabledBuilding(g,l,w,h,x,z,front=1,brick=colors.brick,roofHeight=2.2){
 box(g,l,h,w,x,h/2,z,brick);roof(g,l+.55,w+.45,roofHeight,x,h,z,colors.slate);
 box(g,l,.15,w+.06,x,.22,z,colors.darkBrick);
 // Layer the existing plinth, verge and window openings, without changing massing.
 for(const face of [-1,1]){
   box(g,l+.46,.11,.15,x,h+.006,z+face*(w/2+.17),colors.darkWood);
   box(g,l+.42,.06,.19,x,h+.065,z+face*(w/2+.17),colors.iron);
   for(const end of [-1,1])box(g,.077,h-.19,.09,x+end*(l/2-.17),(h+.05)/2,z+face*(w/2+.045),colors.iron);
 }
 box(g,l+.51,.12,.13,x,h+roofHeight+.025,z,colors.darkBrick);
 const c=z+front*(w/2+.055), n=Math.max(2,Math.round(l/2.7));
 for(let i=0;i<n;i++){const xx=x-l/2+(i+.5)*l/n;if(i===Math.floor(n/2)){box(g,.95,2.15,.14,xx,1.075,c,colors.darkWood);box(g,1.15,.18,.20,xx,2.25,c,colors.cream)}else windowPanel(g,xx,1.8,c,.75,1.25,front)}
 for(let i=0;i<n;i++){const xx=x-l/2+(i+.5)*l/n;windowPanel(g,xx,1.75,z-front*(w/2+.07),.75,1.25,-front)}
 chimney(g,x+l*.29,z,h+roofHeight*.45,1.7);return g
}
function canopy(g,l,w,x,z,top=3.45,col=colors.iron,sides=[-1,1]){
 box(g,l,.18,w,x,top,z,'#e3d7bc');roof(g,l+.35,w+.25,.54,x,top+.09,z,colors.slate);
 for(let i=-l/2+1.1;i<l/2;i+=3.65)for(const s of sides){cyl(g,.095,top-.77,x+i,(top+.77)/2,z+s*(w/2-.24),col,.085);box(g,.32,.1,.32,x+i,top-.15,z+s*(w/2-.24),colors.cream);}
}
function bench(g,x,z,y=.75){box(g,1.7,.12,.38,x,y+.48,z,colors.wood);box(g,1.7,.32,.08,x,y+.77,z+.2,colors.wood);for(const i of [-.67,.67])box(g,.10,.48,.26,x+i,y+.22,z,colors.iron)}
function sign(g,x,z,name,xsize=2.8,y=1.9){
 // Canvas-texture station board, painted cream lettering on dark wood.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;let ctx=canvas.getContext('2d');ctx.fillStyle='#183f39';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#e5d7b1';ctx.lineWidth=9;ctx.strokeRect(5,5,502,118);ctx.fillStyle='#f3e6c8';ctx.font='bold 42px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,256,64,480);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.9,side:T.DoubleSide});
 let board=mesh(g,new T.PlaneGeometry(xsize,.65),mat,x,y,z);box(g,.08,1.9,.08,x-xsize*.37,.95,z,colors.darkWood);box(g,.08,1.9,.08,x+xsize*.37,.95,z,colors.darkWood);return board;
}
function crossing(g,x,z,w,depth=10){box(g,depth,.12,w,x,.055,z,'#a99d88');for(const side of [-1,1]){for(let i=0;i<3;i++){box(g,.09,.73,.1,x-depth/2+i*.7,.42,z+side*(w/2-.4),colors.cream)}box(g,2.9,.12,.09,x-depth/2+1.1,.8,z+side*(w/2-.4),colors.cream)}}
function brockhurst(){
 const g=new T.Group();
 tracks(g,98,-3,-1.65);tracks(g,98,-3,1.65);
 platform(g,76,4,-6,-5.2);platform(g,75,4,-6,5.2);
 // Third platform and divergent line, visible in the station history.
 tracks(g,62,-22,10);platform(g,52,3.2,-23,12.7,.49);
 gabledBuilding(g,13,7,4.1,-12,-9,1,colors.brick,2.5);canopy(g,18,2.9,-8,-5,4.0,colors.iron,[1]);
 gabledBuilding(g,6,3.7,2.3,5,6.1,-1,colors.brick,1.0);canopy(g,7,2.8,4,4.7,3.2,colors.iron,[-1]);
 crossing(g,44,0,16,7);sign(g,12,-5.6,'FORT BROCKHURST',4);bench(g,-6,-5.4);bench(g,-28,5.6); 
 return g;
}
function road(){
 const g=new T.Group();
 tracks(g,110,0,-1.65);tracks(g,110,0,1.65);
 platform(g,87,4.6,-3,-5.5);platform(g,87,4.6,-3,5.5);
 gabledBuilding(g,22,5,3.7,4,-9.1,1,colors.brick,1.6);
 gabledBuilding(g,19,5,4.0,3,9.1,-1,colors.brick,1.8);
 canopy(g,28,3.5,7,-5.3,3.5,colors.cream,[1]);canopy(g,30,3.8,7,5.3,3.5,colors.cream,[-1]);
 // Simplified raised road and brick twin-arch bridge, based on period photo.
 const zmax=12, x=-46;
 const sh=new T.Shape();
 sh.moveTo(-zmax,0);sh.lineTo(zmax,0);sh.lineTo(zmax,6);sh.lineTo(-zmax,6);sh.closePath();
 for(const centre of [-2.0,2.0]){
  const cut=new T.Path();cut.moveTo(centre-1.85,0);cut.lineTo(centre+1.85,0);cut.lineTo(centre+1.85,3.1);cut.absarc(centre,3.1,1.85,0,Math.PI,false);cut.lineTo(centre-1.85,0);cut.closePath();sh.holes.push(cut)
 }
 const geo=new T.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false,curveSegments:14});const b=mesh(g,geo,colors.darkBrick,x,0,0);b.rotation.y=Math.PI/2;b.position.x-=2;
 box(g,5.5,.3,25,x,6.0,0,colors.mortar);box(g,.34,.7,25,x-2.7,6.35,0,colors.darkBrick);box(g,.34,.7,25,x+2.7,6.35,0,colors.darkBrick);
 sign(g,21,-5.6,'GOSPORT ROAD',3.75);bench(g,10,5.6);bench(g,17,-5.5);return g
}
function halt(){
 const g=new T.Group();tracks(g,45,0,0);platform(g,25,2,0,2.5,.38);for(const side of [-1,1])box(g,.08,.6,1.7,side*12.2,.66,2.5,colors.wood);return g
}
function engine(){
 // Representative late Victorian small tank engine. Not a verified locomotive identity.
 const g=new T.Group(), green='#315741', brass='#d4ad62',black='#303334',red='#7b3228';
 box(g,7.4,.6,2.6,0,1.22,0,black);box(g,.18,.56,2.8,3.7,1.28,0,red);box(g,.18,.56,2.8,-3.7,1.28,0,red);
 const boiler=mesh(g,new T.CylinderGeometry(.88,.88,3.5,18),green,.7,2.22,0);boiler.rotation.z=Math.PI/2;
 const smoke=mesh(g,new T.CylinderGeometry(.88,.88,.68,18),black,2.82,2.22,0);smoke.rotation.z=Math.PI/2;
 box(g,2.35,2.0,2.3,-1.8,2.6,0,green);roof(g,2.6,2.55,.3,-1.8,3.6,0,black);
 for(const side of [-1,1]){box(g,2.9,.73,.20,.35,1.93,side*1.12,green);box(g,.84,.85,.06,-1.8,2.85,side*1.16,colors.glass);
 for(const i of [-2.3,0,2.0]){const wheel=mesh(g,new T.CylinderGeometry(.63,.63,.20,16),black,i,.69,side*1.1);wheel.rotation.x=Math.PI/2;const rim=mesh(g,new T.CylinderGeometry(.45,.45,.23,16),red,i,.69,side*1.13);rim.rotation.x=Math.PI/2;}
 box(g,4.7,.11,.12,-.1,.72,side*1.25,brass);}
 cyl(g,.19,.95,2.9,3.05,0,black,.25);cyl(g,.28,.18,2.9,3.58,0,black,.3);cyl(g,.26,.52,.25,3.13,0,brass,.22);
 for(const xx of [-3.85,3.85])for(const zz of [-.84,.84]){const b=mesh(g,new T.CylinderGeometry(.23,.23,.22,10),black,xx,1.25,zz);b.rotation.z=Math.PI/2}return g
}
// Illustrative surface finishes, not claims about individual historic bricks or tiles.
const finishSpecs={
  brick:[.26,.078,9,12], stone:[.88,.40,6,8], slate:[.31,.22,8,8], boards:[.20,2.4,12,2],
  gravel:[.5,.5,4,4]
};
const finishColors={
  brick:'a96d49 895940 945b47 9d6951 a77558 8c5540 937b6c',stone:'e2cba1 d9c4a3 c6bda9 bda88b c3ab8e',
  slate:'586569 51494a 404d51 534d48 5a5751',boards:'786252 9e9283 5c4231 a38766',gravel:'91877b 7f8278 74726b'
};
const palettes=new Map(Object.entries(finishColors).flatMap(([k,v])=>v.split(' ').map(c=>[c,k])));
const finishMaterials=new WeakMap(), finishGeometries=new WeakMap(), textureCache=new Map();
function finishTexture(base,kind){
 const key=base.getHexString()+kind;if(textureCache.has(key))return textureCache.get(key);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
 const [, ,columns,rows]=finishSpecs[kind],bw=256/columns,bh=256/rows;
 let seed=34237;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const shade=(shift)=>base.clone().offsetHSL(0,0,shift).getStyle();
 ctx.fillStyle=shade(kind==='brick'?.065:kind==='stone'?-.042:kind==='slate'?-.019:-.04);ctx.fillRect(0,0,256,256);
 const gap=kind==='stone'?1.6:kind==='brick'?2.2:kind==='boards'?1.1:1.4;
 if(kind!=='gravel')for(let row=0;row<rows;row++)for(let col=-1;col<columns;col++){
   const x=(col+(row%2)*.5)*bw,y=row*bh;
   ctx.fillStyle=shade((rng()-.5)*(kind==='brick'?.09:kind==='slate'?.038:kind==='stone'?.04:.075));
   ctx.fillRect(x+gap*.5,y+gap*.5,bw-gap,bh-gap);
   ctx.fillStyle=shade(.045);ctx.globalAlpha=.37;ctx.fillRect(x+gap*.5,y+gap*.5,bw-gap,.85);
   ctx.fillStyle=shade(-.044);ctx.fillRect(x+gap*.5,y+bh-gap*.5-.9,bw-gap,.9);ctx.globalAlpha=1;
 }
 else {
   ctx.fillStyle=base.getStyle();ctx.fillRect(0,0,256,256);
   for(let i=0;i<5200;i++){const x=rng()*256,y=rng()*256,w=.9+rng()*3;ctx.fillStyle=shade((rng()-.5)*.1);ctx.fillRect(x,y,w,w*.64);}
 }
 for(let i=0;i<2200;i++){ctx.fillStyle=rng()>.5?'rgba(255,244,217,.07)':'rgba(25,22,20,.07)';const x=rng()*256,y=rng()*256;ctx.fillRect(x,y,kind==='boards'?1:1+rng()*2,kind==='boards'?5+rng()*19:1);}
 const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textureCache.set(key,t);return t;
}
function finishGeo(o,kind){
 const source=o.geometry;
 let entries=finishGeometries.get(source);if(!entries){entries=new Map();finishGeometries.set(source,entries);}
 // Cache shared primitives. Rotated roof boards have different planar projection than walls.
 const key=kind+(Math.abs(o.rotation.x)>.04?'T':'');
 if(entries.has(key))return entries.get(key);
 const geo=source.index?source.toNonIndexed():source.clone(),p=geo.attributes.position;
 const [u,v,cols,rows]=finishSpecs[kind],uv=[];
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),d=new T.Vector3(),axes=new T.Vector3();
 for(let i=0;i<p.count;i+=3){
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
  n.subVectors(b,a).cross(d.subVectors(c,a)).normalize();
  if(Math.abs(n.y)>.35){axes.set(1,0,0);if(Math.abs(n.x)>.8)axes.set(0,0,1);}
  else if(Math.abs(n.x)>Math.abs(n.z))axes.set(0,0,1);else axes.set(1,0,0);
  axes.addScaledVector(n,-axes.dot(n)).normalize();d.crossVectors(n,axes);if(d.y<-.01)d.negate();
  for(const q of [a,b,c])uv.push(q.dot(axes)/(u*cols),q.dot(d)/(v*rows));
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));entries.set(key,geo);return geo;
}
function addFinishes(group){
 group.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.material.color||o.material.map)return;
  const kind=palettes.get(o.material.color.getHexString());if(!kind||!o.geometry.attributes.position)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  const box=o.geometry.boundingBox,size=box.getSize(new T.Vector3()),dims=[size.x,size.y,size.z].sort((a,b)=>b-a);
  if(dims[0]<1.45||dims[1]<.24)return;
  if(!finishMaterials.has(o.material)){
   const m=o.material.clone(),base=m.color.clone();m.map=finishTexture(base,kind);m.color.set(0xffffff);
   m.userData.illustrativeFinish=true;m.userData.flatColor=base.getHex();finishMaterials.set(o.material,m);
  }
  o.geometry=finishGeo(o,kind);o.material=finishMaterials.get(o.material);
 });
 return group;
}
window.localModels={brockhurst,road,halt,engine};
window.buildHistoricModel=function(kind){const f=window.anchoredModels?.[kind]||window.flagshipModels?.[kind]||window.seasideModels?.[kind]||window.localModels[kind];const group=f?f():halt();return kind==='engine'?group:addFinishes(group)};
})();
