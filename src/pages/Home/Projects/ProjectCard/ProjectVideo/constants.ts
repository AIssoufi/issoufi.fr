/** Formats of the videos of the cards: MP4 (H.264), which every browser plays, then WebM. */
export const VIDEO_TYPES = ['video/mp4', 'video/webm'] as const;

/**
 * How long a card stays on the screen before its video downloads, in milliseconds. A smooth
 * scroll of the navigation keeps a card it passes over on the screen 550 ms at most, as measured in
 * Chromium and WebKit from 390 to 1440 px: a jump to another section downloads none of the videos
 * it passes over.
 */
export const VIDEO_LOAD_DELAY_MS = 750;
