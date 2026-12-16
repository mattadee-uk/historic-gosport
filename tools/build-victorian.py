"""Build detailed Victorian tiles. Input directory holds Commons originals as 02.png, etc."""
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'dist/data/historical/victorian-detail'
TILE = 1024
RADIUS = 6378137

def project(lat, lon):
    return RADIUS * math.radians(lon), RADIUS * math.asinh(math.tan(math.radians(lat)))

def build(row, inputs, work):
    number = row['number']
    source = inputs / (number + '.png')
    if hashlib.sha256(source.read_bytes()).hexdigest() != row['sha256']:
        raise ValueError(f'Original scan checksum mismatch for {number}')
    controls = [arg for gcp in row['gcps'] for arg in ['-gcp', *map(str, gcp)]]
    vrt = work / 'source.vrt'
    raster = work / 'registered.tif'
    subprocess.run(['gdal_translate', '-q', '-of', 'VRT', '-a_srs', 'EPSG:4326', *controls, source, vrt], check=True)
    sw, ne = row['bounds']
    west, south = project(*sw)
    east, north = project(*ne)
    # 0.4 projected metres is about 0.25 ground metres at Gosport.
    width, height = round((east-west)/0.4), round((north-south)/0.4)
    subprocess.run(['gdalwarp','-q','-overwrite','-order','1','-r','cubic','-dstalpha','-t_srs','EPSG:3857',
                    '-te', *map(str,[west,south,east,north]), '-ts',str(width),str(height),vrt,raster],check=True)
    folder = DEST / number
    folder.mkdir(parents=True,exist_ok=True)
    with Image.open(raster) as im:
        for y in range(0,height,TILE):
            for x in range(0,width,TILE):
                tile = im.crop((x,y,min(x+TILE,width),min(y+TILE,height)))
                tile.save(folder / f'{x//TILE}-{y//TILE}.webp',quality=90,method=4)
    return dict(number=number,width=width,height=height,tileSize=TILE)

if __name__ == '__main__':
    rows=json.loads(Path(__file__).with_name('victorian-controls.json').read_text())
    with TemporaryDirectory() as temp:
        layouts=[build(row,Path(sys.argv[1]),Path(temp)) for row in rows]
    (DEST/'layout.json').write_text(json.dumps(layouts,indent=2)+'\n')
