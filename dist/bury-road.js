// Traces in original 1080 × 1144 registered Alverstoke image pixels.
// Hampshire LXXXIII.10, first edition, catalogue range 1867–1881.
window.BuryRoadScene = (() => {
  const mercatorY = latitude => Math.asinh(Math.tan(latitude * Math.PI / 180));
  const north = mercatorY(50.7953);
  const south = mercatorY(50.7815);
  function coordinate([x, y]) {
    const latitude = Math.atan(Math.sinh(north + (south - north) * y / 1144));
    return [-1.151 + 0.0206 * x / 1080, latitude * 180 / Math.PI];
  }

  // Approximate outer edges of the printed ink. Untraced parcels stay on the scan.
  const traces = [
    {kind: "street", pixels: [[360,237],[376,236],[402,236],[429,235],[455,234],[469,233],[469,242],[455,243],[429,244],[402,244],[376,244],[360,245]]},
    {kind: "building", pixels: [[382,210],[390,210],[390,208],[394,208],[394,211],[396,211],[395,219],[382,219]]},
    {kind: "building", pixels: [[398,210],[400,210],[400,207],[405,207],[405,210],[409,210],[409,216],[407,219],[398,219]]},
    {kind: "building", pixels: [[418,211],[422,211],[422,209],[429,209],[430,211],[431,211],[431,220],[428,220],[427,218],[419,218]]}
  ];
  const data = {type: "FeatureCollection", features: traces.map(({kind, pixels}) => ({
    type: "Feature", properties: {kind},
    geometry: {type: "Polygon", coordinates: [[...pixels, pixels[0]].map(coordinate)]}
  }))};
  const layers = ["bury-road-surface", "bury-road-buildings"];
  function show(map, visible) {
    if (!map || map.type === "leaflet" || !map.getLayer("historic-outline")) return;
    if (visible && !map.getSource("bury-road")) {
      map.addSource("bury-road", {type: "geojson", data});
      map.addLayer({id: layers[0], type: "fill", source: "bury-road",
        filter: ["==", "kind", "street"], paint: {"fill-color": "#b79f80", "fill-opacity": 0.55}});
      map.addLayer({id: layers[1], type: "fill-extrusion", source: "bury-road",
        filter: ["==", "kind", "building"], paint: {"fill-extrusion-color": "#ae8162",
          "fill-extrusion-height": 5.5, "fill-extrusion-opacity": 0.92}});
    }
    for (const id of layers) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
  }
  return {show, traces, center: coordinate([408,232])};
})();
