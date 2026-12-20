(() => {
  const stoke=window.StokeRoadStreet;
  const $ = id => document.getElementById(id);
  const canvas = $("world");
  const T = window.THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true });
  } catch {
    $("unavailable").textContent = "The 3D street needs WebGL. You can still open the original scan below.";
    return;
  }

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const world = new T.Scene();
  world.background = new T.Color("#dddccf");
  world.fog = new T.FogExp2("#dddccf", 0.004);
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 500);
  world.add(new T.HemisphereLight("#f2f3ec", "#797163", 1.55));
  const sun = new T.DirectionalLight("#ffe1b5", 2.1);
  sun.position.set(-40, 65, 28);
  sun.castShadow = true;
  const shadowSize=stoke&&matchMedia("(pointer:coarse)").matches?512:1024;
  sun.shadow.mapSize.set(shadowSize,shadowSize);
  Object.assign(sun.shadow.camera,{left:-69,right:69,top:38,bottom:-38,near:1,far:135});
  sun.shadow.normalBias = .12;
  sun.shadow.bias = -.00015;
  world.add(sun);
  const materials = new Map();
  function material(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color }));
    return materials.get(color);
  }
  // Procedural surfaces, tiled at architectural scale. No photographs are sampled.
  let seed=602;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function surfaceTexture(kind, hue, saturation, light) {
    const tile=document.createElement("canvas");tile.width=tile.height=256;
    const ctx=tile.getContext("2d");
    ctx.fillStyle=kind==="brick"?"#9c9080":`hsl(${hue} ${saturation}% ${light}%)`;
    ctx.fillRect(0,0,256,256);
    if(kind!=="gravel") {
      const columns=kind==="brick"?8:5, rows=kind==="brick"?16:10;
      const w=256/columns,h=256/rows;
      for(let y=0;y<rows;y++)for(let x=-1;x<columns;x++){
        const dx=(x+(y%2)*.5)*w,dy=y*h;
        const shade=light+(random()-.5)*13;
        ctx.fillStyle=`hsl(${hue+(random()-.5)*9} ${saturation}% ${shade}%)`;
        ctx.fillRect(dx+1,dy+1,w-2,h-2);
        ctx.fillStyle="rgba(30,25,22,.21)";
        ctx.fillRect(dx+2,dy+h-3,w-3,2);
      }
    }
    for(let i=0;i<7200;i++){
      ctx.fillStyle=random()>.48?"rgba(30,24,20,.15)":"rgba(246,235,207,.17)";
      const size=kind==="gravel"?1+random()*3:1+random()*1.5;
      ctx.fillRect(random()*256,random()*256,size,size*.64);
    }
    const tex=new T.CanvasTexture(tile);
    tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    tex.repeat.set(kind==="brick"?.55:.65,kind==="brick"?.83:.72);
    return new T.MeshStandardMaterial({map:tex,roughness:1});
  }
  const brickwork=[surfaceTexture("brick",16,35,39),surfaceTexture("brick",23,29,46),
    surfaceTexture("brick",10,29,34)];
  const slate=surfaceTexture("slate",207,9,32);
  const roadGravel=surfaceTexture("gravel",32,15,47);
  const groundGravel=surfaceTexture("gravel",40,13,54);
  const cube = new T.BoxGeometry(1, 1, 1);
  const ball = new T.SphereGeometry(1, 12, 8);
  function mesh(parent, geometry, color, x, y, z, width, height, depth) {
    const part = new T.Mesh(geometry, typeof color==="string"?material(color):color);
    part.position.set(x, y, z);
    part.scale.set(width, height, depth);
    parent.add(part);
    return part;
  }
  const metres = ([x, y]) => [(x - 413) * 1.34, (y - 237) * 1.34];
  function outline(points, height, color) {
    const shape = new T.Shape(points.map(([x,z]) => new T.Vector2(x,-z)));
    const geometry = new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    const surface = new T.Mesh(geometry, typeof color==="string"?material(color):color);
    surface.castShadow=height>1;
    surface.receiveShadow=true;
    world.add(surface);
    return surface;
  }

  if (!stoke) outline([[-78,-43],[79,-43],[79,15],[-78,15]],.04,groundGravel).position.y=-.09;
  const survey = stoke ? [] : BuryRoadScene.traces;
  const footprints=[];
  for (const [i, feature] of survey.entries()) {
    const points = feature.pixels.map(metres);
    if (feature.kind === "street") {
      outline(points, .025, roadGravel);
      continue;
    }
    footprints.push(points);
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs);
    const front = Math.max(...zs), rear = Math.min(...zs), width = right-left;
    const brick=brickwork[i-1];
    outline(points,5.7,brick);
    const eaves=outline(points,.15,"#69625a");
    eaves.position.y=5.58;
    // Roof geometry projects only over the traced building spans.
    const ridge=new T.Shape();
    ridge.moveTo(-1,0);ridge.lineTo(0,1);ridge.lineTo(1,0);ridge.closePath();
    const roofSection=new T.ExtrudeGeometry(ridge,{depth:1,bevelEnabled:false});
    roofSection.rotateY(Math.PI/2);
    const roof=mesh(world,roofSection,slate,left+.2,5.7,(front+rear)/2,width-.4,2.1,(front-rear)*.42);
    roof.castShadow=true;
    const chimney=mesh(world,cube,["#824e3c","#8d5641","#75483c"][i-1],left+width*.28,7.45,(front+rear)/2,.83,2.24,.92);
    chimney.castShadow=true;
    mesh(world,cube,"#615555",chimney.position.x,8.52,chimney.position.z,1,.15,1.06);
    const pot=new T.CylinderGeometry(.125,.145,.43,12);
    for(const offset of [-.21,.21]){
      mesh(world,pot,"#8a5540",chimney.position.x+offset,8.79,chimney.position.z,1,1,1);
      mesh(world,new T.TorusGeometry(.123,.025,7,12),"#784738",chimney.position.x+offset,9.01,chimney.position.z,1,1,1).rotation.x=Math.PI/2;
    }
    // Decorative courses follow each existing wall segment.
    for(const [j,[px,pz]] of points.entries()){
      const [qx,qz]=points[(j+1)%points.length];
      const span=Math.hypot(qx-px,qz-pz),angle=-Math.atan2(qz-pz,qx-px);
      for(const [y,h,d,color] of [[.25,.42,.17,"#70635a"],[2.95,.10,.13,"#9b8775"],[5.46,.20,.20,"#75695a"],[5.69,.12,.23,"#3f4847"]]){
        const band=mesh(world,cube,color,(px+qx)/2,y,(pz+qz)/2,span,h,d);
        band.rotation.y=angle;
        band.receiveShadow=true;
      }
    }
    for(const fraction of [.24,.50,.76]){
      const x=left+width*fraction;
      const wall=points.reduce((closest,[px,pz],j)=>{
        const [qx,qz]=points[(j+1)%points.length];
        if((x-px)*(x-qx)>0||px===qx)return closest;
        return Math.max(closest,pz+(qz-pz)*(x-px)/(qx-px));
      },rear);
      const trim=(color,dx,y,z,w,h,d)=>mesh(world,cube,color,x+dx,y,wall+z,w,h,d);
      for(const y of [1.65,4.06]){
        const door=y<2&&fraction===.50;
        const stone=["#ad9d84","#bdad8e","#a99a87"][i-1];
        if(door){
          const tone=["#435249","#3f4b53","#584239"][i-1];
          trim("#342e29",0,1.23,.024,1.23,2.35,.06);
          trim(tone,0,1.21,.068,.98,2.20,.065);
          for(const dx of [-.25,.25]){
            trim("#c3af91",dx*2.35,1.23,.15,.13,2.37,.25);
            for(const [py,ph] of [[.57,.52],[1.36,.72],[1.95,.25]]){
              trim("#272f2b",dx,py,.105,.39,ph,.025);
              trim(tone,dx,py,.13,.32,ph-.08,.025);
            }
          }
          trim(stone,0,2.46,.16,1.38,.19,.31);
          trim("#817b70",0,.25,.26,1.34,.18,.56);
          trim("#8d867a",0,.10,.43,1.48,.16,.84);
          mesh(world,ball,"#b28b47",x+.32,1.18,wall+.17,.045,.045,.045);
        } else {
          trim("#342d28",0,y,.025,1.24,1.64,.055);
          trim("#414c4b",0,y,.057,1.02,1.40,.035);
          for(const [dy,glass] of [[.34,"#566964"],[-.34,"#465655"]]){
            trim(glass,0,y+dy,.074,.90,.61,.022);
            trim("#cebea4",0,y+dy,.115,.044,.62,.04);
          }
          for(const dx of [-.51,.51])trim("#c6b79d",dx,y,.139,.106,1.42,.18);
          for(const dy of [-.70,0,.70])trim("#c6b79d",0,y+dy,.14,1.04,.086,.13);
          trim(stone,0,y+.80,.15,1.34,.15,.25);
          trim(stone,0,y-.79,.19,1.32,.15,.36);
        }
      }
    }
  }

  if(stoke)stoke.build({T,world,mesh,cube,ball,outline,footprints,brickwork,slate,roadGravel});

  const cylinder=new T.CylinderGeometry(1,1,1,12);
  function pedestrian(coat,skin,skirt,hat,phase){
    const group=new T.Group();
    world.add(group);
    mesh(group,ball,skin,0,1.60,0,.089,.117,.093);
    mesh(group,ball,skin,0,1.58,.084,.023,.033,.025);
    mesh(group,cylinder,skin,0,1.47,0,.045,.125,.049);
    mesh(group,cylinder,hat,0,1.70,0,skirt?.14:.121,.028,skirt?.15:.135);
    mesh(group,ball,hat,0,1.752,-.01,.095,skirt?.058:.077,.104);
    mesh(group,ball,coat,0,1.22,0,.167,.285,.106);
    mesh(group,ball,"#c8bdab",0,1.402,.061,.085,.09,.051);
    mesh(group,ball,coat,0,1.05,.055,.113,.22,.062);
    if(skirt)mesh(group,new T.CylinderGeometry(.112,.245,.80,18),coat,0,.58,0,1,1,1);
    else mesh(group,new T.CylinderGeometry(.126,.188,.35,16),coat,0,.91,-.033,1,1,.78);
    const limbs=[-1,1].map(side=>{
      const hip=new T.Group();hip.position.set(side*.084,.83,0);group.add(hip);
      const knee=new T.Group();knee.position.y=-.37;hip.add(knee);
      mesh(hip,ball,"#494443",0,-.18,0,.062,.223,.073);
      mesh(knee,ball,"#494443",0,-.18,0,.053,.217,.056);
      mesh(knee,ball,"#332e2a",0,-.40,.046,.064,.041,.103);
      const shoulder=new T.Group();shoulder.position.set(side*.154,1.36,0);group.add(shoulder);
      shoulder.rotation.z=side*.085;
      mesh(shoulder,ball,coat,side*.019,-.18,0,.055,.225,.058);
      mesh(shoulder,ball,skin,side*.02,-.415,0,.038,.062,.036);
      return {hip,knee,shoulder,side};
    });
    const shadow=mesh(world,ball,"#5c5143",0,.04,0,.24,.008,.32);
    shadow.material=shadow.material.clone();
    shadow.material.transparent=true;shadow.material.opacity=.24;shadow.material.depthWrite=false;
    return {group,limbs,shadow,phase};
  }
  const walkers=[
    pedestrian("#665765","#ad7858",true,"#3d3831",.32),
    pedestrian("#495860","#cca487",false,"#414343",.64),
    pedestrian("#6a5d43","#895b45",false,"#4e4736",1.54),
    pedestrian("#5d6b59","#d0a88f",true,"#554336",1.91)
  ];
  let yaw=.28, pitch=.48, zoom=105, street=false, walkingTime=0, last=performance.now(), frame;
  const keys=new Set();
  const ray=new T.Raycaster();
  const look=new T.Vector3();
  const handoff=$("walk-status");
  let player=null;
  function enter(actor) {
    if(player)return;
    player={actor,x:actor.group.position.x,z:actor.group.position.z,
      yaw:actor.group.rotation.y,pitch:0};
    actor.group.visible=false;
    actor.shadow.visible=false;
    keys.clear();
    $("leave").hidden=false;
    $("take-control").hidden=true;
    $("walk-directions").hidden=false;
    handoff.textContent=matchMedia("(pointer:coarse)").matches
      ?"Hold the arrow buttons to move. Drag to look. Exit walk returns to orbit."
      :"WASD to move. Drag to look if mouse capture is unavailable. Esc or Exit walk returns to orbit.";
    canvas.focus();
    if(canvas.requestPointerLock&&matchMedia("(pointer:fine)").matches){
      try { Promise.resolve(canvas.requestPointerLock()).catch(()=>{}); } catch {}
    }
  }
  function leave() {
    if(!player)return;
    player.actor.group.visible=true;
    player.actor.shadow.visible=true;
    player=null;
    keys.clear();
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    $("leave").hidden=true;
    $("take-control").hidden=false;
    $("walk-directions").hidden=true;
    handoff.textContent="Click a pedestrian to take control, or choose Walk as a pedestrian.";
    selectView(false);
  }
  function canStand(x,z){
    if(stoke ? !stoke.inBounds(x,z) : x < -72 || x > 72 || z < -41 || z > 13)return false;
    const pad=.34;
    for(const points of footprints){
      let inside=false;
      for(let i=0,j=points.length-1;i<points.length;j=i++){
        const [ax,az]=points[j],[bx,bz]=points[i];
        if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
        const dx=bx-ax,dz=bz-az;
        const u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
        if((x-ax-u*dx)**2+(z-az-u*dz)**2<pad*pad)return false;
      }
      if(inside)return false;
    }
    return true;
  }
  function movePlayer(dt){
    const forward=Number(keys.has("w"))-Number(keys.has("s"));
    const sideways=Number(keys.has("d"))-Number(keys.has("a"));
    const step=2.85*dt/(Math.hypot(forward,sideways)||1);
    const {yaw,x,z}=player;
    const dx=(Math.sin(yaw)*forward-Math.cos(yaw)*sideways)*step;
    const dz=(Math.cos(yaw)*forward+Math.sin(yaw)*sideways)*step;
    if(canStand(x+dx,z))player.x+=dx;
    if(canStand(player.x,z+dz))player.z+=dz;
  }
  function pick(e) {
    const bounds=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2),camera);
    let selected=null, nearest=Infinity;
    for(const actor of walkers){
      const center=actor.group.position.clone();center.y+=.9;
      const hit=ray.ray.intersectSphere(new T.Sphere(center,.97),new T.Vector3());
      if(hit&&hit.distanceToSquared(camera.position)<nearest){
        nearest=hit.distanceToSquared(camera.position);selected=actor;
      }
    }
    if(selected)enter(selected);
  }
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let paused=reduced.matches;
  function motion(value) {
    paused=value;
    $("walk").textContent=paused?"Resume people":"Pause people";
    $("walk").setAttribute("aria-pressed",String(paused));
  }
  motion(paused);
  reduced.addEventListener("change",event=>motion(event.matches));
  function draw(now) {
    const dt=Math.min((now-last)/1000,stoke?.16:.05);
    if (!paused) walkingTime+=dt;
    last=now;
    walkers.forEach(({group,limbs,shadow,phase},i)=>{
      const progress=(walkingTime*(.009+i*.0004)+phase)%2;
      const x=progress<=1?progress:2-progress;
      if(player?.actor.group===group)return;
      const beat=walkingTime*9+i*1.4;
      const bob=.018*(1-Math.cos(beat*2));
      if(stoke){
        const spot=stoke.walk(x,i);
        group.position.set(spot[0],.03+bob+stoke.kerbHeight(spot[0],spot[1]),spot[1]);
      } else group.position.set(-64+x*130,.03+bob,(i%2?2:6)-x*5);
      shadow.position.x=group.position.x;
      shadow.position.z=group.position.z;
      group.rotation.y=progress<=1?Math.PI/2:-Math.PI/2;
      const stride=Math.sin(beat);
      group.rotation.z=Math.cos(beat)*.021;
      limbs.forEach(({shoulder,hip,knee,side})=>{
        shoulder.rotation.x=stride*side*.35;
        hip.rotation.x=-stride*side*.36;
        knee.rotation.x=Math.max(0,stride*side)*.51;
      });
    });
    if(player){
      const steps=Math.max(1,Math.ceil(dt/.04));
      for(let step=0;step<steps;step++)movePlayer(dt/steps);
      camera.position.set(player.x,1.66+(stoke?.kerbHeight(player.x,player.z)||0),player.z);
      look.set(Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),Math.cos(player.yaw)*Math.cos(player.pitch));
      camera.lookAt(look.add(camera.position));
      renderer.render(world,camera);
      return;
    }
    const target = stoke ? new T.Vector3(...stoke.views[street?"street":"orbit"].target) : street ? new T.Vector3(0,1.65,-17) : new T.Vector3(-7,1,-11);
    camera.position.set(target.x+Math.sin(yaw)*zoom*Math.cos(pitch),
      target.y+Math.sin(pitch)*zoom,target.z+Math.cos(yaw)*zoom*Math.cos(pitch));
    camera.lookAt(target);
    renderer.render(world,camera);
  }
  function tick(now) {
    draw(now);
    frame=requestAnimationFrame(tick);
  }
  function syncLoop() {
    cancelAnimationFrame(frame);
    if (!document.hidden) { last=performance.now(); frame=requestAnimationFrame(tick); }
  }
  document.addEventListener("visibilitychange",()=>{keys.clear();syncLoop();});
  window.addEventListener("blur",()=>keys.clear());
  document.addEventListener("pointerlockchange",()=>{
    if(player&&document.pointerLockElement!==canvas)leave();
  });
  document.addEventListener("mousemove",e=>{
    if(player&&document.pointerLockElement===canvas) move(e.movementX,e.movementY);
  });
  function selectView(atStreet) {
    street=atStreet;
    pitch=street?.003:.48;
    zoom=street?34:105;
    yaw=street?-.13:.28;
    if(stoke)({pitch,zoom,yaw}=stoke.views[street?"street":"orbit"]);
    $("street").setAttribute("aria-pressed",String(street));
    $("orbit").setAttribute("aria-pressed",String(!street));
  }
  selectView(true);
  function resize() {
    const {clientWidth:width,clientHeight:height}=canvas;
    if (!width||!height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.fov=2*Math.atan(Math.tan(42*Math.PI/360)/Math.min(1,camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();
  }
  const changeZoom = factor => { zoom=Math.max(12,Math.min(180,zoom*factor)); };
  function move(dx,dy) {
    if(player){
      player.yaw-=dx*.003;
      player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-dy*.003));
      return;
    }
    yaw-=dx*.009;
    pitch=Math.max(-.012,Math.min(1.17,pitch+dy*.007));
  }
  let drag=null;
  canvas.addEventListener("pointerdown",e=>{
    if (drag) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,total:0};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if (e.pointerId!==drag?.id) return;
    if(document.pointerLockElement===canvas)return;
    drag.total+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
    if(player||drag.total>3)move(e.clientX-drag.x,e.clientY-drag.y);
    drag.x=e.clientX;
    drag.y=e.clientY;
  });
  canvas.addEventListener("pointerup",e=>{if(!player&&drag?.id===e.pointerId&&drag.total<=3)pick(e);});
  canvas.addEventListener("lostpointercapture",()=>{drag=null;});
  canvas.addEventListener("keydown",e=>{
    const direction={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(direction){e.preventDefault();move(...direction);}
  });
  $("near").onclick=()=>changeZoom(.8);
  $("far").onclick=()=>changeZoom(1.25);
  $("street").onclick=()=>{leave();selectView(true);};
  $("orbit").onclick=()=>{leave();selectView(false);};
  $("take-control").onclick=()=>{
    const closest=walkers.reduce((a,b)=>a.group.position.distanceToSquared(camera.position)<
      b.group.position.distanceToSquared(camera.position)?a:b);
    enter(closest);
  };
  $("leave").onclick=leave;
  document.addEventListener("keydown",e=>{
    if(!player||e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(key==="escape"){leave();return;}
    if(["w","a","s","d"].includes(key)){e.preventDefault();keys.add(key);}
  });
  document.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  for(const button of $("walk-directions").querySelectorAll("button")){
    const key=button.dataset.key;
    button.addEventListener("pointerdown",e=>{
      if(!player)return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      keys.add(key);
    });
    button.addEventListener("lostpointercapture",()=>keys.delete(key));
  }
  $("walk").onclick=()=>motion(!paused);
  canvas.hidden=false;
  $("controls").hidden=false;
  $("unavailable").hidden=true;
  new ResizeObserver(resize).observe(canvas);
  resize();
  syncLoop();
})();
