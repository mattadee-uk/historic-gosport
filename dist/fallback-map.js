/* Non-WebGL fallback: actual georeferenced metric Three.js meshes projected onto
   a Leaflet modern raster map with oblique canvas projection. Ground coordinates
   are preserved; the vertical offset reveals walls and roof forms. */
(function(){
"use strict";
const T=THREE;
const makeMeshImage=(group,ppm,relief=true,compact=false)=>{
  group.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(group);
  if(bounds.isEmpty())return null;
  const dx=relief?.36:.18,dy=relief?.95:.48;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,dmax=1;
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
    const a=x+dx*y,b=z-dy*y; x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);dmax=Math.max(dmax,Math.abs(dx*x-y-dy*z))
  }
  const padding=3/ppm;x0-=padding;x1+=padding;y0-=padding;y1+=padding;
  const widthMeters=x1-x0,heightMeters=y1-y0,cx=(x1+x0)/2,cy=(y1+y0)/2;
  const actualW=Math.max(2,widthMeters*ppm),actualH=Math.max(2,heightMeters*ppm);
  const quality=Math.min(1,(compact?900:1800)/Math.max(actualW,actualH));const canvas=document.createElement("canvas");const renderer=new SoftwareModelRenderer(canvas);
  renderer.setPixelRatio(1);renderer.setSize(Math.max(2,Math.ceil(actualW*quality)),Math.max(2,Math.ceil(actualH*quality)),false);
  const scene=new T.Scene();scene.add(group.clone(true));const camera=new T.Camera();
  camera.projectionMatrix.set(2/widthMeters,2*dx/widthMeters,0,-2*cx/widthMeters,
    0,2*dy/heightMeters,-2/heightMeters,2*cy/heightMeters,
    dx/(dmax*1.5),-1/(dmax*1.5),-dy/(dmax*1.5),0,
    0,0,0,1);
  renderer.render(scene,camera);
  return{url:canvas.toDataURL("image/png"),w:actualW,h:actualH,anchor:[-x0*ppm,-y0*ppm]};
};
window.createLeafletAtlas=function({container,stations,routeDefs,groups,ensureGroup,groupVisible,compactMode,markerMap,ref,scl,onSelect,onZoom,train,onDrag,onTileError,onTileLoad,onArchiveError}){
 const leaf=L.map(container,{zoomControl:false,preferCanvas:true,minZoom:10,maxZoom:20,zoomSnap:0.25,attributionControl:true,zoomAnimation:true});
 leaf.createPane('historicBasemapPane');leaf.getPane('historicBasemapPane').style.zIndex=380;leaf.getPane('historicBasemapPane').style.pointerEvents='none';
 leaf.createPane('historicRoutePane');leaf.getPane('historicRoutePane').style.zIndex=415;
 leaf.createPane('modelPane');leaf.getPane('modelPane').style.zIndex=450;leaf.getPane('modelPane').style.pointerEvents='none';
 leaf.createPane('labelPane');leaf.getPane('labelPane').style.zIndex=625;
 L.control.zoom({position:"topright"}).addTo(leaf);L.control.scale({position:"bottomright",imperial:false}).addTo(leaf);
 leaf.attributionControl.setPrefix(false);
 let tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{tileSize:256,maxNativeZoom:19,maxZoom:20,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>'}).addTo(leaf);
 tiles.on('tileerror',onTileError);tiles.on('tileload',onTileLoad);
 leaf.setView([50.81,-1.158],12);
 leaf.getPane('tilePane').style.filter='saturate(.52) contrast(.96)';
 const historical=new Map();
 let railLayer=L.layerGroup().addTo(leaf),journeyLayer=L.layerGroup().addTo(leaf);
 let relief=true,modelIcons={},iconCache={},trainMarker=null,trainIconCache={},lastCentreTick=0,trainSign=null;
 let ferryState=null,ferryMarker=null,ferryIconCache=new Map(),ferryIconKey=null;
 function setRouteData(data){railLayer.clearLayers();
  for(const f of data.features){const p=f.properties||{},latlngs=f.geometry.coordinates.map(c=>[c[1],c[0]]),color=routeDefs[p.route]?.color||"#434b4b",opacity=p.status==='closed'?.35:p.status==='other'?.55:p.status==='freight'?.8:.96;
   if(!p.approximate)L.polyline(latlngs,{pane:'historicRoutePane',color:'#fffdf2',weight:7,opacity:opacity,interactive:false}).addTo(railLayer);
   L.polyline(latlngs,{pane:'historicRoutePane',color,weight:p.approximate?3.5:4.4,opacity,dashArray:p.approximate?'7 6':null,interactive:false,lineCap:"round",lineJoin:"round"}).addTo(railLayer)
  }
 }
 function journeyData(data){journeyLayer.clearLayers();for(const f of data.features)L.polyline(f.geometry.coordinates.map(c=>[c[1],c[0]]),{pane:'historicRoutePane',color:'#e1b04b',weight:8,opacity:.86,interactive:false}).addTo(journeyLayer)}
 function convert(coord){return [coord[1],coord[0]];}
 function metersPixels(lat){return 1/(40075016.686*Math.cos(lat*Math.PI/180)/(256*Math.pow(2,leaf.getZoom())))}
 function modelRender(force=false){
  if(!leaf._loaded)return;
  const zoom=leaf.getZoom(),bounds=leaf.getBounds().pad(.2);
  for(const s of stations){
   const pos=convert(s.coord);
   let item=modelIcons[s.id];
   if(zoom<14.5||!groupVisible(s)||!bounds.contains(pos)){
     if(item){leaf.removeLayer(item);delete modelIcons[s.id];}continue;
   }
   const group=ensureGroup(s);group.visible=true;
   const separate=s.id==='stokes'&&!!ferryState;
   const key=s.id+'-'+zoom.toFixed(2)+'-'+relief+'-'+separate;const scale=metersPixels(pos[0]);
   if(item&&item.options.iconKey===key&&!force)continue;
   let icon=iconCache[key];
   if(!icon){
     const subject=separate?group.clone(true):group;
     if(separate){const vessel=window.stokesFerryMotion?.find(subject);if(vessel)vessel.removeFromParent();}
     const im=makeMeshImage(subject,scale,relief,compactMode);
     if(!im)continue;
     if(im.w<3||im.h<3)continue;
     icon=L.icon({iconUrl:im.url,iconSize:[im.w,im.h],iconAnchor:im.anchor,className:'historic-model-icon'});iconCache[key]=icon;
     if(Object.keys(iconCache).length>(compactMode?12:65)){const earliest=Object.keys(iconCache)[0];delete iconCache[earliest]}
   }
   if(item){item.setIcon(icon);item.options.iconKey=key;}
   else modelIcons[s.id]=L.marker(pos,{icon,pane:'modelPane',interactive:false,keyboard:false,iconKey:key}).addTo(leaf)
  }
 }
 function trainRender(){
  if(!train.visible){if(trainMarker){leaf.removeLayer(trainMarker);trainMarker=null}return}
  const c=new maplibregl.MercatorCoordinate(ref.x+train.position.x*scl,ref.y+train.position.z*scl,0).toLngLat();const scale=metersPixels(c.lat);
  const quant=Math.round(train.rotation.y*8/Math.PI),key=leaf.getZoom()+':'+quant;
  let icon=trainIconCache[key];if(!icon){const clone=train.clone(true);clone.position.set(0,0,0);clone.rotation.y=quant*Math.PI/8;const im=makeMeshImage(clone,Math.max(2,scale),true,compactMode);if(im)icon=trainIconCache[key]=L.icon({iconUrl:im.url,iconSize:[Math.max(16,im.w),Math.max(9,im.h)],iconAnchor:[Math.max(16,im.w)/2,Math.max(9,im.h)/2],className:'historic-train-icon'});}
  if(!icon)return;
  if(!trainMarker)trainMarker=L.marker([c.lat,c.lng],{icon,pane:'modelPane',interactive:false,keyboard:false}).addTo(leaf);
  else {trainMarker.setLatLng([c.lat,c.lng]); if(trainSign!==key)trainMarker.setIcon(icon)}
  trainSign=key;
 }
 function ferryRender(){
  if(!ferryState){if(ferryMarker){leaf.removeLayer(ferryMarker);ferryMarker=null;}ferryIconKey=null;return;}
  const {vessel,coord,heading}=ferryState,pos=convert(coord);
  const bucket=Math.round(heading*12/Math.PI);
  const key=leaf.getZoom().toFixed(2)+':'+bucket+':'+relief;
  let icon=ferryIconCache.get(key);
  if(!icon){
   const clone=vessel.clone(true);clone.position.set(0,0,0);clone.rotation.set(0,bucket*Math.PI/12,0);clone.visible=true;
   const im=makeMeshImage(clone,metersPixels(pos[0]),relief,compactMode);
   if(!im)return;
   icon=L.icon({iconUrl:im.url,iconSize:[im.w,im.h],iconAnchor:im.anchor,className:'historic-ferry-icon'});
   ferryIconCache.set(key,icon);if(ferryIconCache.size>(compactMode?9:20))ferryIconCache.delete(ferryIconCache.keys().next().value);
  }
  if(!ferryMarker)ferryMarker=L.marker(pos,{icon,pane:'modelPane',interactive:false,keyboard:false,zIndexOffset:10}).addTo(leaf);
  else {ferryMarker.setLatLng(pos);if(ferryIconKey!==key)ferryMarker.setIcon(icon);}
  ferryIconKey=key;
 }
 // Alignment and model labels are separate. Keep them readable over the imagery.
 for(const s of stations){
   const custom=L.divIcon({html:'<button class="station-marker" type="button"><span class="dot"></span><span class="label"></span></button>',iconSize:[1,1],iconAnchor:[0,0],className:"leaflet-station-anchor"});
   const marker=L.marker(convert(s.coord),{icon:custom,pane:'labelPane',keyboard:false}).addTo(leaf);
   const e=marker.getElement(),b=e.querySelector("button");b.style.setProperty('--marker',routeDefs[s.line].color);b.setAttribute("aria-label","Explore "+s.name);b.querySelector('.label').textContent=s.short;b.addEventListener('click',event=>{L.DomEvent.stopPropagation(event);onSelect(s.id)});markerMap[s.id]=marker;
 }
 leaf.on('zoomend moveend',()=>{modelRender();ferryRender();onZoom()});leaf.on('dragstart',onDrag);
 const landmarks=L.geoJSON(null,{style:{color:"#994826",fillColor:"#be864c",fillOpacity:.5,weight:3},
  pointToLayer:(feature,latlng)=>L.circleMarker(latlng,{radius:7,color:"#994826"})}).addTo(leaf);
 const api={
  setLandmark(data){landmarks.clearLayers();landmarks.addData(data);},
  type:"leaflet",
  setFerryPosition(state){
   const toggle=!!state!==!!ferryState;ferryState=state;
   if(toggle)modelRender();
   ferryRender();
  },
  fitFerryBounds(bounds){relief=false;leaf.fitBounds(bounds.map(convert),{paddingTopLeft:[34,220],paddingBottomRight:[41,76],maxZoom:17.9,animate:false});},

  getBounds:()=>leaf.getBounds(),
  getCenter:()=>leaf.getCenter(),
  setModernVisible(visible){
   const present=leaf.hasLayer(tiles);
   if(visible&&!present)tiles.addTo(leaf);
   if(!visible&&present)leaf.removeLayer(tiles);
  },
  setHistoricalSheets(sheets,opacity){
   const keys=new Set(sheets.map(s=>s.id));
   for(const [id,layer] of historical)if(!keys.has(id)){leaf.removeLayer(layer);historical.delete(id);}
   for(const sheet of sheets){
    if(!historical.has(sheet.id)){
     const layer=L.imageOverlay(new URL("data/historical/"+sheet.file,document.baseURI).href,sheet.bounds,{pane:"historicBasemapPane",opacity,interactive:false,alt:sheet.title,attribution:sheet.attribution,zIndex:sheet.order+1}).addTo(leaf);
     layer.on("error",()=>onArchiveError?.(sheet.id));
     historical.set(sheet.id,layer);
    }else historical.get(sheet.id).setOpacity(opacity);
   }
  },
  fitHistoricalBounds(bounds,duration){relief=false;leaf.fitBounds(bounds,{paddingTopLeft:[28,78],paddingBottomRight:[28,40],maxZoom:15.25,animate:!!duration});},
  getZoom:()=>leaf.getZoom(),
  getSource:id=>({setData:id==='historic'?setRouteData:journeyData}),
  triggerRepaint(){modelRender();trainRender();},
  fitBounds(bounds,opts){leaf.fitBounds(bounds.map(convert),{paddingTopLeft:[52,128],paddingBottomRight:[50,40],maxZoom:13,animate:!!opts.duration});},
  flyTo(opts){relief=!!opts.pitch;if(opts.duration===0){leaf.setView(convert(opts.center),opts.zoom||17.5,{animate:false});modelRender(true);}
   else leaf.flyTo(convert(opts.center),opts.zoom||17.5,{duration:(opts.duration??1100)/1000});},
  easeTo(opts){relief=!!opts.pitch;modelRender(true);},
  jumpTo(opts){if(opts.zoom){leaf.setView(convert(opts.center),opts.zoom,{animate:false});relief=true;}else if(performance.now()-lastCentreTick>125){leaf.panTo(convert(opts.center),{animate:false});lastCentreTick=performance.now();}trainRender();},
  zoomIn(){leaf.zoomIn()},zoomOut(){leaf.zoomOut()}
 };
 return api;
}
})();
