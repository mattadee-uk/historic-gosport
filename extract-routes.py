import json, xml.etree.ElementTree as E
p=json.load(open('/tmp/gosport-lines-eng.geojson'))
features=[]
def add(c,route,source,approx=False,name=None):
 features.append({"type":"Feature","properties":{"route":route,"source":source,"approximate":approx,"name":name or route},"geometry":{"type":"LineString","coordinates":c}})
for f in p["features"]:
 q=f["properties"]; line=q.get("line",""); name=q.get("name","")
 route={"fareham-to-gosport-line":"main","stokes-bay-line":"stokes","lee-on-solent-railway":"lee","bedenham-armaments-depot":"naval"}.get(line)
 if name=="Fareham To Bedenham Sidings (Fort Brockhurst) Branch": route="stokes"
 if name=="Gosport Clarence Yard": route="naval"
 if route:add(f["geometry"]["coordinates"],route,"Sleeperways / OpenStreetMap",False,name or route)
# Actual historical Queen's Railway OSM ways, whose name is missing from the simplified national extract.
o=E.parse('/tmp/gosport_research/modern.osm').getroot(); n={v.attrib["id"]:[float(v.attrib["lon"]),float(v.attrib["lat"])] for v in o.findall('node')}
for w in o.findall('way'):
 tags={t.attrib["k"]:t.attrib["v"] for t in w.findall('tag')}
 if tags.get("name")=="Queen's Railway":add([n[x.attrib['ref']] for x in w.findall('nd') if x.attrib['ref'] in n],"royal","OpenStreetMap historical alignment (NLS / OS / Bing)",False,"Queen's Railway")
# Offshore continuation absent from the land-based polyline; inferred from the former pier station location.
add([[-1.15037,50.7774],[-1.1504,50.7767]],"stokes","Historic pier plan / recorded station location",True,"Pier continuation (approximate)")
# Queen's passenger landing stage was approached on foot, not a rail extension.
add([[-1.1234727,50.8006005],[-1.12346,50.80090],[-1.12346,50.80102]],"landing","1887 Royal Clarence Yard plan (approximate georeference)",True,"Royal landing stage walkway")
json.dump({"type":"FeatureCollection","features":features},open('dist/data/routes.geojson','w'),separators=(',',':'))
print(len(features),'historic line features')
