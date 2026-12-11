# Common Ground: logo handoff

Everything here is final artwork. All lettering has been converted to outlines, so no file needs a font installed or loaded.

## What to use where

| Use | File | Notes |
|---|---|---|
| Landing page hero, light mode | `logo/common-ground-logo-on-light.svg` | For Cream, Card or Cerulean backgrounds. Checked at 600 px wide. |
| Landing page hero, dark mode | `logo/common-ground-logo-on-java.svg` | For the Java page background only (see "Letter colour" below). |
| Hero on Sceptre | `logo/common-ground-logo-on-sceptre.svg` | For Sceptre backgrounds only. |
| Navbar, on the Cerulean awning | `navbar/navbar-icon.svg` | Show at 36 px. Same file in light and dark mode, because the awning is Cerulean in both. |
| Browser tab | `favicon/` | Bubble alone. See "Favicon" below. |
| Square icon, 40 px and larger | `icon/common-ground-icon-*.svg` | Bubble, three dots, two lettered cups. |
| One colour (print, stamps, embroidery) | `*-one-colour.svg`, `*-one-colour-reversed.svg` | Potting Soil on Cream, and Cream on Java. |

PNG copies are in `logo/png/` (600 and 1200 px wide, transparent), `icon/png/` and `navbar/navbar-icon-72.png` (2x for a 36 px slot). Prefer the SVGs.

Open `preview.html` to see every file on its intended background.

## Navbar

```html
<img src="/navbar-icon.svg" alt="" width="36" height="36" style="margin:-4px 0">
```

- 36 px, vertically centred on the same line as the "Common Ground" text and the links.
- The `-4px` vertical margin lets the icon overlap the bar's existing padding so the awning does not get taller. This was measured in a mock-up of the awning, not on the live site: adjust the margin if the real bar has different padding.
- `alt=""` because the words "Common Ground" sit right beside it.
- The navbar icon is a small-size cut of the main icon: the C and G are redrawn as thick strokes and the cups are slightly larger. Do not use it larger than about 48 px; use the files in `icon/` instead.

## Favicon

Put the contents of `favicon/` at the site root and add:

```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
```

- `favicon.svg` switches by itself: Sceptre bubble on light browser themes, Cream bubble on dark ones.
- `favicon.ico` and `favicon-16/32/48.png` are the fallback for browsers without SVG favicon support. They use the Sceptre bubble on a transparent background, which is hard to see on a dark browser tab.
- `apple-touch-icon.png`, `icon-192.png` and `icon-512.png` put the bubble on a Cream square (`icon-tile.svg` is their source).
- `favicon-light.svg` and `favicon-dark.svg` are the two fixed versions, in case you need one.

## Colours

| Name | Hex | Role in the logo |
|---|---|---|
| Sceptre | `#4D0E12` | Bubble and cups on light backgrounds |
| Cream | `#F5EFC6` | Bubble and cups on dark backgrounds; lettering on Sceptre shapes |
| Java | `#231815` | Dark page background; lettering in the on-java file |
| Cerulean | `#A5BCD6` | Second O in "Common"; right-hand dot |
| Blush pink | `#F2A9A0` | First O in "Common"; left-hand dot. **Estimate, to be confirmed against the site.** |
| Lavender | `#C9B3DC` | The o in "Ground"; middle dot (the mix of pink and blue) |
| Potting Soil | `#4A2E27` | One-colour version |

**To swap the blush pink:** find and replace `#F2A9A0` in the SVG files (it appears in the `logo/`, `icon/`, `navbar/` and `favicon/` SVGs), then re-export the PNGs. Or change `BLUSH` in `round7/build_round7.py` and re-run `source/build_handoff.py`.

## Rules

- **Letter colour.** The lettering is filled with the background colour, not cut out. So each file only works on the background in its name: on-light on Cream, Card or Cerulean; on-java on Java; on-sceptre on Sceptre. The same is true of the one-colour files (Cream, and Java).
- Light on dark or dark on light only. Never put the Sceptre logo on Java.
- Do not recolour, stretch, rotate, outline or add effects.
- **Sizes.** Hero: 240 px wide or more. Lettered square icon: 40 px or more. Navbar cut: 28 to 48 px. Below 28 px use the bubble alone.
- **Clear space.** Keep a margin around the logo at least as wide as one cup handle.

## Typeface

- Lettering in the logo: Fredoka SemiBold, converted to outlines. Fredoka is licensed under the SIL Open Font License 1.1, which allows this use; the font file and licence are in `source/fonts/`.
- The "Common Ground" text next to the navbar icon is live site text in Lexend SemiBold, not part of these files.

## Details that are locked

- Hero: one bubble, "Common Ground" at 78% of the bubble's width, tail T2 (medium, slight curve), two cups leaning in with C and G.
- Hero outlines are smoothed for large sizes; the small icons keep slightly more hand-drawn wobble, which is not visible at their sizes.
- The tail and the navbar letters are drawn with rounded strokes, which scale with the artwork.

## Not done

- No trademark search has been carried out. Do one before launch.
- No vector PDF, EPS or AI files; the SVGs open in Illustrator, Figma and Inkscape.
- The navbar fit and the favicon have been checked in mock-ups only, not on the live site.

## Source

`source/build_handoff.py` regenerates the SVGs. It needs Python 3 with fontTools, and the drawing code in the `round7`, `round8`, `round13`, `round14`, `round15` and `round16` folders next to this one.
