/* PS Duchess of Albany, representational late-Victorian reconstruction.
   Registered hull about 170.5 x 22 ft (52 x 6.7m), excludes projecting paddle boxes.
   Sources: 1889 Scott & Co. builder's model (Easy Live Auction maritime lot
   cd4a3c5bad5726475b960aa8a6a28570); Kingswear Castle Trust's archival vessel photo.
   Deck, funnel height, fittings, colours and underwater hull are interpretive,
   not engineering drawings; no specific call or berth at Stokes Bay is asserted. */
(() => {
  const T=window.THREE;
  const m=(color,other={})=>new T.MeshStandardMaterial({color,roughness:.84,...other});
  const black=m(0x252d2b), bottom=m(0x673c35), cream=m(0xe2d6b5), ivory=m(0xece2c6), timber=m(0xa78a62), wood=m(0x694a38), iron=m(0x3e4b48), brass=m(0xa48646), glazing=m(0x53716d), rope=m(0x978667), red=m(0x844436);
  const geom=new Map();
  function mesh(g,geo,mat,x=0,y=0,z=0){const a=new T.Mesh(geo,mat);a.position.set(x,y,z);g.add(a);return a;}
  function box(g,x,y,z,l,h,w,mat){const k=[l,h,w].join();if(!geom.has(k))geom.set(k,new T.BoxGeometry(l,h,w));return mesh(g,geom.get(k),mat,x,y,z);}
  function cyl(g,x,y,z,top,bot,h,mat){const k=[top,bot,h,'c'].join();if(!geom.has(k))geom.set(k,new T.CylinderGeometry(top,bot,h,13));return mesh(g,geom.get(k),mat,x,y,z);}
  function bar(g,a,b,r,mat,w=r){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),c=q.clone().add(p).multiplyScalar(.5);const ob=box(g,c.x,c.y,c.z,r,d.length(),w,mat);ob.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return ob;}
  function tris(g,verts,mat){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));geo.computeVertexNormals();mesh(g,geo,mat);}
  function hull(g,ribs,deck=timber){
    // Sections are [length coordinate, half-beam, sheer]; stations taper to
    // the stem and the rounded counter stern, with section levels below deck.
    const rim=ribs.map(([x,z,y])=>[x,y,z]);
    const above=[],below=[],planks=[];
    for(let i=0;i<rim.length-1;i++){
      const p=rim[i],q=rim[i+1];
      planks.push([p[0],p[1],-p[2]],[p[0],p[1],p[2]],[q[0],q[1],q[2]],[p[0],p[1],-p[2]],[q[0],q[1],q[2]],[q[0],q[1],-q[2]]);
      for(const sign of [-1,1]){
        const levels=[[1,1],[.94,0],[.71,-.68],[.11,-1.28]], points=([x,y,z])=>levels.map(([r,h],j)=>[j===3?x*.94:x,j===0?y:h,sign*z*r]);
        const a=points(p),b=points(q);
        for(let j=0;j<3;j++){const v=j===0?above:below;const pair=sign>0?[a[j],a[j+1],b[j+1],a[j],b[j+1],b[j]]:[a[j],b[j+1],a[j+1],a[j],b[j],b[j+1]];v.push(...pair);}
        bar(g,[p[0],p[1]+.014,p[2]*sign],[q[0],q[1]+.014,q[2]*sign],.24,black,.19);
      }
    }
    tris(g,above,black);tris(g,below,bottom);tris(g,planks,deck);
  }
  function paddle(g,sign){
    const z=sign*3.89, y=1.36;
    // Semi-circular upper wheel casing with radial trim over a deep drum.
    const out=new T.Group();out.position.set(-.65,y,z);g.add(out);
    const s=new T.Shape(),r=2.75;
    s.moveTo(-r,0);s.absarc(0,0,r,Math.PI,0,true);s.lineTo(r,-.62);s.lineTo(-r,-.62);s.closePath();
    mesh(out,new T.ExtrudeGeometry(s,{depth:1.12,bevelEnabled:false,curveSegments:22}),black,0,0,-.56);
    const w=cyl(out,0,-.29,0,2.25,2.25,1.04,red);w.rotation.x=Math.PI/2;
    const side=sign*.578;
    for(let i=0;i<=20;i++){
      const a=i*Math.PI/20, x=Math.cos(a), y=Math.sin(a);
      bar(out,[2.53*x,2.53*y,side],[2.6*Math.cos(a+Math.PI/20),2.6*Math.sin(a+Math.PI/20),side],.047,brass,.04);
      if(i%2===0)bar(out,[1.42*x,1.42*y,side],[2.38*x,2.38*y,side],.062,tan(),.055);
    }
    box(out,0,.34,side,4.91,.19,.06,brass);
    box(out,0,.74,side,2.94,.34,.071,cream);
    box(g,-.65,1.16,z,6.25,.24,1.54,black);
  }
  function tan(){return brass;}
  function boat(g,x,z){
    const y=3.14,L=5.1;
    const shape=new T.Shape();shape.moveTo(-L/2,0);shape.quadraticCurveTo(-1.5,-.75,.15,-.71);shape.quadraticCurveTo(1.6,-.68,L/2,0);shape.quadraticCurveTo(1.8,.7,.05,.71);shape.quadraticCurveTo(-1.7,.8,-L/2,0);
    const ob=mesh(g,new T.ExtrudeGeometry(shape,{depth:.46,bevelEnabled:true,bevelSegments:1,bevelSize:.07,bevelThickness:.06,curveSegments:8}),ivory,x,y,z);ob.rotation.x=Math.PI/2;
    for(let i=-2;i<=2;i++)box(g,x+i*.64,y+.08,z,.15,.11,1.16,wood);
    for(const dx of [-2.2,2.2]){
      const s=Math.sign(z);
      bar(g,[x+dx,1.58,s*2.51],[x+dx,4.36,s*2.76],.14,iron);
      bar(g,[x+dx,4.36,s*2.76],[x+dx,4.07,z],.14,iron);
      bar(g,[x+dx,4.07,z],[x+dx,y+.1,z],.045,rope);
    }
  }
  function duchess(){
    const g=new T.Group();
    const ribs=[[-26,.16,1.6],[-25,.99,1.51],[-22,2.17,1.4],[-18,2.87,1.34],[-13,3.18,1.29],[-7,3.34,1.26],[0,3.35,1.23],[8,3.19,1.27],[15,2.63,1.35],[20,1.84,1.44],[24,.76,1.63],[26,.035,1.86]];
    hull(g,ribs);
    for(const s of [-1,1]){
      paddle(g,s);boat(g,-8.25,s*2.13);
      // Fine open deck railings; off-white cabin surrounds dark glazing.
      for(let i=0;i<ribs.length-1;i++){
        const a=ribs[i],b=ribs[i+1],z=s*a[1]*.973,f=s*b[1]*.973;
        if(Math.abs(a[0])<6||a[1]<.55)continue;
        bar(g,[a[0],a[2]+.98,z],[b[0],b[2]+.98,f],.069,ivory,.069);
        bar(g,[a[0],a[2]+.53,z],[b[0],b[2]+.53,f],.051,iron,.051);
        for(const t of [0,.5])cyl(g,a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t+.48,z+(f-z)*t,.042,.052,.96,ivory);
      }
      for(let x=-15.2;x<.5;x+=1.35){
        box(g,x,2.43,s*2.265,1.04,.82,.06,glazing);box(g,x,2.43,s*2.306,.059,.82,.035,pale());
      }
      for(let x=11;x<17;x+=1.55)box(g,x,1.94,s*1.24,1.09,.41,.076,glazing);
    }
    // Glazed aft saloon, its upper seating deck, and bridge forward of funnel.
    box(g,-7.35,2.21,0,17.35,1.9,4.47,cream);
    box(g,-7.35,3.22,0,17.7,.24,4.73,ivory);
    box(g,-7.35,3.37,0,17.4,.08,4.5,timber);
    for(const z of [-1.56,1.56]){
      box(g,-7.68,3.64,z,9.15,.21,.42,wood);box(g,-7.68,3.84,z,.051,.36,.41,wood);
      bar(g,[-14,4.13,z*1.46],[.65,4.13,z*1.46],.066,ivory);
      for(let x=-14;x<1;x+=2.2)cyl(g,x,3.73,z*1.46,.047,.047,.84,ivory);
    }
    box(g,13.53,1.77,0,8.3,.99,2.45,cream);box(g,13.53,2.28,0,8.56,.19,2.62,ivory);
    box(g,4.4,3.78,0,3.55,.22,5.94,timber);
    for(const z of [-2.51,2.51]){
      bar(g,[3,3.72,z],[3,1.22,z*.91],.12,iron);bar(g,[5.7,3.72,z],[5.7,1.22,z*.91],.12,iron);
      bar(g,[2.85,4.79,z],[6,4.79,z],.075,ivory);
      bar(g,[2.85,4.34,z],[6,4.34,z],.057,iron);
      cyl(g,3,4.25,z,.048,.057,.96,ivory);cyl(g,5.8,4.25,z,.048,.057,.96,ivory);
    }
    box(g,6.02,4.27,0,.13,.76,5.43,ivory);
    cyl(g,4.75,4.16,0,.091,.12,.71,brass);
    const wheel=new T.TorusGeometry(.26,.032,6,18);mesh(g,wheel,wood,4.68,4.48,0).rotation.y=Math.PI/2;
    cyl(g,5.2,4.23,.44,.088,.11,.84,brass);
    const funnel=new T.Group();funnel.position.set(.85,2.89,0);funnel.rotation.z=.064;g.add(funnel);
    cyl(funnel,0,.26,0,.57,.75,.52,iron);cyl(funnel,0,2.47,0,.49,.6,4.25,cream);cyl(funnel,0,4.91,0,.58,.5,.75,black);cyl(funnel,0,5.32,0,.615,.615,.13,black);
    for(const s of [-1,1]){bar(g,[.58,7.15,0],[-3,3.3,s*2.08],.041,rope);bar(g,[.58,7.15,0],[4,2.25,s*2.08],.041,rope);}
    // Fore and aft flagstaffs are schematic rather than decorative rigging.
    for(const [x,h,z] of [[17,9.8,0],[-21,6.3,0]]){
      bar(g,[x,1.37,z],[x-.72,h,z],.14,wood);
      cyl(g,x-.72,h,0,.096,.12,.18,brass);
      for(const s of [-1,1])bar(g,[x-.68,h-.97,0],[x-3,1.4,s*1.6],.034,rope);
    }
    for(const [x,z] of [[-23.4,-.52],[-23.4,.52],[22.7,-.51],[22.7,.51]]){
      cyl(g,x,1.73,z,.115,.158,.51,black);cyl(g,x,1.99,z,.179,.179,.12,iron);
    }
    box(g,21.8,1.84,0,1.1,.53,1.18,iron);
    cyl(g,21.8,2.13,0,.3,.23,.42,brass);
    return g;
  }
  function pale(){return ivory;}
  window.steamerModels={duchess};
})();
