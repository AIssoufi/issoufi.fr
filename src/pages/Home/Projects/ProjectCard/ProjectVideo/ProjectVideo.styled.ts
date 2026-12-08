import { th } from '@xstyled/system';
import { styled } from 'styled-components';

/* Whether the video has started playing, which shows it over the screenshot */
interface PlayingProps {
  $hasStartedPlaying: boolean;
}

/* Lies over the screenshot, in the box of the card that clips both, and lets the pointer through
   to the card */
export const Frame = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
`;

/* Covers its frame as the screenshot does, from the top, and stays clear until it starts
   playing, so the screenshot shows while it loads */
export const Video = styled.video<PlayingProps>`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  opacity: ${({ $hasStartedPlaying }) => ($hasStartedPlaying ? 1 : 0)};
  transition: opacity ${th.duration('base')} ${th.timingFunction('standard')};
`;
