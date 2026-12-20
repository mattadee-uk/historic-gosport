/* Gosport Through Time - modern geographic map and original historic reconstructions. */
(async function(){
'use strict';
const $=s=>document.querySelector(s);const T=window.THREE;
// Phones use the low-memory map renderer, retaining the interactive 3D viewer.
const compactMode = new URLSearchParams(location.search).get("lite")==="1" ||
  window.matchMedia("(max-width: 680px)").matches ||
  (window.matchMedia("(pointer: coarse)").matches && window.innerWidth<=1100);
let gpuAvailable=false;
try{if(!compactMode){const test=document.createElement("canvas");const gl=test.getContext("webgl2")||test.getContext("webgl");gpuAvailable=!!gl;if(gl)gl.getExtension("WEBGL_lose_context")?.loseContext();}}catch(e){}
const ROUTES={
 main:{label:"Fareham–Gosport",color:"#8F3628",open:1841,close:1953,freight:1969,note:"1841 · main railway"},
 royal:{label:"Queen's Railway",color:"#996A19",open:1845,close:1901,freight:1969,note:"1845 · royal private line"},
 landing:{label:"Royal landing stage",color:"#996A19",open:1845,close:1901,note:"Approximate walkway"},
 stokes:{label:"Stokes Bay branch",color:"#286E7A",open:1863,close:1915,note:"1863 · ferry railway"},
 lee:{label:"Lee-on-the-Solent",color:"#4A7348",open:1894,close:1931,freight:1935,note:"1894 · light railway"},
 naval:{label:"Naval lines & sidings",color:"#6D687D",note:"Later military infrastructure; dates vary"}
};
const ERAS={
 all:["All historical routes","The complete known network at different points in history. Models depict their historic appearance, rather than the modern buildings."],
 1881:["The Victorian railway, c.1881","Before the Lee railway opened. The Alverstoke sheet depicts the parish church before the 1885 nave."],
 1898:["The Victorian railway, 1898","Gosport, Royal Victoria, Lee and Stokes Bay were in their passenger heyday. Elmore Halt did not yet exist."],
 1910:["The Edwardian railway, 1910","The royal station was no longer in routine passenger use after Victoria’s death in 1901. Stokes Bay and Lee still carried passengers; Elmore Halt had opened."],
 1932:["Retreat of the branches, 1932","Passenger traffic had ceased on Stokes Bay and Lee. The Lee branch still carried goods; the Fareham–Gosport line served passengers."],
 1952:["The final passenger years, 1952","After wartime bombing, Gosport’s last regular passenger service would end the following year. Older station models are retained as a historical comparison."],
 1968:["Freight's last days, 1968","Regular passenger services were long gone. The main line carried freight until January 1969. The naval network had its own distinct history."]
};
const [stations,routes]=await Promise.all([fetch('data/stations.json?v=8').then(r=>{if(!r.ok)throw Error('station data');return r.json()}),fetch('data/routes.geojson').then(r=>{if(!r.ok)throw Error('route data');return r.json()})]).catch(e=>{document.getElementById("map-error").hidden=false;document.getElementById("map-error").textContent="Historical data could not load. Refresh the page to try again.";throw e});
let current="all",selected=stations.find(s=>s.id==="royal"),modelsOn=true,tilted=false,showClosed=true,selectedRoutes=new Set(Object.keys(ROUTES)),map=null, mapReady=false, modelScene=null,modelGroups={}, train=null,journeyPlaying=false,journeyAnimation=0,markerMap={},routeSourcesReady=false;
const historicMaps=await fetch('data/historical/manifest.json?v=11').then(r=>r.ok?r.json():null).then(doc=>Array.isArray(doc?.overlays)?doc.overlays.filter(o=>o.id&&o.bounds&&(o.file||Array.isArray(o.sheets)&&o.sheets.some(s=>s.file&&s.bounds))):[]).catch(()=>[]);
let preferScanOnly=true;
let displayedBasemapId=null, archiveOnly=false, modelLayerFailed=false;
let centerSheetKey;
const loadedArchiveLayers=new Map();
const archiveUrl=file=>new URL("data/historical/"+file,document.baseURI).href;
const ferryMotion=window.stokesFerryMotion, stokes=stations.find(s=>s.id==="stokes");
let ferryActive=false,ferryFrame=0,ferryTime=0,ferryVessel=null,ferryStatusPhase="";
const ferryControlAvailable=()=>!archiveOnly&&!!ferryMotion&&mapReady&&selected?.id==="stokes"&&stationVisible(stokes)&&["all","1898","1910"].includes(current)&&ferryMotion.yearAllows(current);
function updateFerryControl(){
 const available=ferryControlAvailable();
 $("#ferry-open").hidden=!available;
 if(!available&&ferryActive)closeFerry();
}
const selectedBasemap=()=>historicMaps.find(o=>o.id===$("#basemap-select").value)||null;
const basemapBadge=o=>o.badge||(o.id==="os-gosport-harbour-victorian"?"c.1881 OS BASEMAP":o.id==="os-solent-1945"?"1945 OS BASEMAP":"HISTORICAL BASEMAP");
function initBasemap(){
 if(!historicMaps.length)return;
 const select=$("#basemap-select");
 const periods=[
  ["os-victorian-peninsula","Victorian"],
  ["os-portsmouth-southampton-1919","1919 OS"],
  ["os-sheet-141-1936","1936 OS"],
  ["os-solent-1945","1945 OS"]
 ];
 for(const [id,label] of periods){
  if(historicMaps.some(o=>o.id===id))select.add(new Option(label,id));
 }
 const initial=new URLSearchParams(location.search).get("archive");
 const legacy=historicMaps.find(o=>o.id===initial);
 if(legacy)select.value=periods.some(([id])=>id===initial)?initial:"os-victorian-peninsula";
 $("#archive-compat").onclick=()=>{
  const u=new URL(location.href);u.searchParams.set("lite","1");u.searchParams.set("archive",select.value);location.href=u.href;
 };
 $("#basemap-panel").hidden=false;
 select.addEventListener("change",()=>{
  $("#archive-map-error").hidden=true;
  setArchiveOnly(!!selectedBasemap()&&preferScanOnly);
 });
 $("#archive-only").addEventListener("click",()=>{preferScanOnly=!archiveOnly;setArchiveOnly(preferScanOnly)});
 $("#bury-road-go").addEventListener("click",()=>{
  if(!mapReady)return;
  preferScanOnly=false;setArchiveOnly(false);
  const camera={center:BuryRoadScene.center,zoom:19.3,pitch:62,bearing:-18,duration:0};
  if(map.type==="leaflet")map.flyTo({...camera,pitch:0});else map.jumpTo(camera);
  tilted=map.type!=="leaflet";
  $("#tilt-map").setAttribute("aria-pressed",String(tilted));
  $("#tilt-map").textContent=tilted?"2D view":"3D view";
 });
 $("#basemap-go").addEventListener("click",()=>focusArchive(true));
}
function focusArchive(scroll=false){
 const overlay=selectedBasemap();
 if(!overlay)return;
 $("#map-title").textContent="The railway peninsula";
 if(!mapReady){applyBasemap();return;}
 closeFerry();stopJourney(false);tilted=false;$("#tilt-map").textContent="3D view";$("#tilt-map").setAttribute("aria-pressed","false");
 const [[south,west],[north,east]]=overlay.bounds;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const duration=scroll&&!reduced?500:0;
 if(map.type==="leaflet")map.fitHistoricalBounds(overlay.bounds,duration);
 else map.fitBounds([[west,south],[east,north]],{pitch:0,bearing:0,padding:{top:80,right:45,bottom:48,left:45},duration,maxZoom:15.2});
 applyBasemap();
 if(scroll)$("#map").scrollIntoView({behavior:reduced?"instant":"smooth",block:"start"});
}
function archiveLoadError(key){
 if(!selectedBasemap())return;
 const err=$("#archive-map-error");err.hidden=false;
 err.textContent=map?.type==="leaflet"?"One of the historical scans could not load. Try switching maps or refreshing.":"One of the historical scans could not load in this renderer. Try the compatibility map.";
}

function setArchiveOnly(enabled){
 archiveOnly=!!enabled&&!!selectedBasemap();
 if(archiveOnly){closeFerry();stopJourney();}
 $("#archive-only").textContent=archiveOnly?"Show Railway Reconstructions":"Show Scan Only";
 $("#archive-only").setAttribute("aria-pressed",String(archiveOnly));
 $(".map-area").classList.toggle("scan-only",archiveOnly);
 $("#journey").disabled=archiveOnly;
 $("#models-toggle").disabled=archiveOnly||modelLayerFailed;

 applyBasemap();updateRoutes();
}
function applyBasemap(){
 if(!historicMaps.length)return;
 const overlay=selectedBasemap(), id=overlay?.id||null;

 const isVictorian=id==="os-victorian-peninsula";
 $("#bury-road-panel").hidden=!isVictorian;
 if(mapReady)BuryRoadScene.show(map,isVictorian&&!archiveOnly);
 $("#basemap-details").hidden=!overlay;
 $("#archive-compat").hidden=compactMode||!gpuAvailable;
 $("#basemap-badge").textContent=overlay?basemapBadge(overlay):"MODERN BASEMAP";
 $("#map").classList.toggle("archive-background",!!overlay);
 $("#map-caption").textContent=overlay
  ? (archiveOnly?"Original scans only. ":"Optional railway reconstructions over the original scans. ")+(map?.type==="leaflet"?"Pinch or zoom to inspect the scan.":"Right-drag to rotate and tilt. Choose 3D view for a preset angle.")+" Blank areas are outside digitised coverage."
  : "Click a station to explore its 3D reconstruction. Zoom or tilt the map for a close-up.";
 if($("#map-title").textContent==="The railway peninsula")$("#map-subtitle").textContent=overlay?(overlay.title+(archiveOnly?" · original map content":" beneath the railway overlay.")):"Explore the lines as they ran, over the streets of today.";
 if(displayedBasemapId!==id)$("#archive-sheet-citations")?.remove();
 if(overlay&&displayedBasemapId!==id){
  const source=$("#basemap-source"), title=document.createElement("strong"), link=document.createElement("a");
  title.textContent=[overlay.edition,overlay.scale].filter(Boolean).join(" · ")+". ";link.href=overlay.source;link.target="_blank";link.rel="noopener noreferrer";link.textContent=overlay.sheets?"View primary source":"View original scan";
  source.replaceChildren(title,document.createTextNode((overlay.coverage||"")+" "),...(overlay.source?[link]:[]),document.createTextNode(" · "+[overlay.credit,overlay.license,overlay.confidence].filter(Boolean).join(". ")));
  const citations=[...Object.entries(overlay.sourceSheets||{}).map(([n,source])=>({source,title:"OS six-inch sheet "+n})),...(overlay.sheets||[]).filter(s=>s.source&&(s.minZoom||!overlay.sourceSheets))];
  if(citations?.length){
   const details=document.createElement("details"),heading=document.createElement("summary"), items=document.createElement("ul");
   heading.textContent="Source sheets";details.append(heading,items);
   for(const s of citations){
    const row=document.createElement("li"),a=document.createElement("a");a.href=s.source;a.target="_blank";a.rel="noopener noreferrer";a.textContent=s.title||s.file;row.append(a,document.createTextNode(s.credit?" · "+s.credit:""));items.append(row);
   }
   source.after(details);details.id="archive-sheet-citations";
  }
 }
 const resolution=$("#basemap-resolution");
 resolution.hidden=!overlay?.resolutionNote;resolution.textContent=overlay?.resolutionNote||"";
 displayedBasemapId=id;
 if(!mapReady)return;
 syncArchiveSheets();
}
function describeCenterSheet(overlay,sheets){
 const panel=$("#center-sheet");
 const {lat,lng}=map.getCenter();
 const sheet=sheets.slice().reverse().find(({bounds:[[south,west],[north,east]]})=>
  lat>=south&&lat<=north&&lng>=west&&lng<=east);
 const key=sheet?.id??overlay?.id??null;
 if(centerSheetKey===key)return;
 centerSheetKey=key;
 panel.hidden=!overlay;
 panel.replaceChildren();
 if(!overlay)return;
 if(!sheet){
  panel.textContent="Map centre is outside scan coverage. Use the coverage button to return.";
  return;
 }
 const record=historicMaps.find(item=>item.file===(sheet.sourceRaster||sheet.file))||(sheet.scale?sheet:overlay);
 const rmse=record.georeferencing?.checkPointRmseM;
 const link=document.createElement("a");
 link.href=sheet.source||record.source;
 link.target="_blank";
 link.rel="noopener noreferrer";
 link.textContent="Open map source";
 panel.append("Sheet coverage at map centre · "+sheet.title+". "+record.edition+" · "+record.scale+". ",
  Number.isFinite(rmse)?"Registration check (RMS): "+rmse+" m. ":record.confidence+" ",link);
}
// A sheet's image and its tiles share the same Web Mercator rectangle.
function visibleDetailTiles(sheet,viewport){
 const {width,height,tileSize,number}=sheet.detailGrid;
 const [[south,west],[north,east]]=sheet.bounds;
 const merc=lat=>Math.asinh(Math.tan(lat*Math.PI/180));
 const northY=merc(north), spanY=northY-merc(south);
 const latitude=y=>Math.atan(Math.sinh(northY-y/height*spanY))*180/Math.PI;
 const longitude=x=>west+x/width*(east-west);
 const visible=[];
 for(let y=0;y<height;y+=tileSize){
  const top=latitude(y),bottom=latitude(Math.min(height,y+tileSize));
  if(top<viewport.getSouth()||bottom>viewport.getNorth())continue;
  for(let x=0;x<width;x+=tileSize){
   const left=longitude(x),right=longitude(Math.min(width,x+tileSize));
   if(right<viewport.getWest()||left>viewport.getEast())continue;
   const address=(x/tileSize)+"-"+(y/tileSize);
   visible.push({...sheet,id:sheet.id+"-"+address,file:"victorian-detail/"+number+"/"+address+".webp",
    bounds:[[bottom,left],[top,right]]});
  }
 }
 return visible;
}
function syncArchiveSheets(){
 if(!mapReady)return;
 const overlay=selectedBasemap(), opacity=1;
 const viewport=map.getBounds();
 const list=overlay?(overlay.sheets||[overlay]):[];
 const visibleSheets=list.flatMap((sheet,i)=>{
  if(!sheet.file||!sheet.bounds||map.getZoom()<(compactMode?(sheet.minZoomCompact??sheet.minZoom??0):(sheet.minZoom??0)))return [];
  const [[south,west],[north,east]]=sheet.bounds;
  if(Array.isArray(overlay.sheets)&&(viewport.getEast()<west||viewport.getWest()>east||viewport.getNorth()<south||viewport.getSouth()>north))return [];
  return [{...sheet, id:`${overlay.id}-${i}`,order:i,title:sheet.title||overlay.title,attribution:sheet.attribution||overlay.attribution||"Ordnance Survey"}];
 });
 describeCenterSheet(overlay,visibleSheets);
 const sheets=visibleSheets.flatMap(sheet=>sheet.detailGrid&&map.getZoom()>=17
  ?visibleDetailTiles(sheet,viewport):[sheet]);
 if(overlay)$("#map-error").hidden=true;
 if(map.type==="leaflet"){map.setModernVisible(!overlay);map.setHistoricalSheets(sheets,opacity);return;}
 if(map.getLayer("modern"))map.setLayoutProperty("modern","visibility",overlay?"none":"visible");
 if(map.getLayer("background"))map.setPaintProperty("background","background-color",overlay?"#d9d3c6":"#e5e9de");
 const keys=new Set(sheets.map(s=>s.id));
 for(const [key,{source,layer}] of loadedArchiveLayers)if(!keys.has(key)){
  if(map.getLayer(layer))map.removeLayer(layer);
  if(map.getSource(source))map.removeSource(source);
  loadedArchiveLayers.delete(key);
 }
 // Iterate from top to bottom so a newly visible overview sheet stays below existing detail.
 let before=map.getLayer("historic-outline")?"historic-outline":undefined;
 for(const sheet of [...sheets].reverse()){
  const source="archive-image-"+sheet.id,layer="archive-layer-"+sheet.id;
  if(!loadedArchiveLayers.has(sheet.id)){
   const [[south,west],[north,east]]=sheet.bounds;
   map.addSource(source,{type:"image",url:archiveUrl(sheet.file),coordinates:[[west,north],[east,north],[east,south],[west,south]]});
   map.getSource(source)?.on("error",()=>{if(map.getSource(source)&&selectedBasemap()?.id===overlay?.id)archiveLoadError(sheet.id)});
   map.addLayer({id:layer,type:"raster",source,paint:{"raster-opacity":opacity,"raster-fade-duration":0}},before);
   loadedArchiveLayers.set(sheet.id,{source,layer});
  }else map.setPaintProperty(layer,"raster-opacity",opacity);
  before=layer;
 }
}

const colorExpression=["match",["get","route"],...Object.entries(ROUTES).flatMap(([id,r])=>[id,r.color]),"#355355"];
const origin=[-1.16,50.81];let ref=null,scl=1;
function statusOf(r,year){if(year==="all")return "active";if(!r.open)return "other";const y=Number(year);if(y<r.open)return "future";if(y<=r.close)return "active";if(r.freight&&y<=r.freight)return "freight";return "closed";}
function stationVisible(s){if(!selectedRoutes.has(s.line))return false;const status=statusOf(s,current);return status==="active"||status==="freight"||(showClosed&&status!=="future")}
function syncLandmark(){
 const select=$("#landmark-select");
 select.disabled=false;
 const item=window.atlasLandmarks[select.value];
 const visible=item&&!archiveOnly&&modelsOn&&current===item.era&&selectedBasemap()?.id===item.map;
 const data={type:"FeatureCollection",features:visible?[{type:"Feature",properties:{},geometry:item.geometry}]:[]};
 if(map.type==="leaflet")map.setLandmark(data);
 else map.getSource("landmarks")?.setData(data);
}
$("#landmark-select").onchange=event=>{
 const item=window.atlasLandmarks[event.target.value];
 const note=$("#landmark-note");
 note.replaceChildren();
 if(!item){syncLandmark();return;}
 const selector=$("#basemap-select");
 selector.value=item.map;
 selector.dispatchEvent(new Event("change"));
 document.querySelector('[data-era="'+item.era+'"]').click();
 modelsOn=true;
 if(!modelLayerFailed){$("#models-toggle").textContent="Models on";$("#models-toggle").setAttribute("aria-pressed","true");}
 setArchiveOnly(false);
 note.append(item.note+" ");
 for(const [name,url] of item.sources){
  const link=document.createElement("a");link.href=url;link.textContent=name;link.target="_blank";link.rel="noopener noreferrer";note.append(link," ");
 }
 $("#map-title").textContent=item.name;
 $("#map-subtitle").textContent=item.era+" · "+({Point:"Approximate site",LineString:"Mapped pier alignment",Polygon:"Mapped ground plan · illustrative height"}[item.geometry.type]);
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 map.flyTo({center:item.center,zoom:item.zoom,pitch:map.type==="leaflet"?0:52,bearing:-18,duration:reduced?0:700});
 $("#map").scrollIntoView({block:"start",behavior:reduced?"instant":"smooth"});
};
function updateRoutes(){
 if(!mapReady||!routeSourcesReady)return;
 syncLandmark();updateFerryControl();
 const updated={type:"FeatureCollection",features:routes.features.filter(f=>{
  if(archiveOnly)return false;
  if(!selectedRoutes.has(f.properties.route))return false;const st=statusOf(ROUTES[f.properties.route],current);if(st==="future")return false;if(showClosed||st==="active"||st==="freight")return true;return false;
 }).map(f=>({...f,properties:{...f.properties,status:statusOf(ROUTES[f.properties.route],current)}}))};
 map.getSource('historic').setData(updated);
 for(const s of stations){
  const m=markerMap[s.id];if(m){m.getElement().style.display=!archiveOnly&&stationVisible(s)?"":"none";m.getElement().querySelector('button').classList.toggle('closed',statusOf(s,current)==="closed")}
  if(modelGroups[s.id])modelGroups[s.id].visible=!archiveOnly&&modelsOn&&stationVisible(s)
 }
 map.triggerRepaint();
}
function initFilters(){
 const root=$("#route-filters");
 Object.entries(ROUTES).forEach(([id,r])=>{const lab=document.createElement('label');lab.className="route-filter";lab.title=r.note;const c=document.createElement("input");c.type="checkbox";c.checked=true;c.setAttribute("aria-label",r.label);c.dataset.route=id;const sw=document.createElement("span");sw.className="route-swatch";sw.style.background=r.color;if(id==="landing"){sw.style.background="";sw.style.borderTop="3px dashed "+r.color;}let name=document.createElement("span");name.textContent=r.label;lab.append(c,sw,name);root.append(lab);c.addEventListener('change',()=>{c.checked?selectedRoutes.add(id):selectedRoutes.delete(id);updateRoutes();renderStationPicker()});});
 $("#closed-toggle").addEventListener('change',e=>{showClosed=e.target.checked;updateRoutes();renderStationPicker()});
 document.querySelectorAll('[data-era]').forEach(b=>b.addEventListener('click',()=>{closeFerry();current=b.dataset.era;document.querySelectorAll('[data-era]').forEach(el=>{el.classList.toggle('chosen',el===b);el.setAttribute('aria-pressed',el===b)});$("#era-title").textContent=ERAS[current][0];$("#era-description").textContent=ERAS[current][1];updateRoutes();renderStationPicker()}));
}
function renderStationPicker(){
 const picker=$("#station-picker");picker.replaceChildren();let count=0;
 stations.forEach(s=>{if(!stationVisible(s))return;count++;let bt=document.createElement("button");bt.className="station-choice "+(s.id===selected.id?"active":"")+(statusOf(s,current)==="closed"?" inactive":"");bt.style.setProperty('--marker',ROUTES[s.line].color);bt.type="button";const dot=document.createElement("span");dot.className="dot";const txt=document.createElement("span");txt.textContent=s.short;bt.append(dot,txt);bt.addEventListener('click',()=>selectStation(s.id,true));picker.append(bt)});
 $("#station-count").textContent=count+" locations";
}
function updateMapLabels(){
 if(!map)return;
 const small=map.getZoom()<13.4;
 for(const s of stations){const b=markerMap[s.id]?.getElement().querySelector('button');if(b){b.classList.toggle("is-small",small&&s.model==="halt");b.classList.toggle("selected",s.id===selected.id);b.setAttribute('aria-pressed',s.id===selected.id)}}
}
function selectStation(id,fly=false){
 const s=stations.find(x=>x.id===id);if(!s)return;
 if(fly||s.id!==selected?.id)closeFerry();
 if(!stationVisible(s)){selectedRoutes.add(s.line);const checkbox=document.querySelector('[data-route="'+s.line+'"]');if(checkbox)checkbox.checked=true;current="all";document.querySelector('[data-era="all"]').click();}
 selected=s;updateFerryControl();const r=ROUTES[s.line];
 $("#detail-line").textContent=r.label;$("#detail-line").style.setProperty("--chip",r.color);
 $("#detail-name").textContent=s.name;$("#detail-where").textContent=s.where;$("#detail-period").textContent=s.period;
 $("#detail-description").textContent=s.description;$("#detail-confidence").textContent=s.confidence;$("#detail-evidence").textContent=s.evidence;
 $("#detail-photos").replaceChildren();
 for(const p of s.photos){const a=document.createElement("a");a.href=p.url;a.target="_blank";a.rel="noreferrer";a.className="archive-photo";a.setAttribute("aria-label",p.caption);const im=document.createElement("img");im.loading="lazy";im.alt=p.caption;im.referrerPolicy="no-referrer";im.src=p.url;im.addEventListener("error",()=>im.remove());const lab=document.createElement("span");const strong=document.createElement("strong");strong.textContent="ARCHIVE IMAGE · OPEN ORIGINAL";const title=document.createTextNode(p.caption);lab.append(strong,title);a.append(im,lab);$("#detail-photos").append(a)}
 $("#sources-list").replaceChildren();
 for(const [name,url] of s.sources){const li=document.createElement("li"),a=document.createElement("a");a.textContent=name;a.href=url;a.target="_blank";a.rel="noreferrer";li.append(a);$("#sources-list").append(li)}
 renderStationPicker();updateMapLabels();showModel(s.model);
 if(fly&&mapReady){stopJourney(false);$("#map-title").textContent=s.name;$("#map-subtitle").textContent=s.where+" · "+s.period;tilted=!archiveOnly;
  $("#tilt-map").textContent=tilted?"2D view":"3D view";
  $("#tilt-map").setAttribute("aria-pressed",String(tilted));
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  map.flyTo({center:s.coord,zoom:s.zoom||17.7,pitch:tilted?55:0,bearing:tilted?(s.angle===90?-28:-19):0,duration:reduced?0:1400});
 }
}
$("#prev-site").onclick=()=>{const v=stations.filter(stationVisible);if(!v.length)return;let i=v.findIndex(s=>s.id===selected.id);if(i<0)i=0;selectStation(v[(i-1+v.length)%v.length].id,true)};
$("#next-site").onclick=()=>{const v=stations.filter(stationVisible);let i=v.findIndex(s=>s.id===selected.id);if(v.length)selectStation(v[(i+1)%v.length].id,true)};
function local(coord){const c=maplibregl.MercatorCoordinate.fromLngLat(coord,0);return new T.Vector3((c.x-ref.x)/scl,0,(c.y-ref.y)/scl)}
function rotateModel(g,s){g.rotation.y=-(s.angle||0)*Math.PI/180;return g}
function setupFallbackMap(){
 try{
  $("#map").replaceChildren();
  ref=maplibregl.MercatorCoordinate.fromLngLat(origin,0);scl=ref.meterInMercatorCoordinateUnits();
  const ensureGroup=s=>modelGroups[s.id]||(modelGroups[s.id]=rotateModel(buildHistoricModel(s.model),s));
  train=buildHistoricModel('engine');train.visible=false;
  map=createLeafletAtlas({container:"map",stations,routeDefs:ROUTES,groups:modelGroups,ensureGroup,groupVisible:s=>!archiveOnly&&modelsOn&&stationVisible(s),compactMode,markerMap,ref,scl,train,
   onSelect:id=>{selectStation(id,true);if(window.innerWidth<=680)setTimeout(()=>$("#detail").scrollIntoView({behavior:"smooth",block:"start"}),900)},
   onZoom:()=>{updateMapLabels();syncArchiveSheets()},onDrag:()=>{if(journeyPlaying)stopJourney(false);pauseFerry()},
   onArchiveError:archiveLoadError,onTileError:()=>{if(selectedBasemap())return;$("#map-error").hidden=false;$("#map-error").textContent="Some modern map tiles could not load. The historic routes and models remain interactive."},onTileLoad:()=>$("#map-error").hidden=true});
  mapReady=true;routeSourcesReady=true;applyBasemap();updateRoutes();updateMapLabels();if(selectedBasemap()){setArchiveOnly(true);focusArchive();}else resetMap(false);
 }catch(e){console.error("Fallback map",e);$("#map-error").hidden=false;$("#map-error").textContent="The geographic map could not initialise on this device. The station reconstructions and sources remain available.";}
}
function setupMap(){
 if(!gpuAvailable){setupFallbackMap();return;}
 try{
 map=new maplibregl.Map({container:'map',style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>'}},layers:[{id:'background',type:'background',paint:{'background-color':'#e5e9de'}},{id:'modern',type:'raster',source:'osm',paint:{'raster-saturation':-.66,'raster-contrast':-.05,'raster-opacity':.91}}]},center:[-1.158,50.81],zoom:11.8,pitch:0,bearing:0,antialias:true,maxPitch:70,maxZoom:20.5,minZoom:10,attributionControl:{compact:true}});
 map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"top-right");map.addControl(new maplibregl.ScaleControl({maxWidth:100,unit:"metric"}),"bottom-right");
 map.on("error",e=>{if(e?.sourceId==="osm"&&!selectedBasemap())$("#map-error").hidden=false;console.warn("Map render",e?.error?.message||"unavailable")});
 map.on("sourcedata",e=>{if(e.sourceId==="osm"&&e.isSourceLoaded)$("#map-error").hidden=true});
 map.on("load",()=>{
  mapReady=true;
  map.addSource("landmarks",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
  map.addSource("historic",{type:"geojson",data:routes});routeSourcesReady=true;
  const baseOpacity=["match",["get","status"],"closed",.33,"other",.54,"freight",.80,.96];
  // Broad pale casing keeps rail traces legible against modern roads.
  map.addLayer({id:"historic-outline",type:"line",source:"historic",filter:["==",["get","approximate"],false],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#fffdf0","line-width":["interpolate",["linear"],["zoom"],11,4.5,15,8,19,12],"line-opacity":baseOpacity}});
  map.addLayer({id:"historic-lines",type:"line",source:"historic",filter:["==",["get","approximate"],false],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":colorExpression,"line-width":["interpolate",["linear"],["zoom"],11,2.8,15,4.8,19,7],"line-opacity":baseOpacity}});
  map.addLayer({id:"historic-dashes",type:"line",source:"historic",filter:["==",["get","approximate"],true],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":colorExpression,"line-width":3.5,"line-dasharray":[2,2],"line-opacity":baseOpacity}});
  map.addSource("journey-trace",{type:"geojson",data:{type:"FeatureCollection",features:[]}});map.addLayer({id:"journey-trace",type:"line",source:"journey-trace",layout:{"line-cap":"round"},paint:{"line-width":7,"line-color":"#e6ba53","line-opacity":.88}});
  map.addLayer({id:"landmark-volume",type:"fill-extrusion",source:"landmarks",filter:["==","$type","Polygon"],paint:{"fill-extrusion-height":8,"fill-extrusion-color":"#b47742","fill-extrusion-opacity":.9}});
  map.addLayer({id:"landmark-alignment",type:"line",source:"landmarks",filter:["==","$type","LineString"],paint:{"line-color":"#9a4626","line-width":5}});
  map.addLayer({id:"landmark-site",type:"circle",source:"landmarks",filter:["==","$type","Point"],paint:{"circle-radius":7,"circle-color":"#9a4626","circle-stroke-width":2,"circle-stroke-color":"#fff4df"}});
  ref=maplibregl.MercatorCoordinate.fromLngLat(origin,0);scl=ref.meterInMercatorCoordinateUnits();
  try{map.addLayer(makeModelLayer())}catch(err){modelLayerFailed=true;console.error("3D map layer",err);$("#models-toggle").textContent="Model viewer only";$("#models-toggle").disabled=true;}
  for(const s of stations){const container=document.createElement("div");container.className="marker-wrap";const b=document.createElement("button");b.className="station-marker";b.style.setProperty('--marker',ROUTES[s.line].color);b.setAttribute("aria-label","Explore "+s.name);const dot=document.createElement("span");dot.className="dot";const label=document.createElement("span");label.className="label";label.textContent=s.short;b.append(dot,label);container.append(b);const marker=new maplibregl.Marker({element:container,anchor:"bottom",offset:[0,-4],pitchAlignment:"viewport",rotationAlignment:"viewport"}).setLngLat(s.coord).addTo(map);markerMap[s.id]=marker;b.addEventListener("click",e=>{e.stopPropagation();selectStation(s.id,true);if(window.innerWidth<=680)setTimeout(()=>$("#detail").scrollIntoView({behavior:"smooth",block:"start"}),900)});}
  applyBasemap();updateRoutes();updateMapLabels();if(selectedBasemap()){setArchiveOnly(true);focusArchive();}else resetMap(false);
 });
 map.on("moveend",()=>{
  tilted=map.getPitch()>1||Math.abs(map.getBearing())>1;
  $("#tilt-map").setAttribute("aria-pressed",String(tilted));
  $("#tilt-map").textContent=tilted?"Reset orientation":"3D view";
 });
 map.on("zoomend",updateMapLabels);map.on("moveend",syncArchiveSheets);
 map.on("dragstart",()=>{if(journeyPlaying)stopJourney(false);pauseFerry()});
 }catch(e){console.warn("Switching to compatibility map",e);setupFallbackMap();}
}
function makeModelLayer(){
 return {id:"station-models",type:"custom",renderingMode:"3d",
 onAdd(m,gl){
   this.camera=new T.Camera();this.scene=new T.Scene();modelScene=this.scene;
   this.scene.add(new T.HemisphereLight(0xfff2d5,0x6f8589,2.6));
   const sun=new T.DirectionalLight(0xffe8bc,3.0);sun.position.set(-160,280,-180);this.scene.add(sun);const fill=new T.DirectionalLight(0xffffff,.75);fill.position.set(180,110,140);this.scene.add(fill);
   for(const s of stations){const group=rotateModel(buildHistoricModel(s.model),s);group.position.copy(local(s.coord));modelGroups[s.id]=group;this.scene.add(group)}
   train=buildHistoricModel('engine');train.visible=false;this.scene.add(train);
   this.renderer=new T.WebGLRenderer({canvas:m.getCanvas(),context:gl,antialias:true});this.renderer.autoClear=false;this.renderer.outputColorSpace=T.SRGBColorSpace;
   // local 3D metres (X east Y up Z south) to normalized Web Mercator.
   this.transform=new T.Matrix4().makeTranslation(ref.x,ref.y,ref.z).scale(new T.Vector3(scl,-scl,scl)).multiply(new T.Matrix4().makeRotationX(Math.PI/2));
 },
 render(gl,matrix){
   const m=new T.Matrix4().fromArray(matrix);
   this.camera.projectionMatrix.copy(m).multiply(this.transform);
   this.renderer.resetState();this.renderer.render(this.scene,this.camera);
 }
 };
}
function resetMap(animate=true){
 if(!mapReady)return;closeFerry();stopJourney(false);tilted=false;$("#tilt-map").setAttribute("aria-pressed","false");$("#tilt-map").textContent="3D view";$("#map-title").textContent="The railway peninsula";$("#map-subtitle").textContent="Explore the lines as they ran, over the streets of today.";applyBasemap();
 map.fitBounds([[-1.208,50.774],[-1.114,50.856]],{padding:{top:115,right:55,bottom:30,left:55},pitch:0,bearing:0,duration:animate?900:0,maxZoom:13.4});
}
$("#reset-map").onclick=()=>resetMap();
$("#tilt-map").onclick=()=>{if(!mapReady)return;closeFerry();stopJourney(false);tilted=!tilted;$("#tilt-map").setAttribute("aria-pressed",tilted);$("#tilt-map").textContent=tilted?"2D view":"3D view";map.easeTo({pitch:tilted?55:0,bearing:tilted?-20:0,duration:window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:650})};
$("#models-toggle").onclick=()=>{closeFerry();modelsOn=!modelsOn;$("#models-toggle").setAttribute("aria-pressed",modelsOn);$("#models-toggle").textContent=modelsOn?"Models on":"Models off";updateRoutes()};
// Interactive station model viewer.
const stationDetailViews={
 main:{p:[0,3,13],d:45,yaw:-.65,pitch:.30},
 royal:{p:[-15,2.7,-2],d:36,yaw:-.55,pitch:.31},
 brockhurst:{p:[-15,2.8,6.5],d:29,yaw:2.78,pitch:.29},
 road:{p:[4,2.6,0],d:42,yaw:2.78,pitch:.35},
 stokes:{p:[-30,6.8,0],d:63,yaw:-.72,pitch:.30},
 lee:{p:[0,2.8,0],d:29,yaw:-.63,pitch:.30}
};
let viewer={renderer:null,scene:null,camera:null,object:null,base:55,wholeBase:55,centre:new T.Vector3(),target:new T.Vector3(),kind:null,focused:false,yaw:-.7,pitch:.62,distance:100,auto:false,dragging:false,pointer:null,frame:0};
function initViewer(){
 try{const c=$("#model-canvas");let ren=gpuAvailable?new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,powerPreference:"low-power"}):new SoftwareModelRenderer(c);ren.setPixelRatio(Math.min(window.devicePixelRatio||1,compactMode?1:1.6));ren.outputColorSpace=T.SRGBColorSpace;ren.setClearColor(0,0);
 const scene=new T.Scene();const camera=new T.PerspectiveCamera(37,1,.1,10000);
 scene.add(new T.HemisphereLight(0xfff3df,0x829a91,2.3));
 const sun=new T.DirectionalLight(0xffecd4,3.15);sun.position.set(-60,100,-55);scene.add(sun);const fill=new T.DirectionalLight(0xd8edff,.75);fill.position.set(60,50,90);scene.add(fill);
 viewer.renderer=ren;viewer.scene=scene;viewer.camera=camera;
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>drawViewer());ro.observe(c.parentElement);}else window.addEventListener("resize",drawViewer);
 c.addEventListener("pointerdown",e=>{viewer.pointer=[e.clientX,e.clientY];viewer.dragging=true;c.setPointerCapture(e.pointerId)});
 c.addEventListener("pointermove",e=>{if(!viewer.dragging||!viewer.pointer)return;viewer.yaw-=(e.clientX-viewer.pointer[0])*.009;viewer.pitch=Math.max(.12,Math.min(1.43,viewer.pitch+(e.clientY-viewer.pointer[1])*.008));viewer.pointer=[e.clientX,e.clientY];drawViewer()});
 const release=()=>{viewer.dragging=false;viewer.pointer=null};c.addEventListener("pointerup",release);c.addEventListener("pointercancel",release);
 c.addEventListener("wheel",e=>{e.preventDefault();viewer.distance=Math.min(viewer.base*3,Math.max(viewer.base*.34,viewer.distance*Math.exp(e.deltaY*.001)));drawViewer()}, {passive:false});
 }catch(e){console.error("Model viewer",e);$("#model-canvas").hidden=true;$("#model-fallback").hidden=false;}
}
function showModel(kind){
 if(!viewer.renderer)return;
 if(viewer.object){viewer.scene.remove(viewer.object);viewer.object.traverse(m=>{if(m.isMesh)m.geometry?.dispose()});}
 const obj=buildHistoricModel(kind);let bbox=new T.Box3().setFromObject(obj);let center=bbox.getCenter(new T.Vector3());let size=bbox.getSize(new T.Vector3());obj.position.sub(center);
 const wrapper=new T.Group();wrapper.add(obj);
 // A neutral gallery plinth, only in the detached viewer, does not
 // represent historical terrain or change the georeferenced map models.
 const pad=Math.max(1.5,Math.max(size.x,size.z)*.023), thickness=Math.max(.25,Math.min(.92,Math.max(size.x,size.z)*.009));
 const ground=new T.Mesh(new T.BoxGeometry(size.x+pad*2,thickness,size.z+pad*2),new T.MeshStandardMaterial({color:0xb9b9aa,roughness:.95}));ground.position.y=-size.y/2-thickness/2-.16;wrapper.add(ground);
 viewer.object=wrapper;viewer.scene.add(wrapper);
 viewer.kind=kind;viewer.centre.copy(center);viewer.wholeBase=Math.max(14,Math.max(size.x,size.z)*1.20+size.y*.6);
 $("#model-focus").hidden=!stationDetailViews[kind];setDetailView(false);
}
function setDetailView(active){
 const preset=stationDetailViews[viewer.kind];
 viewer.focused=!!active&&!!preset;
 if(viewer.focused){viewer.target.set(...preset.p).sub(viewer.centre);viewer.base=preset.d;viewer.yaw=preset.yaw;viewer.pitch=preset.pitch;}
 else{viewer.target.set(0,0,0);viewer.base=viewer.wholeBase;viewer.yaw=-.42;viewer.pitch=.58;}
 viewer.distance=viewer.base;
 $("#model-focus").textContent=viewer.focused?"Whole Station":"Building Detail";
 $("#model-focus").setAttribute("aria-pressed",String(viewer.focused));
 drawViewer();
}
function drawViewer(){
 if(!viewer.renderer)return;const c=$("#model-canvas");const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);if(viewer.w!==w||viewer.h!==h){viewer.renderer.setSize(w,h,false);viewer.w=w;viewer.h=h;}viewer.camera.aspect=w/h;viewer.camera.updateProjectionMatrix();
 const {distance:d,yaw:a,pitch:p}=viewer;viewer.camera.position.set(Math.sin(a)*Math.cos(p)*d,Math.sin(p)*d,Math.cos(a)*Math.cos(p)*d).add(viewer.target);viewer.camera.lookAt(viewer.target);viewer.renderer.render(viewer.scene,viewer.camera);
}
let lastSpin=0;function modelSpin(now=performance.now()){if(!viewer.auto)return;if(!document.hidden&&(!compactMode||now-lastSpin>=45)){viewer.yaw+=.008*Math.min(3,Math.max(1,(now-lastSpin)/16));drawViewer();lastSpin=now;}viewer.frame=requestAnimationFrame(modelSpin)}
$("#rotate-model").onclick=()=>{if(!viewer.renderer)return;viewer.auto=!viewer.auto;$("#rotate-model").setAttribute("aria-pressed",viewer.auto);$("#rotate-model").textContent=viewer.auto?"Pause":"Rotate";if(viewer.auto)modelSpin();else cancelAnimationFrame(viewer.frame)};
$("#model-focus").onclick=()=>setDetailView(!viewer.focused);$("#model-reset").onclick=()=>setDetailView(false);$("#zoom-model-in").onclick=()=>{viewer.distance=Math.max(viewer.base*.34,viewer.distance*.8);drawViewer()};$("#zoom-model-out").onclick=()=>{viewer.distance=Math.min(viewer.base*3,viewer.distance*1.25);drawViewer()};
function royalJourneyPath(){
 // Join the four named Queen's Railway OSM ways by endpoints, from terminus eastward.
 const fs=routes.features.filter(f=>f.properties.route==="royal");const parts=fs.map(f=>f.geometry.coordinates.slice());if(!parts.length)return [];
 let p=[[-1.13085,50.79798],[-1.1293521,50.7979805]];
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 while(parts.length){let best=Infinity,ix=0,reverse=false;for(let i=0;i<parts.length;i++){const a=dist(p[p.length-1],parts[i][0]),b=dist(p[p.length-1],parts[i][parts[i].length-1]);if(a<best){best=a;ix=i;reverse=false}if(b<best){best=b;ix=i;reverse=true}}let part=parts.splice(ix,1)[0];if(reverse)part.reverse();p.push(...part);}
 return p.filter((v,i)=>!i||dist(v,p[i-1])>1e-9);
}
function stopJourney(clear=true){const wasPlaying=journeyPlaying;journeyPlaying=false;cancelAnimationFrame(journeyAnimation);if(train)train.visible=false;$("#journey").textContent="Royal journey";$("#journey").setAttribute("aria-pressed","false");$("#journey-status").hidden=true;if(mapReady){map.triggerRepaint();if(clear||wasPlaying)map.getSource("journey-trace")?.setData({type:"FeatureCollection",features:[]})}}
function playJourney(){
 if(!mapReady||!train||archiveOnly)return;closeFerry();if(journeyPlaying){stopJourney();return;}
 current="1898";document.querySelector('[data-era="1898"]').click();for(const id of ["royal","main","landing"]){selectedRoutes.add(id);document.querySelector('[data-route="'+id+'"]').checked=true}modelsOn=true;$("#models-toggle").textContent="Models on";$("#models-toggle").setAttribute("aria-pressed","true");updateRoutes();renderStationPicker();
 const coords=royalJourneyPath();if(coords.length<2)return;
 const pt=coords.map(local),len=[0];for(let i=1;i<pt.length;i++)len.push(len[i-1]+pt[i].distanceTo(pt[i-1]));const total=len.at(-1),duration=23000;
 map.getSource("journey-trace").setData({type:"FeatureCollection",features:[{type:"Feature",properties:{},geometry:{type:"LineString",coordinates:coords}}]});
 $("#map-title").textContent="Queen Victoria's route";$("#map-subtitle").textContent="From Gosport terminus through the ramparts to the royal station.";
 $("#journey").textContent="Stop journey";$("#journey").setAttribute("aria-pressed","true");$("#journey-status").hidden=false;$("#journey-status").textContent="The royal train leaves Gosport. Representative locomotive, not an identified royal train.";
 journeyPlaying=true;train.visible=true;tilted=true;$("#tilt-map").textContent="2D view";$("#tilt-map").setAttribute("aria-pressed","true");
 map.jumpTo({center:coords[0],zoom:16.9,pitch:57,bearing:-15});
 let start=performance.now();
 const step=now=>{if(!journeyPlaying)return;const progress=Math.min(1,(now-start)/duration),target=progress*total;let i=1;while(i<len.length-1&&len[i]<target)i++;const t=(target-len[i-1])/Math.max(.001,len[i]-len[i-1]);const a=pt[i-1],b=pt[i];
 train.position.copy(a).lerp(b,t);train.position.y=.22;
 train.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);
 const c=[coords[i-1][0]+(coords[i][0]-coords[i-1][0])*t,coords[i-1][1]+(coords[i][1]-coords[i-1][1])*t];
 if(progress<.33)$("#journey-status").textContent="Departing the Victorian terminus towards the royal branch.";
 else if(progress<.69)$("#journey-status").textContent="Passing through the town ramparts and Weevil Lane railway entrance.";
 else $("#journey-status").textContent="Curving into Royal Clarence Yard towards the private station and landing stage.";
 map.jumpTo({center:c});map.triggerRepaint();
 if(progress>=1){stopJourney(true);selectStation("royal",true);return;}
 journeyAnimation=requestAnimationFrame(step)
 };
 journeyAnimation=requestAnimationFrame(step);
}
$("#journey").onclick=playJourney;
// Keep the full station viewer static. On low-memory devices the moving ship
// is repainted independently of the cached 3D pier icon.
function ferryCoord(x,z){
 const r=-(stokes.angle||0)*Math.PI/180, a=new T.Vector3(x,0,z).applyAxisAngle(new T.Vector3(0,1,0),r).add(local(stokes.coord));
 const c=new maplibregl.MercatorCoordinate(ref.x+a.x*scl,ref.y+a.z*scl,0).toLngLat();
 return [c.lng,c.lat];
}
function updateFerryPosition(seconds){
 if(!ferryActive||!ferryVessel)return;
 ferryTime=Math.max(0,Math.min(ferryMotion.duration,seconds));
 const pose=ferryMotion.apply(ferryVessel,ferryTime);
 if(map.type==="leaflet")map.setFerryPosition({vessel:ferryVessel,coord:ferryCoord(pose.x,pose.z),heading:ferryVessel.rotation.y-(stokes.angle||0)*Math.PI/180});
 else map.triggerRepaint();
 $("#ferry-scrub").value=ferryTime;
 const phase=ferryTime<1?"At the pier":ferryTime<14?"Leaving the berth":ferryTime>=ferryMotion.duration?"Departure complete":"Turning towards Ryde";
 if(phase!==ferryStatusPhase){ferryStatusPhase=phase;$("#ferry-status").textContent=phase+". Illustrative, not a recorded sailing.";}
}
function pauseFerry(){
 if(!ferryFrame)return;
 cancelAnimationFrame(ferryFrame);ferryFrame=0;
 $("#ferry-play").textContent=ferryTime>=ferryMotion.duration?"Replay":"Play";
 $("#ferry-play").setAttribute("aria-pressed","false");
}
function closeFerry(){
 if(!ferryActive)return;
 pauseFerry();ferryActive=false;ferryTime=0;ferryStatusPhase="";
 if(ferryVessel)ferryMotion.apply(ferryVessel,0);
 ferryVessel=null;
 if(map?.type==="leaflet")map.setFerryPosition(null);
 else map?.triggerRepaint();
 $("#ferry-controls").hidden=true;$(".map-area").classList.remove("ferry-active");
 $("#ferry-scrub").value=0;$("#ferry-play").textContent="Play";
 if($("#map-title").textContent==="Stokes Bay ferry departure"){
  $("#map-title").textContent=stokes.name;$("#map-subtitle").textContent=stokes.where+" · "+stokes.period;
 }
}
function openFerry(){
 if(!ferryControlAvailable())return;
 if(ferryActive){$("#map").scrollIntoView({behavior:"instant",block:"start"});return;}
 stopJourney();
 modelsOn=true;$("#models-toggle").textContent="Models on";$("#models-toggle").setAttribute("aria-pressed","true");
 // At low Leaflet zoom the selected geometry may not have been built yet.
 if(!modelGroups.stokes&&map.type==="leaflet")modelGroups.stokes=rotateModel(buildHistoricModel(stokes.model),stokes);
 ferryVessel=ferryMotion.find(modelGroups.stokes);
 if(!ferryVessel){$("#ferry-open").textContent="Ferry playback unavailable";return;}
 ferryActive=true;ferryTime=0;ferryStatusPhase="";
 $("#ferry-controls").hidden=false;$(".map-area").classList.add("ferry-active");
 $("#ferry-play").hidden=ferryMotion.prefersReducedMotion();
 $("#ferry-scrub").max=ferryMotion.duration;
 tilted=false;$("#tilt-map").textContent="3D view";$("#tilt-map").setAttribute("aria-pressed","false");
 $("#map-title").textContent="Stokes Bay ferry departure";$("#map-subtitle").textContent="An illustrated departure from the railway pier towards Ryde.";
 // Fit the coast, pier, 52m hull and entire short departure, with room for controls.
 const coords=[ferryCoord(-52,-23),ferryCoord(319,-108),ferryCoord(319,30),ferryCoord(-52,30)];
 const bounds=[[Math.min(...coords.map(p=>p[0])),Math.min(...coords.map(p=>p[1]))],[Math.max(...coords.map(p=>p[0])),Math.max(...coords.map(p=>p[1]))]];
 if(map.type==="leaflet")map.fitFerryBounds(bounds);
 else map.fitBounds(bounds,{padding:{left:48,right:55,top:222,bottom:76},pitch:0,bearing:0,duration:0,maxZoom:17.9});
 updateRoutes();updateFerryPosition(0);
 $("#map").scrollIntoView({behavior:"instant",block:"start"});
 $("#ferry-scrub").focus({preventScroll:true});
}
$("#ferry-open").onclick=openFerry;
$("#ferry-reset").onclick=()=>{closeFerry();if(!compactMode)$("#ferry-open").focus({preventScroll:true});};
$("#ferry-step").onclick=()=>{pauseFerry();updateFerryPosition(ferryTime>=ferryMotion.duration?0:ferryTime+4);};
$("#ferry-scrub").oninput=e=>{pauseFerry();updateFerryPosition(Number(e.target.value));};
$("#ferry-play").onclick=()=>{
 if(!ferryActive||ferryMotion.prefersReducedMotion())return;
 if(ferryFrame){pauseFerry();return;}
 if(ferryTime>=ferryMotion.duration)updateFerryPosition(0);
 const start=performance.now()-ferryTime*1000;let last=-Infinity;
 $("#ferry-play").textContent="Pause";$("#ferry-play").setAttribute("aria-pressed","true");
 function animate(now){
  if(!ferryActive||document.hidden||ferryMotion.prefersReducedMotion()){pauseFerry();return;}
  if(now-last>=(compactMode?80:60)){
   updateFerryPosition((now-start)/1000);last=now;
   if(ferryTime>=ferryMotion.duration){pauseFerry();return;}
  }
  ferryFrame=requestAnimationFrame(animate);
 }
 ferryFrame=requestAnimationFrame(animate);
};
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",()=>{
 if(ferryMotion?.prefersReducedMotion())pauseFerry();
 $("#ferry-play").hidden=!!ferryMotion?.prefersReducedMotion();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseFerry();});

const modelDialog=$("#model-dialog"), modelWrap=$(".model-wrap"), modelParent=modelWrap.parentNode, modelAfter=modelWrap.nextSibling;
$("#expand-model").onclick=()=>{if(modelDialog.open){modelDialog.close();return;}$("#expanded-model-title").textContent=selected.name;$(".expanded-model-content").append(modelWrap);modelWrap.classList.add("expanded");$("#expand-model").textContent="Close view";modelDialog.showModal();requestAnimationFrame(drawViewer)};
$("#close-model").onclick=()=>modelDialog.close();
modelDialog.addEventListener("close",()=>{modelParent.insertBefore(modelWrap,modelAfter);modelWrap.classList.remove("expanded");$("#expand-model").textContent="Expand";if(viewer.focused)setDetailView(false);requestAnimationFrame(drawViewer)});
$("#about").onclick=()=>$("#method-dialog").showModal();
$("#close-about").onclick=()=>$("#method-dialog").close();
$("#method-dialog").addEventListener('click',e=>{if(e.target===$("#method-dialog"))$("#method-dialog").close()});
initBasemap();initFilters();
if(!compactMode)initViewer();
renderStationPicker();selectStation("royal",false);setupMap();
if(compactMode){
 const waiting=$("#model-fallback"), canvas=$("#model-canvas");
 waiting.textContent="The interactive 3D model loads when you scroll to it.";
 waiting.hidden=false;canvas.hidden=true;
 function loadViewer(){
   if(viewer.renderer)return;
   waiting.hidden=true;canvas.hidden=false;initViewer();
   if(viewer.renderer)showModel(selected.model);
   else waiting.textContent="The interactive 3D viewer is unavailable on this device.";
 }
 if(window.IntersectionObserver){
   const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadViewer()}},{rootMargin:"100px"});
   observer.observe($(".model-wrap"));
 }else loadViewer();
}

})().catch(e=>{console.error("Atlas initialization",e);const err=document.getElementById("map-error");err.hidden=false;err.textContent="The atlas could not initialise. Reload to try again."});
