/* Filled-triangle Canvas2D fallback for museum models, independent of WebGL. */
(() => {
  const T=window.THREE, clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)), sharedTextures=new WeakMap();
  class SoftwareModelRenderer {
    constructor(canvas) {
      this.domElement=canvas?.canvas||canvas;
      if(!this.domElement) this.domElement=document.createElement("canvas");
      this.ctx=this.domElement.getContext("2d",{alpha:true});
      this.pixelRatio=Math.min(2,window.devicePixelRatio||1);
      this.width=this.domElement.clientWidth||this.domElement.width||300;
      this.height=this.domElement.clientHeight||this.domElement.height||150;
      this.clearColor=null;this.clearAlpha=0;this.textures=sharedTextures;this.frame=null;this.depth=null;
    }
    setPixelRatio(r){this.pixelRatio=clamp(+r||1,.5,3);}
    setClearColor(color,alpha=1){this.clearColor=new T.Color(color);this.clearAlpha=alpha;}
    setSize(w,h,updateStyle=true){
      this.width=Math.max(1,w); this.height=Math.max(1,h);
      this.domElement.width=Math.round(this.width*this.pixelRatio);this.domElement.height=Math.round(this.height*this.pixelRatio);
      if(updateStyle){this.domElement.style.width=this.width+"px";this.domElement.style.height=this.height+"px";}
    }
    dispose(){}
    render(scene,camera){
      const ctx=this.ctx,W=this.domElement.width,H=this.domElement.height;if(!ctx||!W||!H)return;
      const bg=scene.background?.isColor?scene.background:this.clearColor;

      scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
      const VP=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      const matrix=new T.Matrix4(),mvp=new T.Matrix4(),inst=new T.Matrix4();
      const sun=new T.Vector3(-.5,.85,.34).normalize();
      // Rasterize opaque surfaces with a real per-pixel depth buffer instead
      // of sorting whole triangles. This resolves overlapping roofs, sills
      // and platforms in the non-WebGL/phone display.
      const opaque=[], translucent=[];
      if(!this.frame||this.frame.width!==W||this.frame.height!==H){
        this.frame=ctx.createImageData(W,H);this.depth=new Float32Array(W*H);
      }
      const pixels=this.frame.data, depth=this.depth;
      pixels.fill(0);depth.fill(Infinity);
      if(bg&&(scene.background?.isColor||this.clearAlpha)){const col=bg.clone().convertLinearToSRGB(),r=Math.round(col.r*255),g=Math.round(col.g*255),b=Math.round(col.b*255),alpha=Math.round(255*(scene.background?.isColor?1:this.clearAlpha));for(let j=0;j<pixels.length;j+=4){pixels[j]=r;pixels[j+1]=g;pixels[j+2]=b;pixels[j+3]=alpha;}}
      const getTexture=img=>{
        let levels=this.textures.get(img);if(levels)return levels;
        levels=[];let w=img.width,h=img.height;
        // Deterministic mip pyramid; provides proper minification rather
        // than speckled mortar and slate in small model views.
        while(w>=1&&h>=1){
          const c=document.createElement('canvas');c.width=w;c.height=h;
          const q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high';q.drawImage(img,0,0,w,h);
          levels.push({w,h,data:q.getImageData(0,0,w,h).data});
          if(w===1&&h===1)break;w=Math.max(1,w>>1);h=Math.max(1,h>>1);
        }
        this.textures.set(img,levels);return levels;
      };
      const world=(e,x,y,z)=>[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];
      const project=a=>[(1+a[0]/a[3])*W*.5,(1-a[1]/a[3])*H*.5,a[2]/a[3],a[4],a[5],a[6],1/a[3]];
      // Clip to the homogeneous near plane before division. Long platforms
      // and the viewer plinth remain visible when orbiting a close-up.
      const clipNear=verts=>{
        const out=[];for(let i=0;i<verts.length;i++){
          const a=verts[i],b=verts[(i+1)%verts.length],da=a[2]+a[3],db=b[2]+b[3],ina=da>=0,inb=db>=0;
          if(ina)out.push(a);
          if(ina!==inb){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t));}
        }return out;
      };
      scene.traverseVisible(o=>{
        if(!o.isMesh||!o.geometry?.attributes.position||!camera.layers.test(o.layers))return;
        const geo=o.geometry,pos=geo.attributes.position,uv=geo.attributes.uv,idx=geo.index,materials=Array.isArray(o.material)?o.material:[o.material];
        const count=idx?idx.count:pos.count;
        const groups=Array.isArray(o.material)?geo.groups:[{start:0,count,materialIndex:0}];
        const limit=Math.min(count,geo.drawRange.start+geo.drawRange.count);
        for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
          matrix.copy(o.matrixWorld);
          if(o.isInstancedMesh){o.getMatrixAt(k,inst);matrix.multiply(inst);}
          mvp.multiplyMatrices(VP,matrix);
          const e=mvp.elements,me=matrix.elements;
          const pp=new Array(pos.count),raw=new Array(pos.count);
          for(let i=0;i<pos.count;i++){
            const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),w=e[3]*x+e[7]*y+e[11]*z+e[15];
            const r=[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14],w,...world(me,x,y,z),uv?uv.getX(i):0,uv?1-uv.getY(i):0];
            raw[i]=r;pp[i]=w>.00001&&r[2]+w>=0?project(r):null;
          }
          for(const group of groups){
            const m=materials[group.materialIndex];if(!m||m.visible===false||m.opacity<=0)continue;
            const color=m.userData?.illustrativeFinish?new T.Color(m.userData.flatColor):m.color||new T.Color(0xd0b999), opacity=m.transparent?m.opacity:1;
            const end=Math.min(group.start+group.count,limit);
            for(let i=Math.max(group.start,geo.drawRange.start);i+2<end;i+=3){
              const ai=idx?idx.getX(i):i,bi=idx?idx.getX(i+1):i+1,ci=idx?idx.getX(i+2):i+2,ids=[ai,bi,ci];
              if(!pp[ai]&&!pp[bi]&&!pp[ci])continue;
              const rawPoly=ids.map(n=>raw[n]),inside=pp[ai]&&pp[bi]&&pp[ci];
              const poly=inside?rawPoly:clipNear(rawPoly), projected=inside?ids.map(n=>pp[n]):poly.map(project);
              for(let j=1;j<projected.length-1;j++){
              const a=projected[0],b=projected[j],c=projected[j+1];
              if(![a,b,c].every(v=>Number.isFinite(v[0])&&Number.isFinite(v[1])))continue;
              if(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>W||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>H||Math.min(a[2],b[2],c[2])>1||Math.max(a[2],b[2],c[2])< -1)continue;
              const winding=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
              if(Math.abs(winding)<.08||(m.side===T.FrontSide&&winding>0)||(m.side===T.BackSide&&winding<0))continue;
              const ux=b[3]-a[3],uy=b[4]-a[4],uz=b[5]-a[5],vx=c[3]-a[3],vy=c[4]-a[4],vz=c[5]-a[5];
              const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1, facing=winding<0?1:-1;
              const light=m.isMeshBasicMaterial?1:.65+.35*Math.max(0,facing*(nx*sun.x+ny*sun.y+nz*sun.z)/l);
              let tex=null, coords=null;
              const img=uv&&m.map?.isCanvasTexture?m.map.image:null;
              if(img&&Math.abs(winding)>4){
                tex=getTexture(img);
                coords=[poly[0],poly[j],poly[j+1]].map(n=>[n[7],n[8]]);
              }
              const tri={a,b,c,tex,coords,d:(a[2]+b[2]+c[2])/3,color,light,opacity,repeat:!!m.userData?.illustrativeFinish};
              (opacity>=.999?opaque:translucent).push(tri);
              }
            }
          }
        }
      });
      const srgb=x=>Math.round(255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055));
      const raster=(tri,writeDepth)=>{
        const {a,b,c,tex,coords,color,light,opacity,repeat}=tri;
        const minX=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),maxX=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0])-.5));
        const minY=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),maxY=Math.min(H-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
        if(minX>maxX||minY>maxY)return;
        const dx1=b[0]-a[0],dy1=b[1]-a[1],dx2=c[0]-a[0],dy2=c[1]-a[1],det=dx1*dy2-dy1*dx2;
        if(Math.abs(det)<.08)return;
        const dux=dy2/det,duy=-dx2/det,dvx=-dy1/det,dvy=dx1/det;
        const dz1=b[2]-a[2],dz2=c[2]-a[2];
        const flatR=srgb(color.r*light),flatG=srgb(color.g*light),flatB=srgb(color.b*light),edges=[[a,b],[b,c],[c,a]];
        let U0=0,V0=0,U1=0,U2=0,V1=0,V2=0,level=null,textureLight=Math.pow(light,.45);
        if(tex&&coords){
          U0=coords[0][0];V0=coords[0][1];U1=coords[1][0]-U0;U2=coords[2][0]-U0;V1=coords[1][1]-V0;V2=coords[2][1]-V0;
          const rho=Math.max(Math.hypot((U1*dux+U2*dvx)*tex[0].w,(V1*dux+V2*dvx)*tex[0].h),Math.hypot((U1*duy+U2*dvy)*tex[0].w,(V1*duy+V2*dvy)*tex[0].h));
          level=tex[clamp(Math.round(Math.log2(Math.max(1,rho))),0,tex.length-1)];
        }
        // Limit work to the part of each scanline inside the triangle.
        for(let y=minY;y<=maxY;y++){
          const py=y+.5,sy=py-a[1];let left=Infinity,right=-Infinity;
          for(const [p,q] of edges){
            if(py<Math.min(p[1],q[1])||py>Math.max(p[1],q[1])||Math.abs(q[1]-p[1])<1e-8)continue;
            const x=p[0]+(py-p[1])*(q[0]-p[0])/(q[1]-p[1]);left=Math.min(left,x);right=Math.max(right,x);
          }
          const first=Math.max(minX,Math.ceil(left-.5)),last=Math.min(maxX,Math.floor(right-.5));
          if(first>last)continue;
          let u=(first+.5-a[0])*dux+sy*duy,v=(first+.5-a[0])*dvx+sy*dvy;
          for(let x=first;x<=last;x++,u+=dux,v+=dvx){
            if(u<-.001||v<-.001||u+v>1.001)continue;
            const d=a[2]+u*dz1+v*dz2,i=y*W+x,j=i*4;
            if(Math.fround(d)>depth[i])continue;
            let r=flatR,g=flatG,bl=flatB,alpha=opacity;
            if(level){
              const wa=(1-u-v)*a[6],wb=u*b[6],wc=v*c[6],iw=wa+wb+wc;
              let tu=(wa*U0+wb*(U0+U1)+wc*(U0+U2))/iw,tv=(wa*V0+wb*(V0+V1)+wc*(V0+V2))/iw;
              if(repeat){tu-=Math.floor(tu);tv-=Math.floor(tv);}else{tu=clamp(tu,0,1-.00001);tv=clamp(tv,0,1-.00001);}
              const k=(Math.min(level.h-1,Math.floor(tv*level.h))*level.w+Math.min(level.w-1,Math.floor(tu*level.w)))*4, t=level.data;
              r=t[k]*textureLight;g=t[k+1]*textureLight;bl=t[k+2]*textureLight;alpha*=t[k+3]/255;
            }
            if(alpha<.005)continue;
            if(writeDepth&&alpha>=.99){depth[i]=d;pixels[j]=r;pixels[j+1]=g;pixels[j+2]=bl;pixels[j+3]=255;}
            else{
              const old=pixels[j+3]/255,out=alpha+old*(1-alpha);
              if(!out)continue;
              pixels[j]=(r*alpha+pixels[j]*old*(1-alpha))/out;
              pixels[j+1]=(g*alpha+pixels[j+1]*old*(1-alpha))/out;
              pixels[j+2]=(bl*alpha+pixels[j+2]*old*(1-alpha))/out;pixels[j+3]=255*out;
            }
          }
        }
      };
      // Front to back reduces redundant shader work. Transparent glazing
      // respects all opaque surfaces and then composites far to near.
      opaque.sort((a,b)=>a.d-b.d);for(const tri of opaque)raster(tri,true);
      translucent.sort((a,b)=>b.d-a.d);for(const tri of translucent)raster(tri,false);
      ctx.putImageData(this.frame,0,0);
      ctx.globalAlpha=1;
    }
  }
  function renderMapModel(canvas,group,{scale=1,angle=35,pitch=44,width=canvas.width,height=canvas.height}={}){
    const g=group.clone(true),scene=new T.Scene(),bounds=new T.Box3().setFromObject(g);
    if(bounds.isEmpty())return;
    const ctr=bounds.getCenter(new T.Vector3()),s=bounds.getSize(new T.Vector3());
    g.position.sub(ctr);scene.add(g);
    const aspect=width/height,r=Math.max(s.x,s.y,s.z)*.8/scale,camera=new T.OrthographicCamera(-r*aspect,r*aspect,r,-r,.03,8000);
    const a=angle*Math.PI/180,p=pitch*Math.PI/180,dist=Math.max(50,r*4);
    camera.position.set(Math.cos(p)*Math.cos(a)*dist,Math.sin(p)*dist,Math.cos(p)*Math.sin(a)*dist);camera.lookAt(0,0,0);
    const renderer=new SoftwareModelRenderer(canvas);renderer.setPixelRatio(1);renderer.setSize(width,height,false);renderer.render(scene,camera);return canvas;
  }
  window.SoftwareModelRenderer=SoftwareModelRenderer;window.renderMapModel=renderMapModel;
})();
