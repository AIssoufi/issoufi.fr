# Architecture

A React single-page app, bundled by Vite.
The build also writes one HTML file per page and language, so that search engines and link previews get the metadata and the content of each page without running JavaScript.

## Pages and languages

- Two pages per language: the home page, in four sections (About, Projects, Experiences and Contact), and the legal page, `/mentions-legales` in both languages; plus an error page for unknown paths.
- The legal page (`src/pages/Legal/`) names the publisher and the host of the site, and says what the site keeps: no cookie, the language chosen with the toggle in `localStorage`, and the time of the last reload for a missing chunk in `sessionStorage`. It also says what becomes of the emails received at the address that it gives, and links to the safeguards of each transfer outside the European Union. A change of any of these changes its texts in the same pull request; `e2e/legal-page.e2e.ts` fails on a cookie or a stored entry that it does not name.
- French at the root (`/`), English under `/en/`. A section is a fragment of the URL (`/en/#projects`).
- The former pages of the projects and the experiences redirect with a 301 to their section (`/projects` to `/#projects`, `public/_redirects`), since shared links and search engines still point to them. The app itself knows no such path.
- The paths match with case, as Cloudflare serves the files: `/EN/` shows the not found page, in French.
- The language toggle, at the end of the row of the location badge at the top of the header, which stays on screen on desktop, opens the same page in the other language, at the same section of the home page, and remembers the choice for the root URL.
- The texts live in `src/i18n/fr/` and `en/`: the type-check refuses a text missing from either.
  Those of the app sit in `app.ts`; the full texts of the experiences, which only the CV prints, in `experiences.ts`.
  `src/i18n/fr.ts` and `en.ts` gather every text, for the tests and the scripts.
- A text that sets some of its words apart marks them with tags, such as `Développeur fullstack <accent>senior</accent>`: `RichText` (`src/components/RichText/`) renders each tag with the element it is given, and `removeTranslationTags` (`src/utils/strings.ts`) reads the text without them.
  The `Trans` component of react-i18next did it before, for 3.7 kB gzip more in the first load of the home page, which has a budget (`scripts/ci/constants/bundle.mjs`).
- The data of a section (projects, experiences) lives in a JSON file next to it, with translation keys instead of texts.

## Static pages

The build writes one HTML file per page and language, each with:

- its title, description, canonical URL and links to the other language;
- Open Graph tags and a link preview image in its language;
- structured data about the site and its owner.

It also writes:

- a not found page per language, which Cloudflare serves with a real 404 status;
- the sitemap, a web app manifest per language and the HTTP headers of Cloudflare.

A new route needs its entry in `src/utils/pages.ts`: without its HTML file, a reload returns a 404.

## Rendering at build time

- The build renders the app at the path of each page, in its language, and writes it into the HTML file with its styles: the page shows before any script runs, and without JavaScript.
- React then hydrates it: it takes over the elements of the page instead of drawing them again.
- The render runs in Node.js, in a thread of its own, through a Vite environment with the plugins that the app needs (`vite/prerender/`).
- Cloudflare hides the email addresses of the HTML that it serves at `issoufi.fr`, and a script of its own shows them again: without JavaScript, a visitor reads `[email protected]`. The build writes the address of the legal page between the comments that keep it as it is ([Email Address Obfuscation](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)). Only production shows the difference; the home page waits for [#731](https://github.com/AIssoufi/issoufi.fr/issues/731).
- What depends on the visitor waits for the hydration: the year of the footer and the years of experience of the About section, which the build counts up to its own month (`useToday`), the section that the language links keep, and the path typed on the not found page, whose language links lead to the home until then (`useIsHydrated`).
- Without JavaScript, the menu still leads to every section and the toggle of the header to the other language: the language switch is made of links, and on phones two links stand for the burger button, which open and close the menu through the fragment of the URL (`#menu`).
  Their styles sit in a `(scripting: none)` media query, which a browser that runs scripts never matches, so nothing changes there; a browser that does not know it, such as Safari before 17, shows the burger button, which then does nothing, and Firefox 113 to 120, which knows it but not `:has()`, opens the menu but shows no cross to close it.
  Such a browser downloads every thumbnail at once, since browsers lazy load no image without scripts.
- The Experiences section shows the three latest jobs, then a button that unfolds the others in place.
  The build writes every card, the earlier ones hidden by their styles rather than left out, so nothing moves when React takes over, even for a visitor who lands on a later section.
  Without JavaScript, the same `(scripting: none)` query shows every job and hides the button; a browser that does not know it shows the three latest only, with a button that does nothing.
- Each styled component gets an id from its module and its place in it, so the classes of the build are those that the browser computes.
- Every Suspense boundary stays in place: React would move a large one to the end of the page, with an inline script that the Content Security Policy blocks.
- The browser renders the app from scratch where the file holds another page than the one of its path: at the root URL that redirects to the stored language, on the not found pages, rendered without a path, and in the standalone build, whose page holds no render.

## Loading

- The home page ships in the main bundle; the legal page and the not found page load on demand, each from its own chunk.
- Each HTML file preloads the chunks of its page.
- The libraries sit in a chunk of their own, which changes less often than the site, so browsers keep it longer. The runtime of Rolldown, which the main chunk and those of these pages use, sits in a small chunk of its own.
- The build drops the comments and the indentation of the CSS templates of the app, which styled-components reads in the scripts (`minifyStyledCss`). The render at build time runs it too, since the classes derive from the text of each template. A template with a `//` comment or an escape stays as it is.
- The first paint of a page that the build rendered needs only its HTML and its fonts: its scripts download at a low priority, since they only hydrate what already shows.
- The thumbnails of the projects download at a low priority, each once it nears the screen.
- A project animation, an animated AVIF image, downloads only after the first load of the page, once its card has stayed on the screen for 750 ms, so that a jump through the navigation downloads none of the animations it passes over: it shows over the screenshot once loaded, has a button that hides it until the visitor plays it again, and never downloads for a visitor who asks to reduce motion or in a browser without `IntersectionObserver` ([assets](assets/project-animations.md)).
- A page opened before a deployment reloads once when its chunk is gone.

## Behavior

- A page that fails shows a message with a reload button, beside a header that keeps working.
- On desktop, from 1200 px wide, the header is the left column of the page, as high as the screen, which stays in place while the sections scroll beside it: the identity, the menu of the sections, then the CV and the profiles.
- The identity says who the site is about before any scroll: his name, his job title and his main technologies. The page titles, the descriptions, the link preview image, the installed app and the CVs name the same job, which specs check.
- The identity starts with the logo (`Logo`), in a tile before the location badge, on every page and at every width. Once the page is hydrated, the dot of its i blinks four times like the cursor of a terminal, in 4.4 s, then stays lit: under the 5 s after which WCAG 2.2.2 would ask for a control that stops it. It stays lit without JavaScript and for a visitor who reduces motion, and takes the text color of the palette in forced colors mode. Screen readers skip it, since the name beside it says whose site it is. On every page but the home page, it is a link to the home page, which they read as such.
- Below, the header sits at the top of the page, and the menu hides behind a burger button that stays at the top right corner of the screen. Open, the menu covers the page, stops it from scrolling, and closes with `Escape`, the burger or one of its links.
- The menu marks the section on screen, which two `IntersectionObserver`s tell while the page scrolls.
- A link of the menu scrolls to its section, smoothly unless the visitor reduces motion, and moves the keyboard focus there.
- A link to another page opens it from its top, at once, with the keyboard focus on its heading (`PageHeadingFocus`), even when the page before was still scrolling to that link. The Back button leads to the place that the visitor left.
- Behind the page, a canvas follows the mouse (`PointerField`): a grid of dots shows around it only, lit in the accent near it and bent away from it, under a soft glow that trails it, and a click sends a ripple through the dots. It draws only while something moves. It stays empty on a touch screen and hidden in forced colors mode; with reduced motion, it lights the dots under the mouse without moving them.
- The cards of the jobs and the projects, and the contact panel, glow under the mouse around the point that it hovers: faint on their fill, bright on their border. They also rise and tilt in 3D, the side under the mouse coming forward, follow it as it moves, and settle back flat with a small overshoot once it leaves. A touch screen and a visitor who reduces motion keep them flat.
- Toggle buttons above the project cards ("Tout", "Design system", "API"), each with its number of projects, show only the projects that have a design system or an API address.
  The filter is a state of the page: the build renders every card, with "Tout" pressed, and without JavaScript the buttons hide (`(scripting: none)`) and every card shows. A browser that does not know that query, such as Safari before 17, shows the buttons, which then do nothing.
- The contact panel writes the email address, which opens the mail app, and a Copy button beside it, which puts the address in the clipboard and reads "Copied" in the accent for 1.6 s, then goes back to its usual colors; a failed copy never says so. The button shows once the page is hydrated, and only where the Clipboard API exists (a page served over HTTPS or on localhost), since the build cannot know the browser.
- A skip link, first in the page, leads the keyboard to the content.
- The footer holds the copyright, with the year of the visitor, and the link to the legal page.

## Browsers

- The build targets the browsers of 2023 on: Chrome and Edge 111, Firefox 114, Safari 16.4.
- The app is type-checked against these browsers, and the tests and tools against Node.js 26.
