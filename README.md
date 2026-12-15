# Gosport Through Time

A static historical interpretation atlas of Gosport, Hampshire. Developed as a private review site. No personal details or analytics are included.

- Map routes: Sleeperways / OpenStreetMap, ODbL. See dist/data/README.txt. The Queen's Railway track geometry was additionally obtained directly from OSM. Dotted extensions and some station positions are approximate. Later naval tracks are included for context, not represented as a perfectly dated inventory.
- Station models: original Three.js geometry based on publicly documented historical features. Six substantial stations, a royal landing stage and three smaller halt platform studies. Dimensions and colours are interpretations, not surveyed reconstructions. Photo links reference the Gosport Railway Society and other original archives; no archival photos are bundled.
- Map: MapLibre GL JS when WebGL is available; fallback Leaflet and a software-projected 3D Canvas2D rendering of the exact same meshes. Modern map tiles from OpenStreetMap. Station model viewer has hardware and software renderers. The illustrative locomotive in the royal journey is not a reproduction of a particular royal train.
- Run from static dist directory; no external script CDNs at runtime. Map tiles and archive sources depend on internet access.
- Sources and further reading are within the atlas. Before public sharing, seek any necessary permissions for reused archive imagery and review historical interpretations.

Vendor software: MapLibre GL JS v4.7.1 (BSD-3-Clause), Leaflet 1.9.4 (BSD-2-Clause), Three.js r159 (MIT). License notices and upstream links in dist/vendor/NOTICES.txt.

Version 2 introduces the independently controlled georeferenced 1945 OS regional overlay, evidence-anchored Fort Brockhurst platforms, and a representative joint railway fleet paddle steamer at Stokes Bay. Further historic road, waterfront and animation research is documented in ROADMAP.md.

Version 3 reduces phone rendering memory use, lazily building visible map models and loading the station viewer as it scrolls into view. Version 4 adds a public-domain c.1881 county-series harbour crop, a source-anchored 113 m Stokes Bay pier axis based on later OS mapping and 1873 plan interpretation, and an optional illustrated Stokes Bay steamer departure (era-limited, not a recorded sailing). Legacy maps are loaded one at a time.

Version 5 improves the original building finishes (interpretive masonry, slate and timber textures and architectural trim), replaces triangle sorting in the compatibility renderer with a depth-buffered, mipmapped rasterizer, and adds a building-detail camera in the expanded gallery. The 1945 overlay comes directly from the source scan at 2748 × 1926 output pixels, using deterministic resampling and mild sharpening, with no new cartography; its 1:63,360 source still limits street-level detail. Historical layers default to full opacity, and Scan Only removes railway overlays. Victorian Alverstoke (1:2,500) joins the harbour sheet, with independent alignment checks documented in the manifest.

Version 6 expands the atlas as Gosport Through Time. Four original six-inch sheets form a peninsula-wide Victorian overview; six independently registered 25-inch crops are selectable separately and load dynamically in the combined view at close zoom. Sheet sources, scale, catalogue date range and control-point estimates are documented in the historical manifest. Missing detail is never synthesized.

Version 7 replaces modern map tiles when a historical base map is chosen, fits its coverage automatically, and leaves unmapped areas blank. The complete 1919 and expanded 1945 OS sheets align to the same geographic extent as the Victorian overview. Optional 1892–1914 NLS County Series mapping adds original 25-inch cartography with explicit coverage gaps; it is reproduced with the permission of the National Library of Scotland (CC BY 4.0). Source and registration details are in the historical manifest. No roads or buildings are invented.

Version 8 adds the 1936 regional overview, centre-sheet provenance and north-up station navigation in scan-only mode. Run the state tests with `node --test tests/*.test.cjs` and browser checks with `python -m unittest discover -s tests` after installing Playwright and Chromium. Set CHROMIUM for a custom executable.
