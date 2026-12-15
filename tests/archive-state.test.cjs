const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../dist/app.js'), 'utf8');
const maps = require('../dist/data/historical/manifest.json').overlays;
const stations = require('../dist/data/stations.json');
const noop = () => {};
function load(name, scope) {
  const start = source.indexOf('function ' + name + '(');
  assert.ok(start >= 0);
  const end = source.indexOf('\n}', start) + 2;
  return vm.runInNewContext('(' + source.slice(start,end) + ')', scope);
}
function element() {
  return {classList:{toggle:noop}, style:{setProperty:noop}, append(...parts){this.parts=parts},
    setAttribute(k,v){this[k]=v}, replaceChildren(){this.parts=[]}, addEventListener:noop};
}
function dom() {
  const els=new Map();
  return {document:{createElement:element,createTextNode:x=>x},
    $(id){if(!els.has(id))els.set(id,element());return els.get(id)}};
}

test('model layer failure persists across a scan-only round trip',()=>{
  for(const failed of [true,false]){
    const scope={...dom(), archiveOnly:false, modelLayerFailed:failed, selectedBasemap:()=>maps[0],
      closeFerry:noop,stopJourney:noop,applyBasemap:noop,updateRoutes:noop};
    const set=load('setArchiveOnly',scope);
    set(true); assert.equal(scope.$('#models-toggle').disabled,true);
    set(false); assert.equal(scope.$('#models-toggle').disabled,failed);
  }
});

test('station picker camera honours scan-only and reduced motion independently',()=>{
  const s=stations.find(x=>x.id==='brockhurst');
  for(const scan of [true,false])for(const reduced of [true,false]){
    let camera;
    const scope={...dom(), stations:[s],selected:s,ROUTES:{[s.line]:{}},mapReady:true,archiveOnly:scan,
      map:{flyTo:opts=>camera=opts},window:{matchMedia:()=>({matches:reduced})},tilted:false,
      stationVisible:()=>true,updateFerryControl:noop,renderStationPicker:noop,stopJourney:noop,
      showModel:noop,closeFerry:noop,updateMapLabels:noop};
    load('selectStation',scope)(s.id,true);
    assert.equal(camera.pitch,scan?0:55);
    assert.equal(camera.bearing===0,scan);
    assert.equal(camera.duration,reduced?0:1400);
  }
});

test('centre provenance follows detailed sheet, overview, coverage gap and modern',()=>{
  const overlay=maps.find(x=>x.id==='os-victorian-peninsula');
  const detail=maps.find(x=>x.id==='os-brockhurst-victorian');
  const station=stations.find(x=>x.id==='brockhurst');
  let [lng,lat]=station.coord;
  const scope={...dom(),historicMaps:maps,centerSheetKey:undefined,map:{getCenter:()=>({lat,lng})}};
  const describe=load('describeCenterSheet',scope);
  const panel=scope.$('#center-sheet');
  const sheets=overlay.sheets.map((s,i)=>({...s,id:overlay.id+'-'+i}));
  describe(overlay,sheets);
  assert.ok(panel.parts.some(part=>part.href===detail.source));
  assert.ok(panel.parts.join('').includes(detail.scale));
  assert.ok(panel.parts.join('').includes(detail.georeferencing.checkPointRmseM+' m'));
  describe(overlay,sheets.slice(0,1));
  assert.ok(panel.parts.join('').includes('074'));
  lng=0;describe(overlay,sheets);assert.match(panel.textContent,/outside scan coverage/);
  describe(null,[]);assert.equal(panel.hidden,true);
});
