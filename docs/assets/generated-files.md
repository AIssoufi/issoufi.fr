# Generated files

These files are committed, and never built by the CI.
Regenerate them after a change of their sources, look at them, and commit them with the change:

| Command         | Writes                                        | Run it after a change of            |
| --------------- | --------------------------------------------- | ----------------------------------- |
| `pnpm og-image` | The link preview image of each language       | the home texts, colors or fonts     |
| `pnpm icons`    | The favicons and the app icons, from the logo | the logo or the colors              |
| `pnpm cv`       | The CV of each language, as a PDF             | a text or a data file that it reads |

- All three run offline in Chromium. With the same Chromium, a run that changes nothing leaves `git status` clean.
- A spec fails when a CV no longer says what the site says, or when an icon no longer draws the logo, pixel by pixel.
- The logo is a lowercase i drawn as two blocks, without a font (`LOGO_BLOCKS` of `src/constants/logo.ts`, on a grid of 64 × 64): its dot, in the lime of `accent-foreground`, over its stem, in `foreground`. Every icon draws it on the `background` of the theme, at the share of its width that it takes of its grid, the dot lit: the SVG favicon on a tile of the whole grid, as the design draws it. The identity of the header draws it too, inline, from the same blocks, its dot blinking a few times once the page loads (`src/App/Sidebar/Identity/Logo`); no icon blinks, since browsers and home screens animate none. The maskable icon keeps it in its safe zone: its farthest corner lies at 35 % of the width from the center, under the 40 % that Android keeps.
- A new language needs its link preview image, the URL of its CV and the texts of its CV. A new icon needs its entry in the icon list and a layout, which a spec matches.
