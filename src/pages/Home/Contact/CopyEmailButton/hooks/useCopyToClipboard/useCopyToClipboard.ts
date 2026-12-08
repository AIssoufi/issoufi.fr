import { useCallback, useEffect, useRef, useState } from 'react';

import { isNonBlankString } from '../../../../../../utils/strings.ts';
import { COPIED_FEEDBACK_MS } from '../../constants.ts';
import { canWriteToClipboard, toTimerDuration } from '../../utils.ts';

/** Parameters of {@link useCopyToClipboard}. */
interface UseCopyToClipboardParams {
  /** Text to copy. Nothing is copied when it is missing or blank. */
  text?: string;
  /**
   * Time that `isCopied` stays true after a copy, in milliseconds. A value that a timer cannot wait
   * falls back on the default.
   * @default COPIED_FEEDBACK_MS
   */
  feedbackMs?: number;
}

/** What {@link useCopyToClipboard} returns. */
interface CopyToClipboard {
  /** Whether a copy succeeded less than `feedbackMs` ago, to say so on screen. */
  isCopied: boolean;
  /**
   * Writes the text to the clipboard. It resolves once the browser has answered, and never rejects:
   * a copy that fails, or that the browser cannot make, leaves `isCopied` as it is.
   */
  copy: () => Promise<void>;
}

/**
 * Copies a text to the clipboard on demand, and tells for a short time that it did, so that a
 * button can say "Copied". A new copy during that time starts the time again. A copy that the
 * browser refuses, or that it cannot make without the Clipboard API, never says so. Nothing
 * happens after the component unmounts.
 *
 * @returns Whether the text was just copied, and the function that copies it.
 *
 * @example
 * const { isCopied, copy } = useCopyToClipboard({ text: CONTACT_EMAIL });
 * <button type="button" onClick={() => void copy()}>{isCopied ? 'Copied' : 'Copy'}</button>
 */
export const useCopyToClipboard = ({
  text,
  feedbackMs,
}: UseCopyToClipboardParams = {}): CopyToClipboard => {
  const [isCopied, setIsCopied] = useState(false);
  const timeoutIdRef = useRef<number | undefined>(undefined);
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      window.clearTimeout(timeoutIdRef.current);
    };
  }, []);

  const copy = useCallback(async () => {
    const canCopy = isNonBlankString(text) && canWriteToClipboard();
    if (!canCopy) return;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // The browser refused, for a page without the focus or a denied permission: say nothing
      return;
    }
    if (!isMountedRef.current) return;

    window.clearTimeout(timeoutIdRef.current);
    setIsCopied(true);
    timeoutIdRef.current = window.setTimeout(
      () => setIsCopied(false),
      toTimerDuration({ durationMs: feedbackMs, fallbackMs: COPIED_FEEDBACK_MS }),
    );
  }, [text, feedbackMs]);

  return { isCopied, copy };
};
