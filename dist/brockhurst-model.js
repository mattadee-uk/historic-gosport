// Fort Brockhurst: surviving outline © OSM contributors, ODbL: ways 305545340, 305545342.
// Three surviving track-facing bays inform the station house, not the conversion porch or modern glazing.
// Period station fabric and crossing references are listed in stations.json. Unmeasured detail is illustrative.
// Origin [-1.156674,50.807620], rotation 63.5° CW from east. +x SE, +z SW.
(()=>{
const T=THREE,west=[[50.8078145,-1.156928],[50.8077561,-1.1568873],[50.8077577,-1.1568685],[50.8076726,-1.1568016],[50.8076564,-1.1568531],[50.8075882,-1.1567947],[50.8076046,-1.1567485],[50.8073558,-1.1565526],[50.8073651,-1.1565179],[50.8078569,-1.1569146]],east=[[50.8079133,-1.15686],[50.8076068,-1.156624],[50.8074866,-1.1565325],[50.807385,-1.1564552],[50.8073927,-1.1564147],[50.8079263,-1.156818]],a=63.5*Math.PI/180;
const local=([lat,lon])=>{const e=(lon+1.156674)*70450,s=(50.807620-lat)*111245;return [e*Math.cos(a)+s*Math.sin(a),-e*Math.sin(a)+s*Math.cos(a)]};
window.anchoredModels=window.anchoredModels||{};
window.anchoredModels.brockhurst=()=>{
 const g=new T.Group(),mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)};
 const box=(x,y,z,l,h,w,c)=>{const o=new T.Mesh(new T.BoxGeometry(l,h,w),mat(c));o.position.set(x,y,z);g.add(o);return o};
 const poly=(pts,y,h,c)=>{const s=new T.Shape();pts.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();const o=new T.Mesh(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),mat(c));o.rotation.x=-Math.PI/2;o.position.y=y;g.add(o)};
 const brick='#945b47',trim='#c9aa87',tile='#51494a',dark='#263037',stone='#c6bda9',wood='#564337';
 for(const pts of [west,east].map(p=>p.map(local))){poly(pts,0,.67,brick);poly(pts,.67,.10,stone);poly(pts,.77,.015,'#a09883')}
 for(const z of [-3.15,.75]){box(0,.02,z,118,.06,3.02,'#7f8278');for(let x=-58;x<58;x+=.95)box(x,.06,z,.19,.12,2.26,wood);for(const s of [-1,1])box(0,.165,z+s*.7175,118,.092,.073,'#5e6260')}
 const roof=(x,y,z,l,w,h)=>{for(const s of [-1,1]){const o=box(x,y+h/2,z+s*w/4,l+.48,.13,Math.hypot(w/2,h)+.14,tile);o.rotation.x=s*Math.atan2(h,w/2);const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(0,h);sh.lineTo(w/2,0);sh.closePath();const q=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),mat(brick));q.rotation.y=Math.PI/2;q.position.set(x+s*l/2-.055,y,z);g.add(q)}box(x,y+h+.025,z,l+.47,.145,.14,'#745a4d')};
 const x=-14.7,z=8.9,w=4.4;
 const cream='#ddc8a8', frames='#dbcdb6', iron='#434a42', gloss='#657273', boot='#36332e';
 const rod=(p,q,thick,c)=>{
  const v=new T.Vector3(...q).sub(new T.Vector3(...p));
  const o=box(...p.map((n,i)=>(n+q[i])/2),thick,v.length(),thick,c);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
 };
 const cyl=(x,y,z,r,h,c)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,10),mat(c));o.position.set(x,y,z);g.add(o);return o};
 box(x,.21,z,15.8,.42,4.5,'#765140');
 // A continuous two-storey elevation with a slight roof break, not a low modern extension.
 for(const [xx,l,h,r] of [[x-5.3,5.2,4.82,1.42],[x+2.6,10.6,4.98,1.50]]){
  box(xx,(h+.40)/2,z,l,h-.40,w,brick);roof(xx,h,z,l,w,r);
  for(const face of [-1,1]){
   const q=z+face*2.23;
   box(xx,h+.012,q,l+.35,.12,.13,'#443a32');box(xx,h+.082,q,l+.37,.067,.15,iron);
   box(xx,.45,q,l,.13,.08,'#704f41');
  }
 }
 // Period stacks precede later conversion. Precise pot shapes and painted joinery are interpretive.
 for(const [xx,base] of [[x-5.9,5.83],[x+4.55,5.96]]){
  box(xx,base+.65,z,.77,1.30,.70,brick);
  box(xx,base+1.06,z,.87,.13,.81,'#765140');box(xx,base+1.30,z,.92,.14,.86,trim);
  for(const dx of [-.19,.19]){cyl(xx+dx,base+1.51,z,.102,.37,'#8b5b43');cyl(xx+dx,base+1.69,z,.123,.10,'#8b5b43');}
 }
 const windows=(xx,yy,ww,hh,face)=>{
  const q=z+face*2.214, o=distance=>q+face*distance;
  box(xx,yy,o(.009),ww+.145,hh+.12,.05,'#725647');
  box(xx,yy,o(.04),ww,hh,.055,frames);
  for(const j of [-1,1]){
   const cy=yy+j*hh*.229;
   box(xx,cy,o(.072),ww-.135,hh*.427,.043,j>0?gloss:dark);
   box(xx,cy,o(.105),.054,hh*.423,.026,frames);
   box(xx-.27*ww,cy+hh*.13,o(.097),ww*.25,.026,.018,'#899594');
  }
  box(xx,yy+hh/2+.043,o(.078),ww+.24,.14,.15,cream);
  box(xx,yy-hh/2-.036,o(.096),ww+.20,.127,.23,cream);
 };
 for(const xx of [x-5.35,x-.38,x+5.32]){
  windows(xx,3.82,.99,1.17,-1);windows(xx,3.82,.94,1.16,1);
  windows(xx,1.80,1.02,1.34,-1);
  if(xx<x-1||xx>x+1)windows(xx,1.80,.96,1.31,1);
 }
 // The 1955 still shows a shallow, glazed timber shelter alongside the house.
 // Its exact bay count, paint and dimensions are not established.
 const shelterX=x-4.25, shelterZ=5.34;
 box(shelterX,1.293,shelterZ,5.70,1.01,.12,'#89774f');
 box(shelterX,2.19,shelterZ,5.63,.80,.083,gloss);
 for(let j=0;j<=12;j++)box(shelterX-2.85+j*.475,2.19,shelterZ-.056,.069,.88,.057,frames);
 box(shelterX,2.583,shelterZ-.05,5.71,.102,.12,trim);
 box(shelterX,1.79,shelterZ-.07,5.84,.116,.15,trim);
 for(const d of [-2.84,2.84]){
  box(shelterX+d,1.30,6.00,.14,1.08,1.39,'#89774f');
  box(shelterX+d,2.2,6.00,.10,.80,1.36,gloss);
  for(const q of [5.35,5.79,6.23,6.67])box(shelterX+d,2.18,q,.16,.89,.063,frames);
 }
 box(shelterX,2.86,6.08,5.94,.104,1.58,tile).rotation.x=-.26;
 const door=(xx,face)=>{
  const q=z+face*2.238;
  box(xx,1.93,q,1.16,2.26,.15,cream);box(xx,1.91,q+face*.101,.94,2.11,.081,wood);
  box(xx,2.61,q+face*.153,.71,.44,.034,dark);box(xx,2.61,q+face*.178,.039,.44,.024,frames);
  for(const d of [-.20,.20])box(xx+d,1.52,q+face*.148,.29,.80,.042,'#77614c');
  box(xx-.33,1.78,q+face*.18,.09,.045,.036,'#aa8760');
  box(xx,3.08,q+face*.055,1.32,.17,.21,cream);box(xx,.815,q+face*.16,1.21,.10,.34,stone);
 };
 door(x+2.17,-1);door(x-.38,1);
 for(const xx of [x-7.67,x+7.68])for(const f of [-1,1])box(xx,2.65,z+f*2.235,.089,4.20,.093,iron);
 // Platform canopy footprint is kept from the prior reconstruction; details are interpretive.
 box(x-1,3.28,4.91,14.8,.15,3.45,tile).rotation.x=-.071;
 box(x-1,3.12,3.18,14.8,.20,.13,trim);
 for(let i=0;i<41;i++)box(x-8.22+i*.366,2.989,3.16,.137,.080,.091,trim);
 for(const u of [-22,-17,-12,-9]){
   box(u,1.907,3.46,.095,2.24,.095,iron);box(u,.873,3.46,.18,.16,.18,iron);
   box(u,2.98,3.46,.24,.12,.22,iron);
   rod([u,2.56,3.46],[u+.47,3.09,3.46],.059,iron);
   rod([u,2.56,3.46],[u-.47,3.09,3.46],.059,iron);
 }
 for(const xx of [-20,-11]){
  box(xx,1.235,5.46,1.60,.08,.38,wood);box(xx,1.53,5.61,1.60,.20,.061,wood);
  for(const dx of [-.58,.58])box(xx+dx,1.01,5.47,.08,.42,.32,iron);
 }
 // Military Road crossing location unchanged. Paired hand-operated timber gates;
 // the red warning target is not an electric warning device.
 box(-44,.055,0,7.5,.09,21,'#969086');
 for(const [gx,side] of [[-47.35,-1],[-40.65,1]]){
  const hinge=side*4.96,end=side*.22,mid=(hinge+end)/2,span=Math.abs(end-hinge);
  box(gx,.78,hinge,.24,1.56,.27,cream);box(gx,1.60,hinge,.322,.13,.335,iron);
  for(const h of [.44,1.20])box(gx,h,mid,.108,.12,span,frames);
  for(const fraction of [.18,.42,.68,.91])box(gx,.82,hinge+(end-hinge)*fraction,.084,.76,.078,frames);
  rod([gx,.43,hinge],[gx,1.20,end],.103,frames);
  const target=cyl(gx,.925,mid,.33,.066,'#9d352a');target.rotation.z=Math.PI/2;
 }
 // Small static passengers suggest scale. These are not documented people.
 function person(px,pz,dir,coat,tone,beard=false){
  const start=g.children.length;const base=.785;
  for(const dx of [-.086,.086]){
   box(dx,base+.30,0,.126,.50,.145,boot);box(dx,base+.06,.045,.147,.11,.239,boot);
   box(dx*2.7,base+.70,0,.108,.52,.143,coat).rotation.z=-dx*2;
  }
  box(0,base+.75,0,.365,.68,.255,coat);
  box(0,base+1.14,0,.115,.11,.11,tone);
  const head=cyl(0,base+1.291,0,.113,.231,tone);
  if(beard){box(0,base+1.225,.095,.157,.104,.075,'#654936');box(0,base+1.183,.101,.10,.060,.048,'#654936');}
  cyl(0,base+1.415,0,.155,.049,boot);cyl(0,base+1.466,0,.106,.098,coat);
  box(0,base+1.134,.135,.049,.17,.022,cream);
  const figure=new T.Group();figure.name=beard?'Illustrative bearded passenger':'Illustrative period passenger';figure.position.set(px,0,pz);figure.rotation.y=dir;
  for(const obj of g.children.slice(start))figure.add(obj);g.add(figure);
 }
 person(-17,5.05,1.12,'#534b42','#bc967c',true);
 person(-12.4,5.11,-.71,'#465149','#d0a685');
 person(-8.4,4.94,2.25,'#554553','#b8876c');
 // The Lee bay is interpretive, not surviving platform geometry.
 const bay=[[4,12.3],[25,12.3],[40,14.2],[38,15.8],[13,14.9],[4,14.25]];poly(bay,0,.53,'#937b6c');poly(bay,.53,.09,stone);
 for(const u of [9,19,29,38])box(u,.06,11+(u-9)*.055,.20,.12,2.05,wood);
 for(const s of [-1,1])box(25,.146,11.9+s*.7175,36,.08,.065,'#676968').rotation.y=-.07;
 for(const u of [15.9,20])box(u,1.15,4.68,.13,.95,.13,trim);box(18,1.70,4.68,4.7,.60,.09,wood);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=640;c.height=90;const q=c.getContext('2d');q.fillStyle='#434d41';q.fillRect(0,0,640,90);q.strokeStyle='#ecddbb';q.lineWidth=4;q.strokeRect(7,7,626,76);q.fillStyle='#ecddbb';q.font='bold 37px Georgia';q.textAlign='center';q.textBaseline='middle';q.fillText('FORT BROCKHURST',320,46);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(4.67,.57),new T.MeshBasicMaterial({map:tex}));o.position.set(18,1.70,4.627);o.rotation.y=Math.PI;g.add(o)}
 return g;
};})();
