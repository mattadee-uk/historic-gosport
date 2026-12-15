/* Interpretive geometry based on the Gosport Railway Society images and heritage plans.
   Local coordinates: metres, x longitudinal, y up, z across. */
(() => {
  const T=window.THREE;
  const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.86,...opts});
  const stone=mat(0xe2cba1), pale=mat(0xf0dfb5), tan=mat(0xbd9b6c), brick=mat(0x9d6951), gray=mat(0x74726b), slate=mat(0x404d51), timber=mat(0x5c4231), rail=mat(0x5c6266,{metalness:.45}), iron=mat(0x304744), dark=mat(0x293639), glass=mat(0x9bc8cc,{side:T.DoubleSide,transparent:true,opacity:.58,depthWrite:false}), wood=mat(0xa38766);
  const geom=new Map();
  function put(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;}
  function box(g,x,y,z,l,h,w,m){const k=[l,h,w].join('/');if(!geom.has(k))geom.set(k,new T.BoxGeometry(l,h,w));return put(g,geom.get(k),m,x,y,z);}
  function cyl(g,x,y,z,rt,rb,h,m){const k=[rt,rb,h,"c"].join('/');if(!geom.has(k))geom.set(k,new T.CylinderGeometry(rt,rb,h,10));return put(g,geom.get(k),m,x,y,z);}
  function bar(g,a,b,w,h,m){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),c=q.clone().add(p).multiplyScalar(.5),o=box(g,...c.toArray(),w,d.length(),h,m);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
  function poly(g,p,m){const v=[];for(let i=1;i<p.length-1;i++)v.push(...p[0],...p[i],...p[i+1]);const a=new T.BufferGeometry();a.setAttribute("position",new T.Float32BufferAttribute(v,3));a.computeVertexNormals();const o=put(g,a,m);return o;}
  slate.side=T.DoubleSide; timber.side=T.DoubleSide; pale.side=T.DoubleSide;
  function roof(g,x,z,l,w,y,r,m=slate){const a=x-l/2,b=x+l/2,c=z-w/2,d=z+w/2;poly(g,[[a,y,c],[b,y,c],[b,y+r,z],[a,y+r,z]],m);poly(g,[[a,y+r,z],[b,y+r,z],[b,y,d],[a,y,d]],m);bar(g,[a,y+r,z],[b,y+r,z],.15,.15,m);}
  function arch(g,x,y,z,w,h,d,trim,fill=null,rot=0){
    const o=new T.Group(); o.position.set(x,y,z);o.rotation.y=rot;g.add(o);
    const r=w/2, stem=h-r, s=new T.Shape();
    s.moveTo(-r-d,0);s.lineTo(-r-d,stem);s.absarc(0,stem,r+d,Math.PI,0,true);s.lineTo(r+d,0);s.lineTo(r,0);s.lineTo(r,stem);s.absarc(0,stem,r,0,Math.PI,false);s.lineTo(-r,0);s.closePath();
    put(o,new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false,curveSegments:10}),trim);
    if(fill){const f=new T.Shape();f.moveTo(-r,0);f.lineTo(-r,stem);f.absarc(0,stem,r,Math.PI,0,true);f.lineTo(r,0);f.closePath();put(o,new T.ShapeGeometry(f,10),fill,0,0,.03);}
    return o;
  }
  function sash(g,x,y,z,w,h,m=pale){box(g,x,y,z,w,h,.13,dark);box(g,x,y,z+.07,.08,h,.06,m);box(g,x,y,z+.07,w,.075,.06,m);box(g,x,y-h/2,z+.07,w+.18,.12,.23,m);}
  function chimney(g,x,z,y,m=brick){box(g,x,y+.62,z,.84,1.24,.65,m);box(g,x,y+1.22,z,1.02,.22,.84,stone);for(const a of [-.2,.2])cyl(g,x+a,y+1.48,z,.13,.17,.38,tan);}
  function sleepers(g,points,step=.7){const ps=[];for(let j=0;j<points.length-1;j++){const a=points[j],b=points[j+1],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);for(let i=0;i<n;i+=step)ps.push([a[0]+i*dx/n,a[1]+i*dz/n,-Math.atan2(dz,dx)]);}
    const mesh=new T.InstancedMesh(new T.BoxGeometry(.23,.14,2.24),timber,ps.length),o=new T.Object3D();ps.forEach(([x,z,a],i)=>{o.position.set(x,.08,z);o.rotation.y=a;o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});g.add(mesh);
    for(let j=0;j<points.length-1;j++){const a=points[j],b=points[j+1],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const d of [-.718,.718])bar(g,[a[0]-d*Math.sin(ang),.18,a[1]+d*Math.cos(ang)],[b[0]-d*Math.sin(ang),.18,b[1]+d*Math.cos(ang)],.075,.09,rail);}
  }
  function main(){
    const g=new T.Group();
    box(g,-3,-.17,0,82,.34,33,gray); // base top at rail datum, not covering sleepers
    for(const z of [-7,-3,2,7])sleepers(g,[[-49,z],[30,z]]);
    for(const [z,w] of [[11,5],[-11,5]]){box(g,-7,.44,z,74,.88,w,brick);box(g,-7,.94,z,74,.14,w+.15,stone);}
    // The long low south-facing Tuscan entrance arcade has fourteen openings.
    box(g,0,2.55,10.8,57,4.7,4.5,stone);
    box(g,0,.18,15.3,55,.36,5.2,pale);
    for(let i=0;i<=14;i++){
      const x=(i-7)*3.28;
      box(g,x,.36,16.6,.94,.24,.94,tan);
      // Layered Tuscan column bases and capitals; the profiles are interpretive.
      cyl(g,x,.55,16.6,.38,.41,.14,stone);cyl(g,x,.67,16.6,.35,.38,.10,pale);
      cyl(g,x,2.31,16.6,.26,.35,3.8,pale);
      cyl(g,x,4.12,16.6,.30,.27,.12,pale);cyl(g,x,4.21,16.6,.43,.32,.24,stone);
      box(g,x,4.39,16.6,.92,.21,.92,pale);
      if(i<14)sash(g,x+1.64,2.55,13.08,1.15,2.02);
    }
    box(g,0,4.63,15.08,56,.35,4.9,stone);
    box(g,0,4.91,15.08,56.6,.22,5.15,pale);
    box(g,0,5.1,16.65,56,.2,.73,tan);
    box(g,0,4.84,17.58,56.4,.13,.18,tan);
    box(g,0,5.15,17.63,56.3,.09,.17,pale);
    for(const x of [-27,27]){
      box(g,x,2.66,13.64,8.3,5.32,8.2,stone);
      box(g,x,5.23,13.64,8.75,.34,8.66,pale);
      box(g,x,5.55,13.64,8.25,.32,8.18,tan);
      for(const d of [-2.47,0,2.47]){arch(g,x+d,.72,17.75,1.5,3.45,.19,pale,dark);arch(g,x+4.17,.72,13.64+d,1.5,3.45,.19,pale,dark,Math.PI/2);}
      for(const d of [-3.75,-1.23,1.23,3.75]){box(g,x+d,2.73,17.79,.23,4.82,.33,pale);box(g,x+4.18,2.73,13.64+d,.33,4.82,.23,pale);}
      // Architectural trim stays within the documented three-arch pavilions.
      box(g,x,.38,17.79,8.33,.27,.17,tan);box(g,x,4.72,17.80,8.37,.14,.18,tan);
      for(const d of [-2.47,0,2.47]){box(g,x+d,1.14,17.94,1.38,.09,.12,tan);box(g,x+d,2.21,17.91,.063,2.38,.075,tan);box(g,x+d,2.86,17.91,1.32,.068,.075,tan);}
      roof(g,x,13.64,7.85,7.9,5.51,.8);
      chimney(g,x,13.64,5.6,tan);
    }
    // Opposite goods-platform wing and the pre-1941 train shed.
    box(g,0,2.59,-11.2,57,5.18,5.35,brick);box(g,0,4.94,-11.2,57.3,.26,5.6,stone);
    roof(g,0,-11.2,57.65,5.85,5.08,1.05);
    for(let i=0;i<13;i++)arch(g,(i-6)*4.18,.64,-8.49,1.45,3.28,.17,stone,dark);
    for(const z of [-4.9,4.9]){
      roof(g,-.8,z,58.5,10.15,5.53,1.62);
      for(const x of [-29.95,28.35])poly(g,[[x,5.48,z-5.08],[x,5.48,z+5.08],[x,7.15,z]],timber);
      for(const x of [-28,-20,-12,-4,4,12,20,28]){
        bar(g,[x,5.45,z-4.8],[x,7.04,z],.13,.15,iron);bar(g,[x,7.04,z],[x,5.45,z+4.8],.13,.15,iron);
        bar(g,[x,5.45,z-4.8],[x,5.45,z+4.8],.14,.14,iron);
      }
      for(const dz of [-.72,.72]){
        let z0=z+dz,z1=z+dz*2.1;
        for(let x=-25;x<26;x+=5)poly(g,[[x,7.17-Math.abs(dz)*.32,z0],[x+4.45,7.17-Math.abs(dz)*.32,z0],[x+4.45,7.17-Math.abs(dz*2.1)*.32,z1],[x,7.17-Math.abs(dz*2.1)*.32,z1]],glass);
      }
    }
    for(let x=-28;x<=28;x+=7){cyl(g,x,2.83,0,.14,.19,5.66,iron);box(g,x,.19,0,.56,.37,.56,stone);}
    for(const x of [-19,2,19])chimney(g,x,10.8,4.8);
    return g;
  }
  // The outline is reconstructed from the 1887 plan; canopy extent is interpretive.
  const path=[[-76,-12],[-55,-10],[-35,-5],[-15,2],[7,10],[28,19],[48,29],[65,41],[80,50]];
  function strip(g,a,b,z0,z1,y,m){poly(g,[[a[0],y,a[1]+z0],[b[0],y,b[1]+z0],[b[0],y,b[1]+z1],[a[0],y,a[1]+z1]],m);}
  gray.side=T.DoubleSide;stone.side=T.DoubleSide;brick.side=T.DoubleSide;
  function royal(){
    const g=new T.Group();
    sleepers(g,path,.75);
    for(let j=0;j<path.length-1;j++){
      const a=path[j],b=path[j+1];
      for(const off of [-5.45,-1.36])poly(g,[[a[0],0,a[1]+off],[b[0],0,b[1]+off],[b[0],.88,b[1]+off],[a[0],.88,a[1]+off]],brick);
      strip(g,a,b,-5.45,-1.34,.88,gray);
      strip(g,a,b,-1.65,-1.33,.91,stone);
    }
    const segs=[];
    for(let x=-55;x<=28;x+=3.95){const j=path.findIndex((p,i)=>i<path.length-1&&p[0]<=x&&path[i+1][0]>=x);const a=path[j],b=path[j+1]; segs.push([x,a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]),-Math.atan2(b[1]-a[1],b[0]-a[0])]);}
    for(let i=0;i<segs.length;i++){
      const [x,z,ang]=segs[i],q=new T.Group();q.position.set(x,.88,z);q.rotation.y=ang;g.add(q);
      cyl(q,0,1.78,1.63,.085,.11,3.56,pale);cyl(q,0,.19,1.63,.13,.22,.38,iron);cyl(q,0,3.47,1.63,.15,.09,.24,pale);
      bar(q,[0,3.32,1.63],[0,3.95,.58],.11,.11,iron);bar(q,[0,3.6,1.63],[0,4.24,-1.35],.11,.11,iron);bar(q,[0,4.24,-1.35],[0,3.44,-5.1],.11,.11,iron);
      if(i===segs.length-1)continue;
      const b=segs[i+1];
      poly(g,[[x,4.48,z+1.78],[b[0],4.48,b[1]+1.78],[b[0],5.14,b[1]-1.35],[x,5.14,z-1.35]],glass);
      poly(g,[[x,5.14,z-1.35],[b[0],5.14,b[1]-1.35],[b[0],4.35,b[1]-5.27],[x,4.35,z-5.27]],glass);
      bar(g,[x,4.48,z+1.78],[b[0],4.48,b[1]+1.78],.24,.22,stone);
      bar(g,[x,5.15,z-1.35],[b[0],5.15,b[1]-1.35],.13,.13,iron);
      bar(g,[x,4.35,z-5.27],[b[0],4.35,b[1]-5.27],.19,.17,iron);
      // Glazing divisions convey the photographed canopy construction;
      // exact bar count/pattern is illustrative.
      for(const t of [0,.5]){
        const xx=x+(b[0]-x)*t,zz=z+(b[1]-z)*t;
        bar(g,[xx,4.49,zz+1.78],[xx,5.15,zz-1.35],.07,.07,iron);
        bar(g,[xx,5.15,zz-1.35],[xx,4.36,zz-5.27],.07,.07,iron);
      }
      // The photo shows repeated framed arched lights and a rusticated waiting-room doorway.
      box(q,1.97,1.68,-5.45,3.95,3.36,.37,stone);
      if(i===9||i===10){
        box(q,1.97,1.36,-5.2,1.35,2.73,.11,dark);
        for(const dx of [-.88,.88])for(let k=0;k<6;k++)box(q,1.97+dx,.23+k*.45,-5.2,.33,.41,.21,tan);
        box(q,1.97,2.88,-5.19,2.2,.25,.34,pale);
      }else arch(q,1.97,.78,-5.19,1.19,2.04,.14,tan,dark);
    }
    const r=new T.Group();r.position.set(-15,0,-7.45);r.rotation.y=-.33;g.add(r);
    box(r,0,2.2,-1.9,16,4.4,6.2,brick);roof(r,0,-1.9,16.5,6.7,4.4,1.07);box(r,0,4.38,-1.9,16.45,.26,6.45,pale);
    for(const x of [-5.8,-3,3,5.8])sash(r,x,2.44,-5.03,1.05,1.64);
    chimney(r,-6,-2,4.5);chimney(r,5.9,-2,4.5);
    return g;
  }
  function landing(){
    const g=new T.Group();
    // Quayside landing with an outer head and lower pontoon. Extents inferred.
    box(g,0,.63,0,35,1.26,4.25,timber);box(g,-16.4,.63,0,5.6,1.26,18,wood);
    box(g,-21,.31,0,5.1,.62,18.7,timber);box(g,-21,.66,0,5.1,.09,18.74,wood);
    for(let x=-16;x<=17;x+=2.7){
      for(const z of [-1.95,1.95]){cyl(g,x,.63,z,.18,.22,2.6,timber);cyl(g,x,1.78,z,.095,.095,1.02,iron);}
      box(g,x,1.29,0,.055,.03,4.25,timber);
    }
    for(const z of [-1.95,1.95]){
      bar(g,[-13.7,2.19,z],[17.1,2.19,z],.08,.08,iron);bar(g,[-13.7,1.76,z],[17.1,1.76,z],.07,.07,iron);
      for(let x=-11;x<15;x+=5.4)bar(g,[x,.2,z],[x+2.7,1.18,z],.135,.15,timber);
    }
    for(let z=-8;z<=8;z+=2.6){cyl(g,-16.4,.45,z,.21,.23,2.3,timber);cyl(g,-20.7,.69,z,.17,.21,1.28,iron);}
    for(let i=0;i<5;i++)box(g,-17.6-i*.53,1.19-i*.12,0,.57,.17,2.15,wood);
    return g;
  }
  window.flagshipModels={main,royal,landing};
})();
