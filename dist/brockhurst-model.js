// Fort Brockhurst: surviving outline © OSM contributors, ODbL: ways 305545340, 305545342.
// Architecture interpreted from Gosport Railway Society archival view File1112edited.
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
 const x=-14.7,z=8.9;
 box(x,.21,z,15.8,.42,4.5,'#765140');box(x-3.8,2.48,z,8.2,4.55,4.4,brick);box(x+4.1,1.52,z,7.6,2.62,4.4,brick);roof(x-3.8,4.75,z,8.2,4.4,1.47);roof(x+4.1,2.83,z,7.6,4.4,.98);
 // Interpretive eaves and layered lower masonry, within the existing footprint.
 for(const [xx,l,h,r] of [[x-3.8,8.2,4.75,1.47],[x+4.1,7.6,2.83,.98]])for(const face of [-1,1]){
  box(xx,h+.015,z+face*2.22,l+.45,.12,.14,'#453d36');
  box(xx,h+.07,z+face*2.23,l+.44,.06,.18,'#555959');
  box(xx,.43,z+face*2.207,l,.17,.06,'#704f41');
 }
 for(const q of [x-6.4,x-.75]){box(q,6.08,z,.68,1.55,.57,brick);box(q,6.87,z,.83,.18,.72,trim);for(const i of [-.16,.16])box(q+i,7.02,z,.145,.22,.18,'#8b5b43')}
 const win=(x,y,h,w)=>{const q=z-2.235;box(x,y,q,w+.14,h+.13,.09,trim);box(x,y,q-.058,w,h,.054,dark);box(x,y,q-.095,.045,h,.04,trim);box(x,y,q-.095,w,.046,.04,trim);box(x,y-h/2-.018,q-.05,w+.20,.08,.20,trim)};
 for(const u of [x-6.25,x-2.5]){win(u,3.83,1.05,.85);win(u,1.55,1.35,.92)}for(const u of [x+1.8,x+5.8])win(u,1.65,1.13,.89);
 box(x-4.45,1.35,z-2.235,.98,2,.08,wood);box(x-1,3.0,4.91,14.8,.15,3.45,tile).rotation.x=-.058;box(x-1,2.87,3.18,14.8,.20,.12,trim);
 for(const u of [-22,-17,-12,-9]){box(u,1.8,3.46,.103,2,.103,'#4e5a4d');box(u,.85,3.46,.18,.14,.18,'#607261')}
 box(-44,.055,0,7.5,.09,21,'#969086');for(const u of [-46.8,-41.2])for(const v of [-6.6,6.6]){box(u,.55,v,.14,1.06,.14,trim);box(u,.58,v+(v<0?1.6:-1.6),.11,.103,3.2,trim).rotation.y=.12}
 // The Lee bay is interpretive, not surviving platform geometry.
 const bay=[[4,12.3],[25,12.3],[40,14.2],[38,15.8],[13,14.9],[4,14.25]];poly(bay,0,.53,'#937b6c');poly(bay,.53,.09,stone);
 for(const u of [9,19,29,38])box(u,.06,11+(u-9)*.055,.20,.12,2.05,wood);
 for(const s of [-1,1])box(25,.146,11.9+s*.7175,36,.08,.065,'#676968').rotation.y=-.07;
 for(const u of [15.9,20])box(u,1.15,4.68,.13,.95,.13,trim);box(18,1.70,4.68,4.7,.60,.09,wood);
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=640;c.height=90;const q=c.getContext('2d');q.fillStyle='#434d41';q.fillRect(0,0,640,90);q.strokeStyle='#ecddbb';q.lineWidth=4;q.strokeRect(7,7,626,76);q.fillStyle='#ecddbb';q.font='bold 37px Georgia';q.textAlign='center';q.textBaseline='middle';q.fillText('FORT BROCKHURST',320,46);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(4.67,.57),new T.MeshBasicMaterial({map:tex}));o.position.set(18,1.70,4.627);o.rotation.y=Math.PI;g.add(o)}
 return g;
};})();
