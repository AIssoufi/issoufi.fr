# Screenshots

## Project screenshots

- Each card shows its whole screenshot, in a 16:10 box, in up to four widths: 480, 720, 960 and 1200 px.
- The featured card, as wide as the grid from the `tablet` breakpoint, also needs 1440, 1920, 2400 and 2880 px: on a 2x tablet 1180 px wide held sideways, it shows 1082 px, which take 2164 pixels of the screen, and on a 3x phone 932 px wide held sideways, 834 px, which take 2502. Capture its original at 2x (2880 × 1800 px for a page of 1440 × 900 px).
- The browser downloads the narrowest one that the card needs on its screen: as wide as the card.
- Crop the original to 16:10, then write its files, leaving out the widths above the original (W px):

```bash
for width in 480 720 960 1200; do
  [ "$width" -le W ] && cwebp -q 80 -m 6 -sharp_yuv -resize $width 0 original.png -o public/chess-$width.webp
done
```

- For the featured card, loop over `480 720 960 1200 1440 1920 2400 2880`.

- When the original is narrower than 1200 px and of none of these widths, also write it at its own width:
  `cwebp -q 80 -m 6 -sharp_yuv original.png -o public/chess-W.webp`.
- List the files in the `thumbnails` of the project, each with the width and height of its file, which `Projects.spec.jsx` checks.

## README screenshot

The README shows the English home page in `docs/images/home.webp`, at 1440 × 900 px and at most 70 kB, which `src/docsImages.spec.ts` checks for every image of `docs/images/`.
Capture it again with each release that changes the look of the home page: build that release, run `pnpm preview`, screenshot `/en/` at 1440 × 900 px once the animations end, then write it:

```bash
cwebp -q 80 -m 6 -sharp_yuv home.png -o docs/images/home.webp
```
