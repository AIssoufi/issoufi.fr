import { LOGO_BLOCKS, LOGO_GRID_SIZE } from '../../../../constants/logo.ts';
import { useIsHydrated } from '../../../../hooks/useIsHydrated/index.ts';
import { Box, Dot, Mark, Stem } from './Logo.styled.ts';

/** Props of {@link Logo}. */
interface LogoProps {
  /** Class name, so that a parent can place the logo with `styled(Logo)`. */
  className?: string;
}

/** View box of the drawing: the whole grid of the logo, with no tile behind it. */
const VIEW_BOX = `0 0 ${LOGO_GRID_SIZE} ${LOGO_GRID_SIZE}`;

const { dot, stem } = LOGO_BLOCKS;

/**
 * The logo of the site, a lowercase i drawn from its blocks (`LOGO_BLOCKS`), in a tile like the
 * location badge: its dot in the lime accent, its stem in the main text color. Once the page is
 * hydrated, the dot blinks a few times like the cursor of a terminal, then stays lit; it never
 * blinks in the page that the build renders, without JavaScript, nor for a visitor who asked to
 * reduce motion.
 *
 * A decoration, hidden from screen readers: the name of the owner, beside it, already says whose
 * site it is. It is no link by itself and takes no focus: `Identity` puts it in one on
 * every page but the home page.
 */
const Logo = ({ className }: LogoProps) => {
  const isHydrated = useIsHydrated();

  return (
    <Box
      className={className}
      aria-hidden="true"
    >
      <Mark viewBox={VIEW_BOX}>
        <Dot
          x={dot.x}
          y={dot.y}
          width={dot.width}
          height={dot.height}
          $isBlinking={isHydrated}
        />
        <Stem
          x={stem.x}
          y={stem.y}
          width={stem.width}
          height={stem.height}
        />
      </Mark>
    </Box>
  );
};

export default Logo;
