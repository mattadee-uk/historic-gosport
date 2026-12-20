// Original procedural interpretation of the circa-1927 photograph.
// Local coordinates follow Stoke Road at Queen's Road, near 50.7938, -1.1338.
// Frontage widths are estimates from perspective, not survey dimensions.
window.StokeRoadStreet={
  views:{
    street:{target:[4,3.0,-8],pitch:-.045,zoom:29,yaw:.73},
    orbit:{target:[-12,1,-6],pitch:.54,zoom:68,yaw:.36}
  },
  inBounds:(x,z)=>x>=-46&&x<=23&&z>=-7.55&&z<=10.5,
  kerbHeight:(x,z)=>z<-4.95?.14:0,
  walk:(x,i)=>[-36+x*53,i%2?-5.65:-6.8],
  build({T,world,mesh,cube,ball,outline,footprints,brickwork,slate,roadGravel}){
    const face=-8;
    const stone="#b7aa89", trim="#d5c9a9";
    const solid=(color,x,y,z,w,h,d)=>mesh(world,cube,color,x,y,z,w,h,d);
    const slab=(color,x0,x1,z0,z1,y)=>{
      const surface=outline([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],.13,color);
      surface.position.y=y;
      return surface;
    };
    slab(roadGravel,-48,25,-5.0,13,-.14);
    slab("#a79f8e",-48,25,-8,-5,-.005);
    for(let x=-47.5;x<25;x+=1.06){
      solid("#b3a994",x,.075,-4.95,1.04,.15,.18).receiveShadow=true;
      solid("#827c6e",x,.126,-6.92,.016,.01,1.1);
    }

    function facade(x,w,h,color,depth){
      const back=face-depth;
      const polygon=[[x,face],[x+w,face],[x+w,back],[x,back]];
      footprints.push(polygon);
      return outline(polygon,h,color);
    }
    function letter(text,x,y,w,h,ink,background){
      const c=document.createElement("canvas");c.width=640;c.height=150;
      const g=c.getContext("2d");g.fillStyle=background;g.fillRect(0,0,c.width,c.height);
      g.fillStyle=ink;g.textAlign="center";g.textBaseline="middle";
      g.font='bold 88px Georgia';g.fillText(text,320,76,600);
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
      const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.9}));
      board.position.set(x,y,face+.57);world.add(board);
    }
    function arch(x,y,z,r,thickness,material){
      for(let i=0;i<23;i++){
        const t=(i+.5)*Math.PI/23;
        const block=solid(i%3===0?trim:material,x+Math.cos(t)*r,y+Math.sin(t)*r,z,
          r*Math.PI/23*.97,thickness,.44);
        block.rotation.z=t-Math.PI/2;
      }
    }

    // Olympia, including its stepped parapet, columns and recessed dark entrance.
    facade(5.6,18.4,6.45,brickwork[1],7.5);
    for(const x of [6.0,10.1,19.8,23.55]){
      solid(stone,x,3.4,face+.23,.62,6.8,.52).castShadow=true;
      solid(trim,x,.21,face+.26,.83,.4,.59);
      solid(trim,x,6.58,face+.30,.83,.2,.63);
    }
    solid(stone,14.8,6.86,face+.2,18.4,.55,.44);
    solid(trim,14.8,7.17,face+.18,18.6,.16,.50);
    for(const x of [10.1,14.9,19.8])solid(stone,x,7.5,face+.11,.64,.89,.31);
    solid("#272b29",14.95,1.45,face+.08,6.25,2.9,.08);
    for(let x=12;x<18.1;x+=.72)solid("#4c4a40",x,1.46,face+.13,.043,2.83,.03);
    const cutout=new T.Shape();
    cutout.moveTo(-3.22,0);cutout.absarc(0,0,3.22,Math.PI,0,true);cutout.lineTo(-3.22,0);
    const recess=new T.Mesh(new T.ShapeGeometry(cutout),new T.MeshStandardMaterial({color:"#aaa28b",side:T.DoubleSide}));
    recess.position.set(14.95,2.88,face+.16);world.add(recess);
    arch(14.95,2.88,face+.36,3.43,.39,stone);
    arch(14.95,2.88,face+.42,3.22,.12,trim);
    for(const x of [11.53,18.37])solid(stone,x,1.45,face+.31,.41,2.9,.47);
    solid("#888172",14.95,.15,face+.39,6.75,.20,.78);
    letter("OLYMPIA",14.95,6.58,5.1,.69,"#252a26","#c2b795");
    for(const x of [8.0,21.8]){
      solid("#545345",x,3.22,face+.2,1.28,1.77,.15);
      solid("#c2b698",x,3.22,face+.29,1.1,1.59,.04);
      for(const offset of [-.42,.12,.43])solid("#736958",x,3.22+offset,face+.32,.71,.058,.035);
      solid("#343a37",x,1.19,face+.18,1.04,.79,.15);
      solid(stone,x,.77,face+.24,1.23,.12,.35);
    }

    // Adjacent shopfront cadence inferred from the photographed frontage.
    const colours=["#556454","#6d5149","#6e725a","#576766","#67594d","#526250","#71624e"];
    const shopWindows=["#505955","#435353","#4d5046"];
    const lampMetal="#293631";
    for(let i=0;i<7;i++){
      const width=6.25,left=-38.15+i*width,x=left+width/2;
      facade(left,width,4.55,brickwork[i%3],4.2);
      const wood=colours[i];
      solid(stone,x,4.54,face+.13,width,.22,.36);
      solid(wood,x,3.65,face+.19,width-.26,.46,.20);
      solid(stone,left+.14,2.03,face+.13,.27,4.03,.32);
      for(const dx of [-1.8,0,1.8]){
        solid(shopWindows[i%3],x+dx,1.73,face+.05,1.62,2.32,.06);
        solid(wood,x+dx,.51,face+.14,1.62,.42,.22);
        for(const edge of [-.80,0,.80])solid(wood,x+dx+edge,1.83,face+.14,.105,2.28,.23);
        solid("#8f8d72",x+dx,2.5,face+.17,1.59,.092,.17);
      }
      const canopy=solid(i%2?"#a69275":"#c2b596",x,2.99,face+.82,width-.23,.075,1.63);
      canopy.rotation.x=.305;canopy.castShadow=true;
      for(let dx=-2.8;dx<2.9;dx+=.67){
        const seam=solid("#98876f",x+dx,3.025,face+.82,.027,.023,1.63);
        seam.rotation.x=.305;
      }
      solid(wood,x,2.70,face+1.58,width-.23,.15,.05);
      for(const dx of [-2.77,2.77])solid(lampMetal,x+dx,1.41,face+1.57,.054,2.8,.054);
    }

    // The camera photograph sets the bracket side and shop-side kerb placement.
    const postX=6.8,postZ=-5.0;
    function tube(points,r,color){
      const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      const m=new T.Mesh(new T.TubeGeometry(line,18,r,8,false),new T.MeshStandardMaterial({color}));
      world.add(m);return m;
    }
    mesh(world,new T.CylinderGeometry(.071,.122,6.15,12),lampMetal,postX,3.24,postZ,1,1,1).castShadow=true;
    mesh(world,new T.CylinderGeometry(.21,.30,.77,12),lampMetal,postX,.53,postZ,1,1,1);
    tube([[postX,5.4,postZ],[postX-1.5,5.4,postZ],[postX-2.65,5.35,postZ]],.047,lampMetal);
    tube([[postX,4.66,postZ],[postX-.52,5.07,postZ],[postX-1.35,5.37,postZ],[postX-2.62,5.34,postZ]],.034,lampMetal);
    tube([[postX-2.63,5.36,postZ],[postX-2.65,5.02,postZ],[postX-2.65,4.91,postZ]],.033,lampMetal);
    mesh(world,new T.CylinderGeometry(.13,.24,.17,12),lampMetal,postX-2.65,4.88,postZ,1,1,1);
    mesh(world,new T.CylinderGeometry(.165,.11,.21,12),"#dfd4ab",postX-2.65,4.73,postZ,1,1,1);

    // Dark foliage visible behind the far parade. Positions and species are illustrative.
    for(const [x,y,z] of [[-42,5.1,-12],[-40,6.1,-15],[-35,5.8,-14]]){
      solid("#62594a",x,2.3,z,.34,4.6,.34);
      mesh(world,ball,"#657055",x,y,z,2.2,2.5,2.1);
      mesh(world,ball,"#73795d",x-.8,y+.65,z-.2,1.45,1.8,1.35);
    }

    // Illustrative late-1920s delivery van. Modelled independently of the photo vehicle.
    const van=new T.Group();van.position.set(-17,0,-1.8);world.add(van);
    const box=(color,x,y,z,w,h,d)=>mesh(van,cube,color,x,y,z,w,h,d);
    box("#37423d",0,.58,0,4.45,.25,1.60);
    box("#52614c",-.78,1.44,0,2.32,1.6,1.55);
    box("#414942",-.78,2.27,0,2.39,.15,1.66);
    box("#69705e",.60,1.5,0,.87,1.47,1.53);
    box("#333b38",1.05,1.72,0,.06,.62,1.34);
    box("#4b5549",1.62,1.00,0,1.10,.65,1.10);
    box("#877d65",2.18,1.0,0,.09,.67,1.12);
    for(const dx of [-1.35,1.42])for(const z of [-.81,.81]){
      mesh(van,new T.CylinderGeometry(.39,.39,.18,16),"#302f2c",dx,.40,z,1,1,1).rotation.x=Math.PI/2;
      mesh(van,new T.CylinderGeometry(.21,.21,.185,12),"#80795f",dx,.40,z,1,1,1).rotation.x=Math.PI/2;
      box("#29322f",dx,.77,z,.92,.13,.28);
    }
    for(const z of [-.57,.57])mesh(van,ball,"#d2b478",2.12,1.13,z,.13,.13,.13);
    footprints.push([[-19.3,-2.8],[-14.7,-2.8],[-14.7,-.8],[-19.3,-.8]]);
  }
};
