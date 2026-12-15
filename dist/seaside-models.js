// Evidence-led exterior reconstructions, dimensions and colours interpretive.
(() => {
const m = c => new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
function mesh(g,geometry,mat,x,y,z){const o=new THREE.Mesh(geometry,mat);o.position.set(x,y,z);g.add(o);return o}
function box(g,mat,x,y,z,a,b,c){return mesh(g,new THREE.BoxGeometry(a,b,c),mat,x,y,z)}
function strut(g,mat,a,b,w){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),c=A.clone().add(B).multiplyScalar(.5);const q=box(g,mat,c.x,c.y,c.z,w,d.length(),w);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}
function gable(g,mat,x,y,z,L,W,H){const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(0,H);s.lineTo(W/2,0);s.closePath();const o=mesh(g,new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false}),mat,x-L/2,y,z);o.rotation.y=Math.PI/2}
function roof(g,mat,x,e,z,L,W,H){for(const s of [-1,1]){const o=box(g,mat,x,e+H/2,z+s*W/4,L,.13,Math.hypot(W/2,H));o.rotation.x=s*Math.atan2(H,W/2)}}
function arch(g,mat,x,y,z,w,h){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,Math.PI,false);s.lineTo(-w/2,0);return mesh(g,new THREE.ShapeGeometry(s,12),mat,x,y,z)}
function sleepers(g,x0,x1,y,z){const ties=m(0x5f4d40),iron=m(0x585755);for(let x=x0;x<x1;x+=1.3)box(g,ties,x,y,z,.20,.10,2.02);for(const s of [-1,1])box(g,iron,(x0+x1)/2,y+.09,z+s*.718,x1-x0,.10,.08)}
function stokes(){
 const g=new THREE.Group(), timber=m(0x49372e), deck=m(0x786252), trim=m(0x8f8170), wall=m(0xb2a798), panel=m(0x9e9283), roofMat=m(0x534d48), glass=m(0x252f30), platform=m(0xc3ab8e), fill=m(0x968674);
 // Diagram-led interpretation of the 1873 passenger layout, not a survey.
 // x=0 historic shore join, x=113 reconstructed outer edge (+x seaward).
 // Shoreward railway apron / siding, narrow trestled approach, modest crosshead.
 // Source: friendsofstokesbay.co.uk/wp-content/uploads/2016/05/pier_18731.jpg
 const deckY=3.85, pierEnd=113, pierWidth=28;
 box(g,fill,-43,1.80,0,86,3.60,13);
 box(g,deck,-38,deckY,0,76,.45,12.6);
 box(g,deck,51,deckY,0,102,.45,5.6);
 box(g,deck,pierEnd-6.5,deckY,0,13,.47,pierWidth);
 function bents(x,w){
   box(g,timber,x,3.37,0,1.22,.58,w*2+.25);
   for(const z of [-w,w])box(g,timber,x,1.45,z,.41,4.8,.41);
   strut(g,timber,[x,-.45,-w],[x,3.14,w],.19);
   strut(g,timber,[x,-.45,w],[x,3.14,-w],.19);
 }
 for(let x=1;x<=97;x+=8){bents(x,2.35);
   if(x<96)for(const z of [-2.35,2.35])strut(g,timber,[x,-.45,z],[x+7.9,3.19,z],.17);
 }
 for(const x of [101.4,110.8]){
   box(g,timber,x,3.36,0,1.34,.61,pierWidth-.15);
   for(const z of [-13.3,-8.8,-4.3,0,4.3,8.8,13.3]){
      box(g,timber,x,1.42,z,.48,4.9,.48);
      strut(g,timber,[x,-.42,z],[x+(x<105?8.8:-8.8),3.11,z],.19);
   }
 }
 for(const s of [-1,1]){
   for(let x=0;x<=98;x+=4.3)box(g,trim,x,4.65,s*2.7,.13,1.22,.13);
   for(const y of [4.4,5.16])box(g,trim,49.7,y,s*2.7,99.3,.065,.065);
   box(g,platform,-34.5,4.22,s*2.88,69,.38,2.28);
   for(const x of [101.8,110.4])box(g,timber,x,4.37,s*12.9,.46,.69,.46);
 }
 sleepers(g,-82,90,4.13,0);
 sleepers(g,-82,-29,4.13,-5.1);
 // Shed proportions and exterior lettering are inferred from the railway-era
 // images; the 1873 diagram supports a station-line area, not a full roof outline.
 const L=57,W=8.8,x=-30,e=9.02,R=1.43;
 for(const s of [-1,1]){
  box(g,wall,x,6.77,s*W/2,L,4.5,.22);
  box(g,trim,x,4.55,s*(W/2+.04),L,.2,.25);
  for(let i=0;i<11;i++)box(g,panel,x,4.70+i*.382,s*(W/2+.123),L,.033,.031);
  for(let j=0;j<4;j++)for(const shift of [-.65,.65]){
    const wx=x-19+j*12.6+shift,z=s*(W/2+.147);
    arch(g,trim,wx,6.63,z,.99,1.94);
    arch(g,glass,wx,6.78,z+s*.012,.74,1.66);
    box(g,trim,wx,7.50,z+s*.032,.050,1.39,.05);
    box(g,trim,wx,7.60,z+s*.032,.73,.057,.05);
  }
  box(g,wall,x+s*(L/2-.2),6.78,3.65,.40,4.48,1.52);
  box(g,wall,x+s*(L/2-.2),6.78,-3.65,.40,4.48,1.52);
  box(g,wall,x+s*(L/2-.2),8.68,0,.42,.68,6.9);
 }
 gable(g,wall,x,e,0,L,W,R);
 roof(g,roofMat,x,e,0,L+.85,W+.65,R);
 box(g,trim,x,e+R,0,L+.34,.18,1.36);
 roof(g,roofMat,x,e+R+.11,0,L+.65,1.51,.22);
 // Period joint-fleet type at one plausible alongside berth. Crosshead half-
 // width 14m + vessel extremity 4.66m leaves 0.84m beside the paddle casing.
 const makeSteamer=window.steamerModels?.duchess;
 if(makeSteamer){
   const ferry=makeSteamer();ferry.name="Representative joint-fleet paddle steamer";
   const berth=window.stokesFerryMotion?.berth??{x:103,y:0,z:19.5};
   ferry.position.set(berth.x,berth.y,berth.z);g.add(ferry);
 }
 return g;
}
function lee(){
 const g=new THREE.Group(), brick=m(0xa77558), darker=m(0x8c5540), mortar=m(0xc7a68a), stone=m(0xd9c4a3), roofMat=m(0x5a5751), ridge=m(0x775245), glass=m(0x34464a), frame=m(0xe0d1ae), timber=m(0x71573e);
 const x=0,z=0,L=16,W=8.4,H=3.82,R=1.78;
 box(g,darker,x,.17,z,L+.2,.34,W+.2);
 box(g,brick,x,(H+.34)/2,z,L,H-.34,W);
 gable(g,brick,x,H,z,L,W,R);
 roof(g,roofMat,x,H,0,L+.65,W+.6,R);
 box(g,ridge,x,H+R+.03,z,L+.5,.14,.17);
 box(g,stone,x,H-.30,z,L+.12,.18,W+.12);
 for (const q of [-1,1]) {
  for(let i=0;i<7;i++) box(g,mortar,x,.41+i*.44,q*(W/2+.007),L,.024,.026);
  for(const wx of [-5.6,0,5.6]){
   const zz=q*(W/2+.025);
   arch(g,stone,wx,.96,zz,1.58,2.34);
   arch(g,glass,wx,1.10,zz+q*.028,1.24,2.04);
   box(g,frame,wx,2.02,zz+q*.055,.07,1.83,.07);
   for(const yy of [1.67,2.20,2.70])box(g,frame,wx,yy,zz+q*.055,1.24,.056,.065);
   box(g,stone,wx,.98,zz+q*.058,1.72,.13,.26);
  }
 }
 for (const xx of [-4.6,4.6]){
   box(g,darker,xx,H+R+.5,0,.66,1.14,.60);
   box(g,stone,xx,H+R+1.02,0,.81,.14,.73);
   box(g,ridge,xx-.14,H+R+1.21,0,.18,.25,.18);
   box(g,ridge,xx+.14,H+R+1.21,0,.18,.25,.18);
 }
 // Single passenger platform and road-side board; platform extent is inferred.
 box(g,darker,39,.26,-3.0,62,.50,4.0);
 box(g,stone,39,.55,-3.0,62,.15,4.08);
 sleepers(g,8,73,.12,.15);
 box(g,timber,9.05,.63,.15,.3,1.15,1.9);
 strut(g,timber,[9.2,.05,.84],[10.7,.95,.84],.12);
 strut(g,timber,[9.2,.05,-.54],[10.7,.95,-.54],.12);
 const board=m(0x6e493a);
 for(const u of [21,24.6])box(g,timber,u,1.05,-4.68,.125,1.7,.125);
 box(g,board,22.8,1.94,-4.68,4.1,.65,.13);
 if(typeof document!=='undefined'){
   const c=document.createElement('canvas'); c.width=512;c.height=82;const ctx=c.getContext('2d');
   ctx.fillStyle='#594137';ctx.fillRect(0,0,512,82);ctx.strokeStyle='#ddd0ad';ctx.lineWidth=4;ctx.strokeRect(8,8,496,66);
   ctx.fillStyle='#f0e5ce';ctx.font='bold 32px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('LEE-ON-THE-SOLENT',256,43);
   const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
   mesh(g,new THREE.PlaneGeometry(4.04,.63),new THREE.MeshBasicMaterial({map:tex}),22.8,1.94,-4.608);
 }
 return g;
}
window.seasideModels={stokes,lee};
})();
