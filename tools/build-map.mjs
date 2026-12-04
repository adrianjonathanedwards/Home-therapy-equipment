#!/usr/bin/env node
/**
 * Exports the static pickup map (src/assets/map/brno.webp): OpenStreetMap
 * raster tiles stitched into one plate, toned down to the site's palette.
 *
 *   npm run build:map                          # Brno, city view (the default)
 *   npm run build:map -- 49.1951 16.6068 15    # lat lon zoom (once the address is known)
 *
 * Why a picture and not an embedded map: an iframe (Mapy.com, Google) is a third-party
 * script, cookies the privacy page and the cookie banner would have to name, and
 * a hole in the CSP (`frame-src 'none'`, tools/headers.mjs), all to show one city.
 * The plate is an ordinary <Image>: no script, no cookie, no request to a map
 * provider at page load. It links out to Mapy.com for anyone who wants directions.
 * Hermanka does the same (MapaSlot.astro there).
 *
 * Data © OpenStreetMap contributors (ODbL): the plate must carry the visible
 * attribution, which PickupMap.astro renders. A one-off export of ~20 tiles is
 * within the tile usage policy (https://operations.osmfoundation.org/policies/tiles/);
 * tiles are cached in .cache/map/ (gitignored) so reruns do not refetch. Do not
 * turn this into a per-build step.
 *
 * The generated file IS committed, so a normal build needs no network access.
 */
import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const [lat = 49.1951, lon = 16.6068, zoom = 13] = process.argv.slice(2).map(Number);
/* Shown at up to ~600 CSS px: close to 1:1, so the map labels stay readable. */
const W = 720;
const H = 540;
const OUT = 'src/assets/map/brno.webp';
const CACHE = '.cache/map';
const TILE = 256;
/* A generic client name, per the tile policy; no personal or project details. */
const UA = 'static-map-export/1.0 (one-off export of a few tiles)';

/* Web Mercator: world pixel coordinates of the centre at this zoom. */
const scale = TILE * 2 ** zoom;
const cx = ((lon + 180) / 360) * scale;
const rad = (lat * Math.PI) / 180;
const cy = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * scale;
const left = Math.round(cx - W / 2);
const top = Math.round(cy - H / 2);

const tx0 = Math.floor(left / TILE);
const ty0 = Math.floor(top / TILE);
const tx1 = Math.floor((left + W - 1) / TILE);
const ty1 = Math.floor((top + H - 1) / TILE);

mkdirSync(CACHE, { recursive: true });
mkdirSync('src/assets/map', { recursive: true });

const tiles = [];
for (let ty = ty0; ty <= ty1; ty++) {
  for (let tx = tx0; tx <= tx1; tx++) {
    const path = `${CACHE}/${zoom}-${tx}-${ty}.png`;
    if (!existsSync(path)) {
      const url = `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`;
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) {
        console.error(`Tile failed (${res.status}): ${url}`);
        process.exit(1);
      }
      writeFileSync(path, Buffer.from(await res.arrayBuffer()));
      await new Promise((r) => setTimeout(r, 150)); // be gentle
    }
    tiles.push({ input: readFileSync(path), left: (tx - tx0) * TILE, top: (ty - ty0) * TILE });
  }
}

const mosaic = await sharp({
  create: {
    width: (tx1 - tx0 + 1) * TILE,
    height: (ty1 - ty0 + 1) * TILE,
    channels: 3,
    background: '#ffffff',
  },
})
  .composite(tiles)
  .png()
  .toBuffer();

/*
 * The tone: OSM's standard style is loud (orange roads, saturated greens).
 * Flatten the contrast into the light half, then tint (sharp's tint keeps the
 * luminance and replaces the colour) with a cool blue-grey, so it reads as a
 * quiet neutral plate next to the cobalt, labels still legible.
 */
const plate = await sharp(mosaic)
  .extract({ left: left - tx0 * TILE, top: top - ty0 * TILE, width: W, height: H })
  .linear(0.5, 122)
  .tint('#8592a8')
  .webp({ quality: 82 })
  .toBuffer();

writeFileSync(OUT, plate);
console.log(`✓ ${OUT}  ${W}×${H}  z${zoom}  ${lat}, ${lon}  ${(plate.length / 1024).toFixed(1)} kB`);
