# Assets

## Background photos

Each page shows a photo behind its content, as two WebP files of `public/`:

| File                     | Size                            | Shown on                      |
| ------------------------ | ------------------------------- | ----------------------------- |
| `projects.webp`          | at most 1920 px wide and 110 kB | tablets and landscape screens |
| `projects-portrait.webp` | 3:4, 1000 px high, under 40 kB  | phones held upright           |

A 32 px placeholder, written as a data URL in the entry of the page in `src/utils/pages.ts`, shows until the photo arrives.
Write the three from the original with [cwebp](https://developers.google.com/speed/webp/docs/cwebp):

```bash
cwebp -q 40 -m 6 -resize 1920 0 original.webp -o public/projects.webp
# Portrait, from an original of W × H px: a 3:4 band at its center,
# x = (W - 3H/4) / 2, width = 3H/4, full height
cwebp -q 40 -m 6 -crop x 0 width H -resize 750 1000 original.webp -o public/projects-portrait.webp
# The placeholder, to write after data:image/webp;base64,
cwebp -q 50 -m 6 -resize 32 0 original.webp -o - | base64
```

## Project screenshots

- Each card shows a screenshot in up to four widths: 480, 720, 960 and 1200 px.
- The browser downloads the narrowest one that the card needs on its screen: as wide as the card, or as a 16:10 screenshot cropped to cover it where the card is narrower (352 px).
- Crop the original to 16:10 at most, then write its files, leaving out the widths above the original (W px):

```bash
for width in 480 720 960 1200; do
  [ "$width" -le W ] && cwebp -q 80 -m 6 -sharp_yuv -resize $width 0 original.png -o public/chess-$width.webp
done
```

- When the original is narrower than 1200 px and of none of these widths, also write it at its own width:
  `cwebp -q 80 -m 6 -sharp_yuv original.png -o public/chess-W.webp`.
- List the files in the `thumbnails` of the project.

## README screenshot

The README shows the English home page in `docs/images/home.webp`, at 1440 × 900 px and at most 50 kB, which `src/docsImages.spec.ts` checks for every image of `docs/images/`.
Capture it again with each release that changes the look of the home page: build that release, run `pnpm preview`, screenshot `/en/` at 1440 × 900 px once the animations end, then write it:

```bash
cwebp -q 80 -m 6 -sharp_yuv home.png -o docs/images/home.webp
```

## Company logos

Square WebP files of 108 px, twice the size they show at:

```bash
cwebp -q 90 -m 6 -sharp_yuv -resize 108 108 original.png -o public/sewan.webp
```

## Fonts

- Inter for the texts and the buttons, Space Grotesk for the name, the job title, the lead line of the about section and the email address, JetBrains Mono for the labels, the menu, the section titles, the dates and the technologies. Saira Stencil One draws the logo of the icons.
- A button takes the font of its parent (`GlobalStyle`), where a browser gives it the system font of its controls.
- The site serves them itself, with their licenses, and requests nothing from Google.
- The build copies each font file of the pages into `assets/` under a hash of its content, which the pages preload and declare, so that browsers keep it a year ([decision 0025](decisions/0025-hashed-web-fonts.md)). The files stay in `public/fonts/`, where the scripts read them.
- No page loads Saira Stencil One, 20 kB for two letters: the header draws the logo as an inline SVG of their outline, which `pnpm icons` writes from the font. The scripts still read its file.
- The CV prints in Montserrat, the font of the first design of the site, from static files of its own (`scripts/cv/fonts/`): a variable font would make its text impossible to select in some PDF readers. Its colors are its own too (`cv-*` in `src/theme/theme.ts`), so that the site can change its look without changing the PDF.
- A new font needs its `woff2` file and its license in `public/fonts/`, and an entry in the font list of the pages in `src/theme/constants.ts`: a spec checks both.

## Generated files

These files are committed, and never built by the CI.
Regenerate them after a change of their sources, look at them, and commit them with the change:

| Command         | Writes                                                  | Run it after a change of                      |
| --------------- | ------------------------------------------------------- | --------------------------------------------- |
| `pnpm og-image` | The link preview image of each language                 | the home texts, photo, colors or fonts        |
| `pnpm icons`    | The favicons, the app icons and the outline of the logo | the logo, its font, its spacing or the colors |
| `pnpm cv`       | The CV of each language, as a PDF                       | a text or a data file that it reads           |

- All three run offline in Chromium. With the same Chromium, a run that changes nothing leaves `git status` clean.
- A spec fails when a CV no longer says what the site says, or when the outline of the logo no longer matches its font.
- The CV says less than the Experiences page and fits on one A4 page (`CV_MAX_PAGES`), which a recruiter reads in a few seconds. It leaves out a company that `experiences.json` marks `cvHidden`, which the page shows alone, and writes each project of a role as one bullet point of that role: its name in bold, then its description, without its status, its bullet points or its technologies.
- The profile that opens a CV is the `summary` of its language in `scripts/cv/.data/cv.json`, one paragraph per entry. It writes the years of experience of the author where a paragraph says `{years}`: in words, from the `numberWords` of that language, or in digits past the last word. `getYearsOfExperience` (`src/utils/career.ts`) counts them from the start of the career, so they change every 1 June, and `scripts/cv/cvs.spec.js` then fails until `pnpm cv` prints the CVs again.
- A CV tags a job title with the `titleLanguage` of its role in `experiences.json`, as the Experiences page does, so that a screen reader reads an English title of the French PDF in English.
- The document information of a CV, which PDF readers show and recruiting tools index, names its author, a title made of the name and the job title of the CV, and the `subject` and `keywords` of its language in `scripts/cv/.data/cv.json`. The CV takes its `jobTitle` from that file too, more senior than the one of the home page, and writes the technologies of the home page after it, on the same line. `pnpm cv` refuses a keyword that the CV does not write, so the information names only what a reader finds in the CV.
- `pnpm cv` fails when the text of a PDF reads a text of the CV out of the order of the page, as applicant tracking systems would read it. Chromium paints a positioned element after the rest of its page, so no element of the CV is positioned.
- Each contact detail of a CV follows a monochrome icon of `scripts/cv/icons/`, in the plum of the site, but the LinkedIn logo, which comes from the menu of the site. The icons are hidden from screen readers and from the tags of the PDF: the text of each detail says what it is, and a spec checks that every icon draws in the color of its text. The contact details, then the site and the LinkedIn profile, share one line under the name.
- The layout of a CV is the one of its owner: the name, then the job title and the technologies of the home page on its line; the contact details; then the profile, the experiences, the skills, and the education beside the spoken languages. Each section title is followed by a thin rule, drawn in CSS so that it adds no character to the text of the PDF, as the dots of the bullet points. Each role writes the name of its company before its title, its period on the right. The skills of a category, and the technologies of the header, read as a sentence, joined by the `conjunction` of the language. A role, a bullet point, a skill and a degree never break across two pages. No check measures the bottom of the page on macOS: look at the PDFs and keep about 15 mm free at the bottom of each. The Chromium of the CI, on Linux, wraps some lines sooner than macOS, each one 4 mm more, and `pnpm cv:check` fails there on a second page: a CV with 3 mm free on macOS did (#531).
- A CV aligns every text on the left and never hyphenates a word, which would reach the text of the PDF cut in two, out of the reach of a keyword search.
- The [CV audit](cv-audit.md) scores the CVs as recruiters and their AI screening agents read them, before and after a change of their content or design.
- A new language needs its link preview image, the URL of its CV and the texts of its CV. A new icon needs its entry in the icon list and a layout, which a spec matches.
