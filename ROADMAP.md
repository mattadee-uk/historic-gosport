# Historical atlas roadmap

The railway comes first: verify sites against surviving fabric and mapped rails, then expand town-wide historical layers. Dated source-backed evidence is non-negotiable; uncertain reconstructions and representative activity must be labelled.

## After railway alignment: waterfront and wartime layers

### Lee-on-the-Solent, 1888–1971

- Model the 750 ft (229 m) pleasure pier separately from Lee Tower Pavilion. The [1885 authorising Act](https://www.legislation.gov.uk/ukla/Vict/48-49/104/pdfs/ukla_18850104_en.pdf#page=21) gives a southwest alignment; [September 1928 aerial EPW024420](https://britainfromabove.org.uk/en/image/EPW024420) shows the built pier and its original pavilion. Trace the shore landing and footprint against an era OS sheet tied to Marine Parade/Pier Street junction; the aerial catalogue pin is not a model coordinate. Opened 1888; original seaward pavilion burned 1932; show wartime breach as a distinct state; remove pier after demolition in 1958. [Chronology](https://research.hgt.org.uk/item/lee-on-solent-memorial-garden/), [pavilion-fire context](https://www.geograph.org.uk/photo/213024).
- Add 1935 Art Deco Lee Tower Pavilion next to the shore end: Historic England’s 1936 photography identifies a 100 ft observation tower; other local histories describe 120 ft, so height needs reconciliation. [East entrance](https://historicengland.org.uk/images-books/photos/item/CC47/00931), [southwest beach with pier](https://historicengland.org.uk/images-books/photos/item/CC47/00934), [from the pier](https://historicengland.org.uk/images-books/photos/item/CC47/00937). Infer elevations without inventing unverified rear details. Visible in the 1950s/1960s; local history dates its removal to 1971, archive c.1970. Base dimensions unverified until measured from maps/plans. Primary architectural lead: Yates, Cook & Darbyshire, “New pier buildings”, The Architect and Building News, 27 March 1936, pp. 400–403; folio not yet located. The original 1938-revised LXXXII.NE six-inch sheet (https://maps.nls.uk/view/101441892) traces the 229 m pleasure pier from approx. [-1.20423, 50.80146] to [-1.20692, 50.80033], ±8 m, but does not resolve the pavilion/tower footprint. Distinguish this pier from Stokes Bay ferry pier and Victoria’s usual Royal Clarence Yard landing.

### Stokes Bay, 1944: surveyed foreshore, optional archival vignette

[Historic England Research Report 036-2019](https://historicengland.org.uk/research/results/reports/7695/StokesBayGosport_FiveCenturiesofCoastalDefences) provides the survey and RAF 1946/1948 references. Treat these as anchors, not outlines.

| Feature | OS grid | Approx WGS84 lat, lon |
| --- | --- | --- |
| Hard G1 | SZ58900 98750 | 50.78534, -1.16584 |
| Hard G2 | SZ59260 98625 | 50.78418, -1.16075 |
| Hard G3 / surviving apron | SZ59640 98380 / SZ59640 98410 | 50.78194, -1.15540 / 50.78221, -1.15540 |
| Hard G4 surviving apron | SZ59955 98120 | 50.77957, -1.15098 |
| Phoenix yard 1 centre | SZ59785 98345 | 50.78161, -1.15335 |
| Phoenix yard 2 centre | SZ59455 98525 | 50.78326, -1.15800 |
| Stokes Bay railway pier, land end | SZ60110 97945 | 50.77798, -1.14881 |

Approximate BNG inverse projection and [OS seven-parameter Helmert](https://docs.os.uk/more-than-maps/a-guide-to-coordinate-systems-in-great-britain/from-one-coordinate-system-to-another-geodetic-transformations/approximate-wgs84-to-osgb36-odn-transformation), sanity-checked against modern Pebbles/club references; expect metre-scale datum error; use OSTN15 and georeferenced survey figures before mesh creation. G4’s heading repeats G3’s reference; use G4 apron in report body and verify figure. Sailing club incorporates former control centre. Distinguish aprons/mats and wall traces from historic construction yards and assembled harbour structures in Normandy.

- Yards produced 14 B2 Phoenix caissons, approx. 62 × 13.4 × 10.7 m; use [8 Feb 1944 Royal Museums Greenwich view](https://www.rmg.co.uk/collections/objects/rmgc-object-1244559) for distinct dated construction scene. Build hard outlines from survey figures and RAF frames rather than arbitrary rectangles; [DP276067](https://historicengland.org.uk/images-books/photos/item/DP276067) documents a surviving hard. Documented Canadian embarkation belongs in separately evidenced vignette, not invented wartime animation. Do not add operational routes, timings or guessed unit positions.

### Period streets and ambient motion

- Introduce dated historic roads/shoreline as separate versions with survey/publication dates, attribution and coverage gaps. Before per-decade views, one well-supported operating-era snapshot is better than interpolation or inferring streets from today's map. Trace only where terms allow; check permission before republishing archive imagery or deriving models. [Google Street View policies](https://developers.google.com/maps/documentation/streetview/policies) restrict tracing and derived modelling; use rights-cleared original imagery and [OS OpenData](https://www.ordnancesurvey.co.uk/products/open-data) where appropriate.
- Per scene store valid date range, citations and confidence (documented, inferred, representative). Distinguish representative steamers, period-appropriate vehicles and pedestrians from documented events. Check vessel era/service and mapped routes; do not animate activity along modern-only streets or imply exact recorded departure. Motion optional, density-capped, paused offscreen and reduced-motion aware.
- Priority for pre-war maps: locate rights-cleared detailed OS sheets for 1906–08 and 1931–38; independently georeference and quality-check them. The 1919 regional map is catalogued but not published pending verified control points. The 1945 overlay is an edition snapshot, not a house-by-house change register.

The Stokes Bay railway-ferry model is now constrained to the later OS-derived OSM historic pier way 305438048 (113 m shoreline to head) and the passenger-era form shown by the 1873 pier plan. The original exact passenger footprint remains interpretive. The branch geometry reaches approximately 90 m along the mapped deck; its remaining length is shown as dotted pier extent, not confirmed rails.

The c.1881 public-domain 1:2500 sheet covers southern Gosport, Haslar, and Old Portsmouth (four withheld check points RMSE 9.0 m). It does not cover central terminus or Royal station. Adjacent sheet 83/10 is a candidate for further research.

## Expanded atlas scope (15 December 2026)
Gosport Through Time now targets the whole peninsula, beyond railways: source-backed decade-specific maps from 1900 onwards, documented building footprints, waterfront and community landmarks, and optional immersive 3D exploration. Period people/traffic/vehicles will be illustrative and identified as such, constrained to documented roads and buildings; no invented historic geography. Seek rights-cleared large-scale OS editions (particularly 83/06 and 83/07 pre-war, plus neighbouring sheets) and verified archive imagery; preserve exact survey/edition dates and gaps. The Victorian six-inch mosaic is broad context with six available 25-inch details, not a fully continuous 25-inch set.
