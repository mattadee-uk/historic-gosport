(() => {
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

  const world = new T.Scene();
  world.background = new T.Color("#e7ddbf");
  world.fog = new T.FogExp2("#e7ddbf", 0.004);
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 500);
  world.add(new T.HemisphereLight("#fff1d7", "#827766", 2.2));
  const sun = new T.DirectionalLight("#ffdc9e", 2.4);
  sun.position.set(-40, 65, 28);
  world.add(sun);
  const materials = new Map();
  function material(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color }));
    return materials.get(color);
  }
  const cube = new T.BoxGeometry(1, 1, 1);
  const ball = new T.SphereGeometry(1, 12, 8);
  function mesh(parent, geometry, color, x, y, z, width, height, depth) {
    const part = new T.Mesh(geometry, material(color));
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
    const surface = new T.Mesh(geometry, material(color));
    world.add(surface);
    return surface;
  }

  mesh(world,cube,"#b4a486",0,-.59,-14,157,1,59);
  const survey = {
    catalogue: "1867–1881",
    features: BuryRoadScene.traces
  };
  for (const [i, feature] of survey.features.entries()) {
    const points = feature.pixels.map(metres);
    if (feature.kind === "street") {
      outline(points, .025, "#b4926e");
      continue;
    }
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs);
    const front = Math.max(...zs), rear = Math.min(...zs), width = right-left;
    const brick = ["#975f46","#ab6b4d","#915746"][i-1];
    outline(points, 5.7, brick);
    const roof = outline(points, .25, "#4e504d");
    roof.position.y = 5.7;
    const ridge = new T.Shape();
    ridge.moveTo(-1,0);ridge.lineTo(0,1);ridge.lineTo(1,0);ridge.closePath();
    const roofSection = new T.ExtrudeGeometry(ridge,{depth:1,bevelEnabled:false});
    roofSection.rotateY(Math.PI/2);
    mesh(world,roofSection,"#53534e",left+.2,5.9,(front+rear)/2,width-.4,2.1,(front-rear)*.36);
    mesh(world,cube,brick,left+width*.28,7.55,(front+rear)/2,.75,2.6,.95);
    for (const fraction of [.24,.50,.76]) {
      const x=left+width*fraction;
      const windowWall = points.reduce((closest,[px,pz],j)=>{
        const [qx,qz]=points[(j+1)%points.length];
        if ((x-px)*(x-qx)>0 || px===qx) return closest;
        return Math.max(closest,pz+(qz-pz)*(x-px)/(qx-px));
      },rear);
      for (const y of [1.85,4.05]) {
        const door = y<2 && fraction===.50;
        mesh(world,cube,"#d7c5a3",x,y,windowWall+.045,door?1.3:1.16,door?2.4:1.55,.13);
        mesh(world,cube,door?"#354b42":"#40565a",x,y,windowWall+.12,door?1.04:.93,door?2.18:1.33,.06);
        if (!door) {
          mesh(world,cube,"#d7c5a3",x,y,windowWall+.17,.075,1.4,.05);
          mesh(world,cube,"#d7c5a3",x,y,windowWall+.17,1,.075,.05);
        }
      }
    }
  }

  function pedestrian(coat, skin, skirt) {
    const group = new T.Group();
    world.add(group);
    mesh(group,ball,skin,0,1.6,0,.105,.135,.105);
    mesh(group,cube,"#453529",0,1.72,0,.25,.04,.26);
    mesh(group,ball,coat,0,1.18,0,.21,.32,.13);
    if (skirt) mesh(group,new T.CylinderGeometry(.13,.28,.65,10),coat,0,.66,0,1,1,1);
    const limbs = [-1,1].map(side => {
      const leg = mesh(group,cube,"#3f3931",side*.085,.43,0,.105,.73,.105);
      const arm = mesh(group,cube,coat,side*.22,1.13,0,.105,.46,.12);
      return {leg,arm,side};
    });
    return {group,limbs};
  }
  const walkers = [pedestrian("#654a5a","#a97558",true),pedestrian("#475b65","#ce9b77",false),
    pedestrian("#706347","#8b5e46",false),pedestrian("#55705b","#dab393",true)];
  let yaw=.28, pitch=.48, zoom=105, street=false, walkingTime=0, last=performance.now(), frame;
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
    if (!paused) walkingTime+=Math.min((now-last)/1000,.05);
    last=now;
    walkers.forEach(({group,limbs},i)=>{
      const progress=(walkingTime*.006+i*.263)%2;
      const x=progress<=1?progress:2-progress;
      group.position.set(-64+x*130,.03,(i%2?2:6)-x*5);
      group.rotation.y=progress<=1?Math.PI/2:-Math.PI/2;
      const stride=paused?0:Math.sin(walkingTime*7+i);
      limbs.forEach(({arm,leg,side})=>{
        arm.rotation.x=stride*side*.34;leg.rotation.x=-stride*side*.28;
      });
    });
    const target = street ? new T.Vector3(0,1.65,-17) : new T.Vector3(-7,1,-11);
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
  document.addEventListener("visibilitychange",syncLoop);
  function selectView(atStreet) {
    street=atStreet;
    pitch=street?.003:.48;
    zoom=street?34:105;
    yaw=street?-.13:.28;
    $("street").setAttribute("aria-pressed",String(street));
    $("orbit").setAttribute("aria-pressed",String(!street));
  }
  selectView(false);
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
    yaw-=dx*.009;
    pitch=Math.max(-.012,Math.min(1.17,pitch+dy*.007));
  }
  let drag=null;
  canvas.addEventListener("pointerdown",e=>{
    if (drag) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if (e.pointerId!==drag?.id) return;
    move(e.clientX-drag.x,e.clientY-drag.y);
    drag.x=e.clientX;
    drag.y=e.clientY;
  });
  canvas.addEventListener("lostpointercapture",()=>{drag=null;});
  canvas.addEventListener("keydown",e=>{
    const direction={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(direction){e.preventDefault();move(...direction);}
  });
  $("near").onclick=()=>changeZoom(.8);
  $("far").onclick=()=>changeZoom(1.25);
  $("street").onclick=()=>selectView(true);
  $("orbit").onclick=()=>selectView(false);
  $("walk").onclick=()=>motion(!paused);
  canvas.hidden=false;
  $("controls").hidden=false;
  $("unavailable").hidden=true;
  new ResizeObserver(resize).observe(canvas);
  resize();
  syncLoop();
})();
