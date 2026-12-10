import { th } from '@xstyled/system';
import { styled } from 'styled-components';

/* Whether the animation shows over the screenshot: loaded, and not paused by the visitor */
interface ShownProps {
  $isShown: boolean;
}

/* Lies over the screenshot, in the box of the card that clips both, and lets the pointer through
   to the card */
export const Frame = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
`;

/* Covers its frame as the screenshot does, from the top. Hidden until it loads, so the screenshot
   shows meanwhile, and while the visitor pauses it, when the browser draws none of its frames. It
   fades in and out, and stays visible while it fades */
export const Animation = styled.img<ShownProps>`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  opacity: ${({ $isShown }) => ($isShown ? 1 : 0)};
  visibility: ${({ $isShown }) => ($isShown ? 'visible' : 'hidden')};
  transition:
    opacity ${th.duration('base')} ${th.timingFunction('standard')},
    visibility ${th.duration('base')} ${th.timingFunction('standard')};
`;
