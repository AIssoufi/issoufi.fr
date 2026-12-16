# Paquet de design : nouvelle animation de Puissance 4 (2026-12-16)

## Replace the Connect Four loop and its screenshots with the sharper remote game

**Priority**: P2

### Context

The Connect Four card plays `public/connect-four.avif`, a 1280 × 800 px recording whose source is lost, and since #662 its four screenshots are written from that file's first frame. The frame is soft, it shows the mouse pointer, and the two screens are small in the card. The designer rendered a new loop from the mockups of the remote game: Issoufi's computer and Karim's phone side by side, sharp at every size of the card.

### What the loop shows

On both screens at once, from coup n° 8: Karim drops in column 3, Issoufi plays column 2 and threatens four in a row on the bottom line, Karim blocks in column 1, Issoufi plays column 4. Titles, cards, token counts and « Karim vise la colonne N » follow each move. The last 0.6 s fade back to the first frame, so the loop has no jump. 960 × 600 px, 30 frames a second, 10 s, 67 kB, `avis` brand.

### To do

1. Copy `connect-four.avif` of this package to `public/connect-four.avif`, byte for byte.
2. Copy the four `connect-four-{480,720,960,1200}.webp` to `public/`, byte for byte. They come from `connect-four-original.png` (2880 × 1800 px, the first frame rendered at scale 2) with the `cwebp` loop of `docs/assets.md`.
3. In `docs/assets.md`, section « Project animations »: replace « The animation of Connect Four came at 1280 × 800 px, and stays so. » and the line on the screenshots of Connect Four (« the recording is lost ») with one line: the loop and its screenshots were rendered from the mockups of the remote game (`Distance` and `DistanceMobile`), the screenshots from the first frame at scale 2. Update the figure of Connect Four in the line of `e2e/project-animation-frames.e2e.ts` with the one the test measures.
4. Keep `source/` out of the repository: it is there to render the loop again (it needs the fonts of the mockups and Playwright).

### Acceptance criteria

- `public/connect-four.avif` and the four screenshots are the files of this package, byte for byte, and keep their names.
- `Projects.spec.jsx` passes (animated AVIF, 16:10, 6 to 15 s, under 500 kB) and `e2e/project-animation-frames.e2e.ts` passes for Connect Four (the first frame differs from the 480 px screenshot on about 0.4 % of its pixels).
- On the home page, the Connect Four card fades in its loop without a jump, its pause button shows the same screen, and under reduced motion the card shows the screenshot only.
- `pnpm lint`, `pnpm test`, `pnpm size` (no warning) and the visual tests pass.

### Files of the package

| File | Replaces |
| --- | --- |
| `connect-four.avif` | `public/connect-four.avif` |
| `connect-four-480.webp`, `-720`, `-960`, `-1200` | the same files of `public/` |
| `connect-four-original.png` | nothing: the source of the screenshots |
| `source/render.py`, `source/drive.js`, `source/Distance.html`, `source/DistanceMobile.html` | nothing: how the loop was rendered |
