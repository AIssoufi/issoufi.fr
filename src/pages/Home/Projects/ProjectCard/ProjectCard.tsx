import { useTranslation } from 'react-i18next';

import ActionLink from '../../../../components/ActionLink/index.ts';
import VisuallyHidden from '../../../../components/VisuallyHidden/index.ts';
import { followPointer } from '../../../../utils/spotlight.ts';
import { isNonBlankString } from '../../../../utils/strings.ts';
import { THUMBNAIL_SIZES } from './constants.ts';
import {
  Actions,
  Body,
  Card,
  Name,
  Technologies,
  Thumbnail,
  ThumbnailBox,
  Type,
} from './ProjectCard.styled.ts';
import { getThumbnailSources } from './utils.ts';

/** Props of {@link ProjectCard}. */
interface ProjectCardProps {
  /** Name of the project, the title of the card. */
  name?: string;
  /** Type of the project, such as "Application web", under its name. Left out when blank. */
  type?: string;
  /**
   * Files of the screenshot of the project, as `.data/projects.json` gives them (see
   * `getThumbnailSources`). No screenshot is drawn without a valid one.
   */
  thumbnails?: unknown;
  /** Address of the project online, which the primary button opens. No button without one. */
  url?: string;
  /** Address of the code of the project, which the GitHub button opens. No button without one. */
  githubUrl?: string;
  /** Technologies of the project, as tags under its type. No row is drawn without any. */
  technologies?: readonly string[];
}

/**
 * Card of a project in the projects section, an item of its list: its screenshot across the top,
 * then its name, its type, its technologies, and buttons that open the project and its code in a
 * new tab. Screen readers read the name of the project in each button, which the screen shows
 * once, above them. The screenshot is a decoration, which they skip, and loads only when the card
 * nears the screen. The border of the card lightens under a pointer that hovers it.
 */
const ProjectCard = ({
  name,
  type,
  thumbnails,
  url,
  githubUrl,
  technologies,
}: ProjectCardProps) => {
  const { t } = useTranslation();
  const thumbnail = getThumbnailSources(thumbnails);
  const projectName = isNonBlankString(name) && <VisuallyHidden>, {name}</VisuallyHidden>;

  return (
    <Card onPointerMove={followPointer}>
      {thumbnail && (
        <ThumbnailBox>
          <Thumbnail
            alt=""
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            sizes={THUMBNAIL_SIZES}
            srcSet={thumbnail.srcSet}
            src={thumbnail.src}
            width={thumbnail.width}
            height={thumbnail.height}
          />
        </ThumbnailBox>
      )}
      <Body>
        <Name>{name}</Name>
        {isNonBlankString(type) && <Type>{type}</Type>}
        <Technologies
          tags={technologies}
          label={t('projects.technologies')}
        />
        <Actions>
          {isNonBlankString(url) && (
            <ActionLink
              href={url}
              variant="primary"
              size="sm"
              opensNewTab
            >
              {t('projects.visitSite')}
              {projectName}
            </ActionLink>
          )}
          {isNonBlankString(githubUrl) && (
            <ActionLink
              href={githubUrl}
              size="sm"
              opensNewTab
            >
              {t('projects.sourceCode')}
              {projectName}
            </ActionLink>
          )}
        </Actions>
      </Body>
    </Card>
  );
};

export default ProjectCard;
