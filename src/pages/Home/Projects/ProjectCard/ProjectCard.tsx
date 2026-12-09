import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import ActionLink from '../../../../components/ActionLink/index.ts';
import VisuallyHidden from '../../../../components/VisuallyHidden/index.ts';
import { followPointer } from '../../../../utils/spotlight.ts';
import { isNonBlankString } from '../../../../utils/strings.ts';
import { FEATURED_THUMBNAIL_SIZES, THUMBNAIL_SIZES } from './constants.ts';
import ProjectAnimation from './ProjectAnimation/index.ts';
import {
  Actions,
  Body,
  Card,
  Description,
  Name,
  Separator,
  Technologies,
  Thumbnail,
  ThumbnailBox,
  TitleRow,
  Type,
  TypeGroup,
} from './ProjectCard.styled.ts';
import { getThumbnailSources } from './utils.ts';

/** Middle dot between the name of a project and its type, a decoration that screen readers skip. */
const TYPE_SEPARATOR = '·';

/** Props of {@link ProjectCard}. */
interface ProjectCardProps {
  /** Name of the project, the title of the card. */
  name?: string;
  /** Type of the project, such as "Jeu", right after its name. Left out when blank. */
  type?: string;
  /** A sentence or two on what the project does, under its name. Left out when blank. */
  description?: string;
  /**
   * Whether the card leads the section: as wide as the grid from the `tablet` breakpoint, with a
   * larger name and more room around its text.
   * @default false
   */
  featured?: boolean;
  /**
   * Files of the screenshot of the project, as `.data/projects.json` gives them (see
   * `getThumbnailSources`). No screenshot is drawn without a valid one.
   */
  thumbnails?: unknown;
  /**
   * Files of the looping animation of the project, as `.data/projects.json` gives them (see
   * `getAnimationSources`), which shows over the screenshot once the card is on the screen. No
   * animation without a screenshot, which stays under it.
   */
  animations?: unknown;
  /** Address of the project online, which the primary button opens. No button without one. */
  url?: string;
  /** Address of the code of the project, which the GitHub button opens. No button without one. */
  githubUrl?: string;
  /** Address of the design system of the project. No button without one. */
  designSystemUrl?: string;
  /** Address of the documentation of the API of the project. No button without one. */
  apiUrl?: string;
  /** Technologies of the project, as tags under its description. No row is drawn without any. */
  technologies?: readonly string[];
}

/** A button of a card: the address it opens, its text and its look. */
interface CardLink {
  /** Address that the button opens in a new tab. The card leaves the button out without one. */
  href?: string;
  /** Text of the button, which screen readers follow with the name of the project. */
  text: string;
  /** Look of the button: only the one that opens the project is `primary`. */
  variant?: ComponentProps<typeof ActionLink>['variant'];
}

/**
 * Card of a project in the projects section, an item of its list: its whole 16:10 screenshot
 * across the top, then its name followed by its type, its description, its technologies, and
 * buttons that open the project, its code, its design system and its API in a new tab, each only
 * when it has an address. Screen readers read the name of the project in each button, which the
 * screen shows once, above them. The screenshot is a decoration, which they skip, and loads only
 * when the card nears the screen; a silent looping animation may show over it once the card is
 * on the screen (see `ProjectAnimation`). The border of the card lightens under a pointer that
 * hovers it.
 */
const ProjectCard = ({
  name,
  type,
  description,
  featured = false,
  thumbnails,
  animations,
  url,
  githubUrl,
  designSystemUrl,
  apiUrl,
  technologies,
}: ProjectCardProps) => {
  const { t } = useTranslation();
  const isFeatured = featured === true;
  const thumbnail = getThumbnailSources(thumbnails);
  const hasName = isNonBlankString(name);
  const projectName = hasName && <VisuallyHidden>, {name}</VisuallyHidden>;
  const links: CardLink[] = [
    { href: url, text: t('projects.tryIt'), variant: 'primary' },
    { href: githubUrl, text: t('projects.sourceCode') },
    { href: designSystemUrl, text: t('projects.designSystem') },
    { href: apiUrl, text: t('projects.api') },
  ];

  return (
    <Card
      $featured={isFeatured}
      onPointerMove={followPointer}
    >
      {thumbnail && (
        <ThumbnailBox>
          <Thumbnail
            alt=""
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            sizes={isFeatured ? FEATURED_THUMBNAIL_SIZES : THUMBNAIL_SIZES}
            srcSet={thumbnail.srcSet}
            src={thumbnail.src}
            width={thumbnail.width}
            height={thumbnail.height}
          />
          <ProjectAnimation
            files={animations}
            name={name}
          />
        </ThumbnailBox>
      )}
      <Body $featured={isFeatured}>
        <TitleRow>
          <Name $featured={isFeatured}>{name}</Name>
          {isNonBlankString(type) && (
            <TypeGroup>
              {hasName && <Separator aria-hidden="true">{TYPE_SEPARATOR}</Separator>}
              <Type>{type}</Type>
            </TypeGroup>
          )}
        </TitleRow>
        {isNonBlankString(description) && <Description>{description}</Description>}
        <Technologies
          tags={technologies}
          label={t('projects.technologies')}
        />
        <Actions>
          {links
            .filter(({ href }) => isNonBlankString(href))
            .map(({ href, text, variant }) => (
              <ActionLink
                key={text}
                href={href}
                variant={variant}
                size="sm"
                opensNewTab
              >
                {text}
                {projectName}
              </ActionLink>
            ))}
        </Actions>
      </Body>
    </Card>
  );
};

export default ProjectCard;
