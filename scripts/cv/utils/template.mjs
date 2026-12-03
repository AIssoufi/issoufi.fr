// @ts-check
import { escapeHtml } from '../../utils/html.mjs';
import { DETAILS_SEPARATOR, PERIOD_SEPARATOR } from '../constants.mjs';
import { isFilled, toTexts } from './data.mjs';
import { joinAsSentence } from './profile.mjs';

/** @typedef {import('./types.mjs').CvContent} CvContent */
/** @typedef {import('./types.mjs').CvDegree} CvDegree */
/** @typedef {import('./types.mjs').CvExperience} CvExperience */
/** @typedef {import('./types.mjs').CvIconName} CvIconName */
/** @typedef {import('./types.mjs').CvLink} CvLink */
/** @typedef {import('./types.mjs').CvProfile} CvProfile */
/** @typedef {import('./types.mjs').CvRole} CvRole */
/** @typedef {import('./types.mjs').CvTextSegment} CvTextSegment */

/**
 * Writes a paragraph made of pieces, the strong ones in bold.
 * @param {CvTextSegment[]} segments - Pieces of the paragraph, from the content of the CV.
 * @returns {string} Their HTML, one after the other.
 */
const renderSegments = segments =>
  segments
    .map(({ text, isStrong }) =>
      isStrong ? `<strong>${escapeHtml(text)}</strong>` : escapeHtml(text),
    )
    .join('');

/**
 * Parameters of {@link renderElement}.
 * @typedef {object} RenderElementParams
 * @property {string} tag - Tag of the element, e.g. `p`.
 * @property {string} className - Class of the element, which the style sheet of the CV styles.
 * @property {string} html - Content of the element, its texts already escaped.
 */

/**
 * Writes a text in a tag, or nothing when it is empty.
 * @param {RenderElementParams} params
 * @returns {string} The element, or `''` when `html` is empty.
 */
const renderElement = ({ tag, className, html }) =>
  html ? `<${tag} class="${className}">${html}</${tag}>` : '';

/**
 * Parameters of {@link renderSection}.
 * @typedef {object} RenderSectionParams
 * @property {string} title - Title of the section, e.g. "Profil".
 * @property {string} html - Content of the section, its texts already escaped.
 */

/**
 * Writes a section of the CV under its title.
 * @param {RenderSectionParams} params
 * @returns {string} The section.
 */
const renderSection = ({ title, html }) => `<section class="section">
        <h2 class="section-title">${escapeHtml(title)}</h2>
        ${html}
      </section>`;

/**
 * Writes the bullet points of a role, each made of pieces, as the name of a project in bold
 * before its description.
 * @param {CvTextSegment[][]} bullets - Pieces of each bullet point.
 * @returns {string} The list, or `''` without bullet points.
 */
const renderBullets = bullets => {
  const items = bullets.map(bullet => `<li>${renderSegments(bullet)}</li>`).join('');
  return renderElement({ tag: 'ul', className: 'bullets', html: items });
};

/**
 * Writes the technologies of a role on one line.
 * @param {string[]} technologies - Names of the technologies.
 * @returns {string} The line, or `''` without technologies.
 */
const renderTechnologies = technologies =>
  renderElement({
    tag: 'p',
    className: 'technologies',
    html: technologies.map(escapeHtml).join(DETAILS_SEPARATOR),
  });

/**
 * Icons of the contact details, each an inline `svg` element from `toInlineIcon`, by name.
 * @typedef {Partial<Record<CvIconName, string>>} CvIcons
 */

/**
 * Parameters of {@link renderContact}.
 * @typedef {object} RenderContactParams
 * @property {CvLink} contact - Contact detail.
 * @property {CvIcons} icons - Icons of the contact details.
 */

/**
 * Writes a contact detail after its icon: a link, or a text when it has no URL.
 * @param {RenderContactParams} params
 * @returns {string} The item of the list of the header, without icon when `icons` lacks its own.
 */
const renderContact = ({ contact: { text, url, icon }, icons }) => {
  const html = url ? `<a href="${escapeHtml(url)}">${escapeHtml(text)}</a>` : escapeHtml(text);
  return `<li>${icons[icon] ?? ''}${html}</li>`;
};

/**
 * Parameters of {@link renderJobTitleLine}.
 * @typedef {object} RenderJobTitleLineParams
 * @property {string} jobTitle - Job title of the CV.
 * @property {string[]} stack - Technologies of the home page.
 * @property {string} conjunction - What joins the last two technologies, e.g. " et ".
 */

/**
 * Writes the job title, then the filled technologies of the home page as a sentence, each one in
 * the accent color, e.g. "Développeur Fullstack Senior · Node.js, TypeScript et React".
 * @param {RenderJobTitleLineParams} params
 * @returns {string} The HTML of the line, without the dot when one of its two parts is missing.
 */
const renderJobTitleLine = ({ jobTitle, stack, conjunction }) => {
  const stackHtml = joinAsSentence({
    items: toTexts(stack).map(item => `<span class="stack-item">${escapeHtml(item)}</span>`),
    conjunction: escapeHtml(conjunction),
  });
  return [escapeHtml(jobTitle), stackHtml].filter(isFilled).join(DETAILS_SEPARATOR);
};

/**
 * Writes the profile that opens the CV, one paragraph after the other.
 * @param {CvProfile} profile - Profile to write.
 * @returns {string} Its section.
 */
const renderProfile = ({ title, paragraphs }) =>
  renderSection({
    title,
    html: paragraphs
      .map(paragraph => renderElement({ tag: 'p', className: 'text', html: escapeHtml(paragraph) }))
      .join(''),
  });

/**
 * Parameters of {@link renderRole}.
 * @typedef {object} RenderRoleParams
 * @property {string} company - Name of the company of the role.
 * @property {CvRole} role - Role to write.
 */

/**
 * Writes a role: the name of its company and its title on one line, its period on the right,
 * then its introduction, its bullet points and its technologies. The title gets the language of
 * its data.
 * @param {RenderRoleParams} params
 * @returns {string} Its block.
 */
const renderRole = ({ company, role }) => {
  const { title, titleLanguage, start, end, intro, bullets, technologies } = role;
  const period = [start, end].filter(isFilled).join(PERIOD_SEPARATOR);
  const languageAttribute = titleLanguage ? ` lang="${escapeHtml(titleLanguage)}"` : '';
  const heading = [
    renderElement({ tag: 'span', className: 'company-name', html: escapeHtml(company) }),
    title ? `<span${languageAttribute}>${escapeHtml(title)}</span>` : '',
  ]
    .filter(isFilled)
    .join(DETAILS_SEPARATOR);

  return `<div class="role">
        <div class="role-header">
          <h3 class="role-title">${heading}</h3>
          ${renderElement({ tag: 'p', className: 'period', html: escapeHtml(period) })}
        </div>
        ${renderElement({ tag: 'p', className: 'text', html: renderSegments(intro) })}
        ${renderBullets(bullets)}
        ${renderTechnologies(technologies)}
      </div>`;
};

/**
 * Writes a company of the experiences: each of its roles, after the name of the company.
 * @param {CvExperience} experience - Company to write.
 * @returns {string} Its block, empty of roles when it has none.
 */
const renderExperience = ({ company, roles }) =>
  `<article class="company">${roles.map(role => renderRole({ company, role })).join('')}</article>`;

/**
 * Parameters of {@link renderSkills}.
 * @typedef {object} RenderSkillsParams
 * @property {CvContent['skills']} skills - Skills to write, by category.
 * @property {string} conjunction - What joins the last two skills of a category, e.g. " et ".
 */

/**
 * Writes the skills, one row per category: the category in bold, then its skills as a sentence.
 * @param {RenderSkillsParams} params
 * @returns {string} Its section.
 */
const renderSkills = ({ skills, conjunction }) => {
  const groups = skills.items.map(
    ({ category, items }) =>
      `<li><strong>${escapeHtml(category)}</strong>` +
      `<span>${escapeHtml(joinAsSentence({ items, conjunction }))}</span></li>`,
  );
  return renderSection({ title: skills.title, html: `<ul class="skills">${groups.join('')}</ul>` });
};

/**
 * Writes a degree of the education, then its years and its school on a line of details.
 * @param {CvDegree} degree - Degree to write.
 * @returns {string} Its block.
 */
const renderDegree = ({ degree, period, school }) => {
  const details = [period, school].filter(isFilled).join(DETAILS_SEPARATOR);

  return `<div class="degree-entry">
      <h3 class="degree">${escapeHtml(degree)}</h3>
      ${renderElement({ tag: 'p', className: 'details', html: escapeHtml(details) })}
    </div>`;
};

/**
 * Parameters of {@link renderSpokenLanguages}.
 * @typedef {object} RenderSpokenLanguagesParams
 * @property {CvContent['spokenLanguages']} spokenLanguages - Languages that the author speaks.
 * @property {string} separator - What separates a language from its level, from `labelSeparator`.
 */

/**
 * Writes the languages that the author speaks, one per line, each with its level after it.
 * @param {RenderSpokenLanguagesParams} params
 * @returns {string} Its section.
 */
const renderSpokenLanguages = ({ spokenLanguages, separator }) => {
  const items = spokenLanguages.items.map(({ language, level }) => {
    const levelHtml = level ? escapeHtml(`${separator}${level}`) : '';
    return `<li>${escapeHtml(language)}${levelHtml}</li>`;
  });
  return renderSection({
    title: spokenLanguages.title,
    html: `<ul class="spoken-languages">${items.join('')}</ul>`,
  });
};

/**
 * Parameters of {@link renderCvHtml}.
 * @typedef {object} RenderCvHtmlParams
 * @property {CvContent} content - Content of the CV, from `buildCvContent`.
 * @property {string} styles - Style sheet of the page, from `renderCvStyles`.
 * @property {string} fontFaces - `@font-face` rules of the static font files of the CV, from
 * `renderFontFaces`, which Chromium embeds in the PDF as TrueType fonts.
 * @property {CvIcons} [icons] - Icons of the contact details: a detail whose icon is missing goes
 * without one.
 */

/**
 * Builds the HTML page that Chromium prints to make the CV, as the layout of the site owner draws
 * it: the name, then the job title followed by the technologies of the home page, on one line,
 * and the contact details followed by the links to the site and the profiles, on one line too;
 * then the profile, the experiences and the skills, and last the education beside the spoken
 * languages, with the headings of a document, so that the PDF, tagged, reads in that order. Every
 * text is escaped.
 * @param {RenderCvHtmlParams} params
 * @returns {string} A complete HTML document, in the language of the content.
 * @example
 * await page.setContent(renderCvHtml({ content, styles, fontFaces, icons }));
 * await page.pdf({ preferCSSPageSize: true, tagged: true });
 */
export const renderCvHtml = ({ content, styles, fontFaces, icons = {} }) => {
  const { profile, experiences, skills, education, spokenLanguages, conjunction } = content;
  /** @param {CvLink} contact */
  const renderHeaderContact = contact => renderContact({ contact, icons });
  // One line, which the profiles end, under the full width of the header
  const headerLinks = [...content.contacts, ...content.profiles];
  const jobTitleLine = renderJobTitleLine({
    jobTitle: content.jobTitle,
    stack: content.stack,
    conjunction,
  });

  return `<!doctype html>
<html lang="${escapeHtml(content.language)}">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(content.title)}</title>
    <meta name="author" content="${escapeHtml(content.name)}" />
    <style>${fontFaces}</style>
    <style>${styles}</style>
  </head>
  <body>
    <header class="header">
      <div class="header-title">
        <h1 class="name">${escapeHtml(content.name)}</h1>
        ${renderElement({ tag: 'p', className: 'job-title', html: jobTitleLine })}
      </div>
      <ul class="contacts">${headerLinks.map(renderHeaderContact).join('')}</ul>
    </header>
    <main>
      ${renderProfile(profile)}
      ${renderSection({
        title: experiences.title,
        html: experiences.items.map(renderExperience).join(''),
      })}
      ${renderSkills({ skills, conjunction })}
      <div class="bottom-row">
        ${renderSection({ title: education.title, html: education.items.map(renderDegree).join('') })}
        ${renderSpokenLanguages({ spokenLanguages, separator: content.labelSeparator })}
      </div>
    </main>
  </body>
</html>
`;
};
