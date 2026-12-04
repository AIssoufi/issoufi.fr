import type { ReactNode } from 'react';

import { isNonBlankString } from '../../utils/strings.ts';
import type { ActionLinkSize, ActionLinkVariant, ArrowTone } from './ActionLink.styled.ts';
import { Arrow, DownloadLink, NewTabActionLink, PlainLink } from './ActionLink.styled.ts';

/** Arrow that ends the text of a link that opens a new tab: a decoration, hidden from readers. */
const NEW_TAB_ARROW = '↗';

/** Props of {@link ActionLink}. */
interface ActionLinkProps {
  /** URL that the link leads to. Without one, only the text is rendered, as no link. */
  href?: string;
  /** Text of the link. */
  children?: ReactNode;
  /**
   * Look of the link: `primary`, a lime pill for the main action, or `secondary`, an outlined
   * pill.
   * @default 'secondary'
   */
  variant?: ActionLinkVariant;
  /**
   * Size of the link: `md`, in the body font, for the actions of the identity and the contact
   * section, or `sm`, in the mono font, for the actions of a project card.
   * @default 'md'
   */
  size?: ActionLinkSize;
  /**
   * Whether the link opens a new tab, as a link to another site or to the PDF of the CV does: its
   * text then ends with an arrow, and screen readers announce the new tab (see `NewTabLink`).
   * @default false
   */
  opensNewTab?: boolean;
  /** Color of the arrow of a link that opens a new tab. @default 'inherit' */
  arrowTone?: ArrowTone;
  /** Whether the link downloads its file rather than opening it, as the CV does. @default false */
  download?: boolean;
  /** Called when the link is clicked, as when it closes the mobile menu. */
  onClick?: () => void;
  /** Class of the link, so that a parent can place it. */
  className?: string;
}

/**
 * Link drawn as a pill-shaped button, the actions of the site: download the CV, open a profile, a
 * project or its code. It opens a new tab with `opensNewTab`, through `NewTabLink`, and downloads
 * its file with `download`. A pointer that hovers it lightens its border, or its fill for the
 * primary one. Each size is at least a finger target high, through its padding or, for `sm`, an
 * invisible box around it (`fingerTarget`).
 */
const ActionLink = ({
  href,
  children,
  variant = 'secondary',
  size = 'md',
  opensNewTab = false,
  arrowTone = 'inherit',
  download = false,
  onClick,
  className,
}: ActionLinkProps) => {
  const styleProps = { $variant: variant, $size: size, className, onClick };

  if (!isNonBlankString(href)) return <>{children}</>;

  if (opensNewTab) {
    return (
      <NewTabActionLink
        href={href}
        {...styleProps}
      >
        {children}{' '}
        <Arrow
          aria-hidden="true"
          $tone={arrowTone}
        >
          {NEW_TAB_ARROW}
        </Arrow>
      </NewTabActionLink>
    );
  }

  const LinkElement = download ? DownloadLink : PlainLink;
  return (
    <LinkElement
      href={href}
      download={download || undefined}
      {...styleProps}
    >
      {children}
    </LinkElement>
  );
};

export default ActionLink;
