/**
 * Generates the three fixed images in public/ that astro:assets cannot make:
 *
 *   public/favicon.png            48x48 browser tab icon
 *   public/apple-touch-icon.png   180x180 home-screen icon
 *   public/og-default.jpg         1200x630 social share card
 *
 * All three must live at a stable, un-fingerprinted URL. A share card is fetched by a
 * scraper that never runs our HTML through a build, and iOS asks for
 * /apple-touch-icon.png by convention even when the <link> is present. So these
 * are committed outputs, not build artefacts – this script is run by hand when
 * the logo changes, and the results are committed.
 *
 *   node tools/build-icons.mjs
 *
 * sharp comes in with Astro; there is no extra dependency here.
 *
 * ⚠ NOT WIRED INTO `npm run build` on purpose. It would add a sharp render to
 * every CI build to reproduce three files that change perhaps once a year, and
 * a Pages build that silently regenerates committed assets is a build that can
 * differ from what was reviewed.
 */
import sharp from 'sharp';
import { statSync } from 'node:fs';

/* The source logo, 1024x1024 RGBA. The pale-cyan rounded square is part of the
   artwork, so the corners are transparent and the mark keeps its own ground. */
const LOGO = 'client-source/logo/pujcovna_logo.png';

/* Pale cyan of the logo's rounded square (the "led" token). iOS composites a
   transparent icon onto black, so the apple-touch icon has to carry its own ground. */
const ICON_GROUND = '#E6F7F9';

/* Share-card ground (the "papir" token) and ink (the "inkoust" family). */
const OG_GROUND = '#FFFCF8';
const OG_INK = '#0F3A40';
const OG_W = 1200;
const OG_H = 630;
const OG_LOGO_H = 360;
/* Logo sits left of centre; the text block sits to its right. */
const OG_LOGO_X = 170;

const OG_TITLE = 'Home therapy equipment';
const OG_SUBTITLE = 'Pronájem terapeutických přístrojů · Brno';

async function main() {
  await sharp(LOGO)
    .resize(48, 48, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile('public/favicon.png');

  await sharp(LOGO)
    .resize(180, 180, { kernel: 'lanczos3' })
    .flatten({ background: ICON_GROUND })
    .png({ compressionLevel: 9 })
    .toFile('public/apple-touch-icon.png');

  /* Text is an SVG overlay rather than a baked-in image, so the wording can change
     without re-drawing anything. Generic font families: sharp/librsvg uses whatever
     fonts the build machine has, and the card is only ever a social preview. */
  const textBlock = `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}">
  <text x="600" y="300" font-family="Georgia, 'Times New Roman', serif" font-weight="700"
        font-size="40" fill="${OG_INK}">${OG_TITLE}</text>
  <text x="600" y="350" font-family="Arial, Helvetica, sans-serif" font-size="26"
        fill="${OG_INK}">${OG_SUBTITLE}</text>
</svg>`;

  const logoBuffer = await sharp(LOGO)
    .resize({ height: OG_LOGO_H })
    .png()
    .toBuffer();

  /* JPEG, not WebP. Facebook, X, LinkedIn, Slack and Discord all read WebP now;
     WhatsApp still does not reliably, and that is the channel a Czech guest is
     most likely to share in. mozjpeg buys ~15% at the same quality. */
  await sharp({
    create: { width: OG_W, height: OG_H, channels: 3, background: OG_GROUND },
  })
    .composite([
      { input: logoBuffer, left: OG_LOGO_X, top: Math.round((OG_H - OG_LOGO_H) / 2) },
      { input: Buffer.from(textBlock), left: 0, top: 0 },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile('public/og-default.jpg');

  for (const f of ['public/favicon.png', 'public/apple-touch-icon.png', 'public/og-default.jpg']) {
    console.log(`${f}  ${(statSync(f).size / 1024).toFixed(1)} kB`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
