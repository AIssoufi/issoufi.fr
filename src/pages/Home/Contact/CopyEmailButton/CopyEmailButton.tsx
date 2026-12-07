import { useTranslation } from 'react-i18next';

import VisuallyHidden from '../../../../components/VisuallyHidden/index.ts';
import { useIsHydrated } from '../../../../hooks/useIsHydrated/index.ts';
import { isNonBlankString } from '../../../../utils/strings.ts';
import { Button } from './CopyEmailButton.styled.ts';
import { useCopyToClipboard } from './hooks/useCopyToClipboard/index.ts';
import { canWriteToClipboard } from './utils.ts';

/** Props of {@link CopyEmailButton}. */
interface CopyEmailButtonProps {
  /** Email address to copy. Without one, or with a blank one, nothing is rendered. */
  email?: string;
}

/**
 * Button beside the email address of the contact section that copies the address, for a visitor
 * without a mail app. It reads "Copy" with a copy icon, then "Copied" in the accent color for
 * 1.6 s once the address is in the clipboard, and never when the copy fails. Screen readers hear
 * the change, and name it "Copy the email address", its visible text first, then "Copied". It
 * shows only once the page is hydrated and when the browser can write to the clipboard, which the
 * build cannot know: a button that does nothing would mislead.
 *
 * @example
 * <CopyEmailButton email={CONTACT_EMAIL} />
 */
const CopyEmailButton = ({ email }: CopyEmailButtonProps) => {
  const { t } = useTranslation();
  const isHydrated = useIsHydrated();
  const { isCopied, copy } = useCopyToClipboard({ text: email });

  const canCopy = isHydrated && isNonBlankString(email) && canWriteToClipboard();
  if (!canCopy) return null;

  return (
    <Button
      type="button"
      $isCopied={isCopied}
      onClick={() => void copy()}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        strokeWidth="2"
        aria-hidden="true"
      >
        <rect
          x="9"
          y="9"
          width="12"
          height="12"
          rx="2"
        />
        <path d="M5 15V5a2 2 0 0 1 2-2h10" />
      </svg>
      {/* The name holds the visible text, then what it copies, which "Copied" no longer needs.
          The live region holds the visible text alone, the only words heard when it changes. One
          line of text holds both, so the space between them is kept: it stays out of the hidden
          text, whose edge spaces some engines drop from the name */}
      <span>
        <span aria-live="polite">{isCopied ? t('contact.copied') : t('contact.copy')}</span>
        {!isCopied && (
          <>
            {' '}
            <VisuallyHidden>{t('contact.emailAddress')}</VisuallyHidden>
          </>
        )}
      </span>
    </Button>
  );
};

export default CopyEmailButton;
