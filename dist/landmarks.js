// The pier is an alignment and the tower is a location reference, not a building footprint.
window.atlasLandmarks = {
 pier: {
  name:"Lee pleasure pier", era:"1910", map:"os-1892-1914-peninsula", center:[-1.20557,50.8009], zoom:16.7,
  geometry:{type:"LineString",coordinates:[[-1.20423,50.80146],[-1.20692,50.80033]]},
  note:"Opened in 1888. The line shows the 229 m pier on its pre-war alignment (approximately ±8 m), using the 1938 revision. The seaward pavilion stood until 1932. Deck width, piles and pavilion elevations are unmeasured.",
  sources:[["OS Hampshire LXXXII.NE","https://maps.nls.uk/view/101441892"],["1928 aerial record","https://britainfromabove.org.uk/en/image/EPW024420"]]
 },
 tower: {
  name:"Lee Tower Pavilion",era:"1952",map:"os-solent-1945",center:[-1.20423,50.80146],zoom:16.8,
  geometry:{type:"Point",coordinates:[-1.20423,50.80146]},
  note:"The marker identifies the shore end of the pier. Lee Tower stood alongside it from 1935 until about 1970–71. Historic England records a 100 ft observation tower. Its precise base and roof plan are unresolved.",
  sources:[["Historic England, east entrance and observation platform","https://historicengland.org.uk/images-books/photos/item/CC47/00931"],["Hampshire Gardens Trust chronology","https://research.hgt.org.uk/item/lee-on-solent-memorial-garden/"]]
 },
 church: {
  name:"St Mary’s, Alverstoke",era:"1881",map:"os-alverstoke-victorian",center:[-1.14796,50.78570],zoom:18.4,
  geometry:{type:"Polygon",coordinates:[[[-1.1482766, 50.7857008],
   [-1.1482612, 50.7857124],
   [-1.1482277, 50.7857127],
   [-1.1482153, 50.7857223],
   [-1.1481236, 50.7857345],
   [-1.1481173, 50.7857441],
   [-1.1480961, 50.7857347],
   [-1.1479984, 50.785743],
   [-1.1480009, 50.7857756],
   [-1.1479551, 50.7857817],
   [-1.1479464, 50.785751],
   [-1.147925, 50.785755],
   [-1.1479273, 50.7858011],
   [-1.1478418, 50.7858093],
   [-1.147833, 50.7857863],
   [-1.1477902, 50.7857923],
   [-1.1477931, 50.7858019],
   [-1.1476679, 50.7858104],
   [-1.1476424, 50.7856935],
   [-1.1477005, 50.7856854],
   [-1.1476921, 50.7856374],
   [-1.1478113, 50.7856232],
   [-1.1478055, 50.7856021],
   [-1.1478972, 50.7855938],
   [-1.1479054, 50.7856495],
   [-1.1481039, 50.7856328],
   [-1.1481195, 50.7856135],
   [-1.1482264, 50.7856013],
   [-1.148238, 50.7856396],
   [-1.1482532, 50.7856434],
   [-1.1482438, 50.7856607],
   [-1.1482766, 50.7857008]]]},
  note:"First-edition OS ground plan, catalogued 1867–1881. The 8 m extrusion illustrates the outline. Height and roof form were not measured. The 1885 nave and 1906 western tower belong to later building phases.",
  sources:[["OS Hampshire LXXXIII.10","https://commons.wikimedia.org/wiki/File:Map_of_Portsmouth_and_its_Environs_OS_Map_name_083-10,_Ordnance_Survey,_1867-1881.png"],["Historic England, listed building 1232651","https://historicengland.org.uk/listing/the-list/list-entry/1232651"]]
 }
};
