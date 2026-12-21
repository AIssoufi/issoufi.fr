# Assets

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

## Project animations

- Every card plays a short silent loop of its project over its screenshot, which stays under it: an animated AVIF image, which repeats forever. It downloads only once the first load of the page has ended and its card has stayed on the screen for 750 ms (`ANIMATION_LOAD_DELAY_MS`), longer than a smooth scroll of the navigation keeps a card it passes over there, and fades in once loaded. The browser stops drawing it while its card is off the screen.
- Once it shows, a round button in the corner of the screenshot pauses it and plays it again (WCAG 2.2.2, level A): always shown on a touch screen, shown on the hover of the card or the keyboard focus under a pointer, and named after the project. An image cannot hold one of its frames, so the pause hides the animation and shows the screenshot again, as WCAG 2.2.2 allows ("pause, stop, or hide"). A pause of the visitor holds when the card leaves the screen and comes back. A visitor who asks to reduce motion never downloads one and gets no button, nor does a browser without `IntersectionObserver`, and a browser that cannot decode the file keeps the screenshot, without a button (`ProjectAnimation`, `PlayPauseButton`).
- An animated AVIF weighs about what the videos it replaced weighed ([#608](https://github.com/AIssoufi/issoufi.fr/issues/608)). On the 15 seconds of the first animation of the calculator at 960 × 600 px, a GIF weighed 7.4 MB at 30 frames a second and 4.9 MB at 15, an animated WebP 1.55 MB at quality 75 and 30 frames, and 695 kB at quality 50 and 15, both over 500 kB, against 239 kB for the AVIF, 312 kB for the MP4 and 280 kB for the WebM of the former video. The Chromium and the WebKit of the browser tests play it.
- Keep them light: 960 × 600 px at 30 frames a second, 6 to 15 seconds, and at most 500 kB a file, the size above which `pnpm size` warns (`LARGE_FILE_BYTES`). `Projects.spec.jsx` checks that weight, that each file is an animated AVIF (the `avis` brand) of 16:10 whose loop lasts 6 to 15 seconds (the `mdhd` box of its track), and the widths of the Fanal files. A screen recording needs no more for a card of one column.
- The Fanal card spans the whole grid, up to 1082 px wide, so 2164 pixels on a high-density screen: from 520 px wide, its animation keeps the 1440 × 900 px of the recording, 272 kB, so that it looks as sharp as its screenshot ([#589](https://github.com/AIssoufi/issoufi.fr/issues/589)). Under 520 px, a phone, the card is narrower than 480 px, so the 960 × 600 px version, 217 kB, is as sharp on a screen of density 2 ([#596](https://github.com/AIssoufi/issoufi.fr/issues/596)): `fanal-960.avif` for every screen, after `fanal-1440.avif` for the screens of 520 px and wider.
- Put them at the root of `public/` (`/calculator.avif`), never in a subfolder: the standalone build rewrites the URLs of the files at the root of `public/` only. A new version of an animation takes the name of the old one: the files of `public/` keep the default cache policy of Cloudflare Pages, which revalidates them (`HEADER_RULES`, `vite/constants/headers.ts`).
- Frame the recording like the screenshot of the card, header and logo included, so that the animation fades in over it without a jump of framing: the calculator, first framed tight on its keypad and its history, was recorded again so, 10.4 seconds and 122 kB ([#647](https://github.com/AIssoufi/issoufi.fr/issues/647)).
- Write the screenshot from the first frame of the recording, so that the fade changes nothing of the picture: it is also what a visitor sees once the animation is paused, under reduced motion and without JavaScript. `e2e/project-animation-frames.e2e.ts` checks that the first frame of each animation differs from the 480 px screenshot of its card on at most 5 % of its pixels: 0.05 % for the chess game, 0.2 % for Connect Four, 2.8 % for the calculator, 1.2 % for Fanal and 1.2 % for Pedalboards ([#662](https://github.com/AIssoufi/issoufi.fr/issues/662), [#676](https://github.com/AIssoufi/issoufi.fr/issues/676), [#679](https://github.com/AIssoufi/issoufi.fr/issues/679), [#655](https://github.com/AIssoufi/issoufi.fr/issues/655)).
- The loop of Connect Four and its screenshots were rendered from the mockups of the remote game (`Distance` and `DistanceMobile`), not recorded: the screenshots from its first frame rendered at scale 2, 2880 × 1800 px, with the `cwebp` loop of the screenshots ([design package](design/2026-12-16-connect-four-animation/TICKETS.md), [#679](https://github.com/AIssoufi/issoufi.fr/issues/679)).
- The loop of Pedalboards was recorded on the live site with the screencast of Playwright, at 1440 × 900 px in the dark theme, with a board of three pedals already saved and a drawn pointer: a search for "chorus", a click on "Add to board" of CS Chorus 1, then the board, where Distortion is bypassed and turned on again, 13 seconds and 127 kB. Its screenshots come from a capture of the catalogue taken just before the screencast starts, with the pointer off the screen ([#655](https://github.com/AIssoufi/issoufi.fr/issues/655)).
- A card wider than its recording, such as Fanal up to 2880 px, gets a capture of the same screen at 2x instead: for Fanal, the demo dashboard « Bonjour Visiteur » (« Essayer la démo »), at 1440 × 900 px and scale 2, in French and the light theme, the pointer away from any control, taken from the same build and on the same day as the recording. The demo starts again each night from the date of the day, so a capture taken another day shows another date, other figures and other posts than the first frame; if a new capture differs on more than 5 % of the pixels, record the animation again from that screen.
- Record the screen with Playwright at 1440 × 900 px, then encode the file from the recording, cutting its start, with the `avifenc` of libavif (`brew install libavif`) at quality 50: quality 60 weighed 47 % more on the calculator. For the 1440 version of the Fanal card, leave `scale=960:600:flags=lanczos,` out:

```bash
ffmpeg -ss 1.3 -i recording.webm -vf "scale=960:600:flags=lanczos,fps=30" -pix_fmt yuv420p \
  -f yuv4mpegpipe - | avifenc --stdin -j all -s 4 -q 50 public/calculator.avif
```

- The chess card plays the loop that the designer recorded on the local game of https://chess.issoufi.fr/partie/locale, in the dark theme, on 2026-12-15 ([#649](https://github.com/AIssoufi/issoufi.fr/issues/649)): after 1. e4 e5, the Scholar's mate up to the victory card, the gold glow of the board and the confetti, then the last half second fades back to the first frame, so that the loop has no visible jump. Its screenshots are written from that first frame, a capture at 1440 × 900 px. Unlike the others, the file was encoded with `ffmpeg` and SVT-AV1 (`-c:v libsvtav1 -preset 6 -crf 42`), from the raw Playwright recording at 1440 × 900 px, cut from 7.9 s for 14.5 s, with a fade of 0.5 s back to its first frame: 960 × 600 px, 30 frames a second, 14.6 s and 188 kB. A later encoding may use `avifenc` as for the others, as long as it keeps the loop without a jump and stays under 500 kB. The recording stays out of the repository, as for the other animations.
- The Fanal card plays the loop that the designer recorded on 2026-12-16 ([#676](https://github.com/AIssoufi/issoufi.fr/issues/676)), from `AIssoufi/fanal` at `c15df56` built with its demo data (`pnpm --filter @fanal/web build:mocks`) rather than from https://fanal.issoufi.fr/, in French, at 1440 × 900 px. It shows the dashboard « Bonjour Visiteur » for 1.8 s; then a pointer, drawn by a script injected into the page since a headless browser draws none, clicks « Nouvelle publication », selects Maison Lumen on Facebook and on LinkedIn, types a post that the preview writes as it goes, schedules it on 17 December at 18:00 and submits it for approval, up to the window « Publication soumise ». The last half second fades back to the first frame, which the last frame matches on 99.96 % of its pixels, so that the loop has no visible jump. Its screenshots are written from a capture of the same dashboard at scale 2 (2880 × 1800 px). Like the chess loop, it was encoded with `ffmpeg` and SVT-AV1 (`-c:v libsvtav1 -preset 6`, `-crf 40` for the 1440 version and `-crf 42` for the 960 one, scaled with `lanczos`), from the frames of the screencast of Chrome rather than a video; the part from the click on « Nouvelle publication » to the end of the scroll back up plays 1.2 times faster than recorded: 30 frames a second, 14.4 s, 272 kB at 1440 × 900 px and 217 kB at 960 × 600 px.
- To record a game again, click the centers of the squares with `page.mouse`: `locator.click()` waits for each square to be stable, which stretched the game of [#645](https://github.com/AIssoufi/issoufi.fr/issues/645) to 16 s. Cut the start after the first frame drawn in the fonts of the app, a few frames after the board, so that no loop starts in the fallback font.

- Without the recording, encode it from the MP4 of the former video, which the history keeps: the files of [#608](https://github.com/AIssoufi/issoufi.fr/issues/608) came so from `git show dd595507:public/<name>.mp4 > <name>.mp4`, then `ffmpeg -i <name>.mp4 -pix_fmt yuv420p -f yuv4mpegpipe - | avifenc --stdin -j all -s 4 -q 50 public/<name>.avif`.

- List the files in the `animations` of the project, each with its `url`. A file for some screens only adds their media query in its `media`, such as `(min-width: 520px)`, and comes before the file for every screen, without `media`, which ends the list (`Projects.spec.jsx` checks it). `ProjectAnimation` makes them the `source` elements and the `img` of a `picture`: the browser takes the first file whose media query matches, and the `img` when none does. The Content Security Policy needs no change: its `img-src 'self'` lets the site show its own images.

## README screenshot

The README shows the English home page in `docs/images/home.webp`, at 1440 × 900 px and at most 70 kB, which `src/docsImages.spec.ts` checks for every image of `docs/images/`.
Capture it again with each release that changes the look of the home page: build that release, run `pnpm preview`, screenshot `/en/` at 1440 × 900 px once the animations end, then write it:

```bash
cwebp -q 80 -m 6 -sharp_yuv home.png -o docs/images/home.webp
```

## Fonts

- Inter for the texts and the buttons, Space Grotesk for the name, the job title, the lead line of the about section and the email address, JetBrains Mono for the labels, the menu, the section titles, the dates and the technologies.
- A button takes the font of its parent (`GlobalStyle`), where a browser gives it the system font of its controls.
- The site serves them itself, with their licenses, and requests nothing from Google.
- The build copies each font file of the pages into `assets/` under a hash of its content, which the pages preload and declare, so that browsers keep it a year ([decision 0025](decisions/0025-hashed-web-fonts.md)). The files stay in `public/fonts/`, where the scripts read them.
- The CV prints in Montserrat, the font of the first design of the site, from static files of its own (`scripts/cv/fonts/`): a variable font would make its text impossible to select in some PDF readers. Its colors are its own too (`cv-*` in `src/theme/theme.ts`), so that the site can change its look without changing the PDF.
- A new font needs its `woff2` file and its license in `public/fonts/`, and an entry in the font list of the pages in `src/theme/constants.ts`: a spec checks both.

## Generated files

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
- The CV says less than the Experiences section and fits on one A4 page (`CV_MAX_PAGES`), which a recruiter reads in a few seconds. It leaves out a company that `experiences.json` marks `cvHidden`, which the site shows alone, and writes each project of a role as one bullet point of that role: its name in bold, then its description, without its status, its bullet points or its technologies.
- The profile that opens a CV is the `summary` of its language in `scripts/cv/.data/cv.json`, one paragraph per entry. It writes the years of experience of the author where a paragraph says `{years}`: in words, from the `numberWords` of that language, or in digits past the last word. `getYearsOfExperience` (`src/utils/career.ts`) counts them from the start of the career, so they change every 1 June, and `scripts/cv/cvs.spec.js` then fails until `pnpm cv` prints the CVs again.
- A CV tags a job title with the `titleLanguage` of its role in `experiences.json`, so that a screen reader reads an English title of the French PDF in English.
- The document information of a CV, which PDF readers show and recruiting tools index, names its author, a title made of the name and the job title of the CV, and the `subject` and `keywords` of its language in `scripts/cv/.data/cv.json`. The CV takes its `jobTitle` from that file too, more senior than the one of the home page, and writes the technologies of the home page after it, on the same line. `pnpm cv` refuses a keyword that the CV does not write, so the information names only what a reader finds in the CV.
- `pnpm cv` fails when the text of a PDF reads a text of the CV out of the order of the page, as applicant tracking systems would read it. Chromium paints a positioned element after the rest of its page, so no element of the CV is positioned.
- Each contact detail of a CV follows a monochrome icon of `scripts/cv/icons/`, in the plum of the site. The icons are hidden from screen readers and from the tags of the PDF: the text of each detail says what it is, and a spec checks that every icon draws in the color of its text. The contact details, then the site and the LinkedIn profile, share one line under the name.
- The layout of a CV is the one of its owner: the name, then the job title and the technologies of the home page on its line; the contact details; then the profile, the experiences, the skills, and the education beside the spoken languages. Each section title is followed by a thin rule, drawn in CSS so that it adds no character to the text of the PDF, as the dots of the bullet points. Each role writes the name of its company before its title, its period on the right. The skills of a category, and the technologies of the header, read as a sentence, joined by the `conjunction` of the language. A role, a bullet point, a skill and a degree never break across two pages. No check measures the bottom of the page on macOS: look at the PDFs and keep about 15 mm free at the bottom of each. The Chromium of the CI, on Linux, wraps some lines sooner than macOS, each one 4 mm more, and `pnpm cv:check` fails there on a second page: a CV with 3 mm free on macOS did (#531).
- A CV aligns every text on the left and never hyphenates a word, which would reach the text of the PDF cut in two, out of the reach of a keyword search.
- The [CV audit](cv-audit.md) scores the CVs as recruiters and their AI screening agents read them, before and after a change of their content or design.
- A new language needs its link preview image, the URL of its CV and the texts of its CV. A new icon needs its entry in the icon list and a layout, which a spec matches.
