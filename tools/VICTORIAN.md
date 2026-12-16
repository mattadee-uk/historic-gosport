# Victorian scan build

The atlas offers one Victorian selection. Four six-inch first-edition sheets (catalogued 1866–1889) provide the overview. Six locally available 25-inch first-edition sheets (catalogued 1867–1881) replace it at closer zoom. The 1892–1914 layer spans a different survey period and retains its own entry.

Download the full PNGs linked from the six Commons item records in victorian-controls.json and name them 02.png, 06.png, 07.png, 10.png, 11.png and 14.png in one directory. All six are public-domain OS scans from British History Online via Wikimedia Commons. The manifest records edition, extent, attribution, named control locations, independent errors and limits for each sheet. Exact survey dates are unverified.

Run `python tools/build-victorian.py /path/to/originals` with Python, GDAL command-line utilities and Pillow. Input SHA-256 checks precede reprojection. GCP coordinates use original-image pixels and WGS84 longitude/latitude. The build transfers the existing registrations to original resolution, then applies a first-order affine warp and cubic interpolation. The 83.14 registration covers the previously audited upper 62.5% of the source. Tiles use the audited rectangular extents, including the Alverstoke crop, and a transparent exterior. The 1024-pixel tile grid uses approximately 0.25 ground metres per pixel. No modern streets, automated reconstruction or local rubber-sheet deformation are used.

The withheld modern landmark checks on the inherited fits give RMS errors of 13.2 m (83.02), 17.6 m (83.06), 7.2 m (83.07), 14.5 m (83.10), 9.0 m (83.11) and 4.3 m (83.14). Each figure uses only two to five points. Harbour checkpoints are on the Portsmouth side. The regional overview gives 31 m RMS and a maximum of 59.1 m. Tile sampling does not improve positional accuracy. Rowner, Daedalus and western Bridgemary lack verified Victorian 25-inch coverage here.

For the other periods, the 1938 Gosport map in Historic England's Post-War Gosport Old Town report (figure 4) credits Landmark Information Group and reserves rights. It was excluded. Hampshire Record Office and Portsmouth Map Library describe large-scale County Series holdings but a reusable digital set for the missing areas has yet to be verified. Hampshire 83.05 (Rowner, inventory date 1910) remains a lead. Keep the one-inch 1919, 1936 and 1945 overviews separately dated.

- [Historic England report](https://historicengland.org.uk/research/results/reports/8821/Post-WarGosportOldTown)
- [Hampshire Record Office holdings](https://www.hants.gov.uk/librariesandarchives/archives/popular-records/local-studies)
- [Portsmouth Map Library holdings](https://library.port.ac.uk/downloads/FILEw600.pdf)
- [Bodleian County Series inventory](https://www.bodleian.ox.ac.uk/sites/default/files/bodreader/documents/media/maplist-4-v2.pdf)
