# Fonts

- Inter for the texts and the buttons, Space Grotesk for the name, the job title, the lead line of the about section and the email address, JetBrains Mono for the labels, the menu, the section titles, the dates and the technologies.
- A button takes the font of its parent (`GlobalStyle`), where a browser gives it the system font of its controls.
- The site serves them itself, with their licenses, and requests nothing from Google.
- The build copies each font file of the pages into `assets/` under a hash of its content, which the pages preload and declare, so that browsers keep it a year ([decision 0025](../decisions/0025-hashed-web-fonts.md)). The files stay in `public/fonts/`, where the scripts read them.
- The CV prints in Montserrat, the font of the first design of the site, from static files of its own (`scripts/cv/fonts/`): a variable font would make its text impossible to select in some PDF readers. Its colors are its own too (`cv-*` in `src/theme/theme.ts`), so that the site can change its look without changing the PDF.
- A new font needs its `woff2` file and its license in `public/fonts/`, and an entry in the font list of the pages in `src/theme/constants.ts`: a spec checks both.
