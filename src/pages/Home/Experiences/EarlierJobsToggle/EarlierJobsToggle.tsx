import { useTranslation } from 'react-i18next';

import { isPositiveInteger } from '../utils.ts';
import { Arrow, Button } from './EarlierJobsToggle.styled.ts';

/** Arrow after the text, which turns up once the earlier jobs show. */
const ARROW = '↓';

/** Props of {@link EarlierJobsToggle}. */
interface EarlierJobsToggleProps {
  /**
   * Number of the earlier jobs, which the text gives ("Voir les 3 expériences précédentes").
   * Nothing is rendered without a whole number above 0.
   */
  count?: number;
  /**
   * Whether the earlier jobs show: the button then reads "Masquer", its arrow up.
   * @default false
   */
  isExpanded?: boolean;
  /** Id of the list of the jobs, which the button shows and hides (`aria-controls`). */
  controls?: string;
  /** Called on a click, to show or hide the earlier jobs. */
  onToggle?: () => void;
}

/**
 * Button under the jobs of the experiences section that shows the earlier ones in their list, then
 * hides them again: "Voir les 3 expériences précédentes" with a down arrow, then "Masquer" with an
 * up arrow. Screen readers hear whether the jobs show (`aria-expanded`). It never shows without
 * JavaScript, which shows every job.
 *
 * @example
 * <EarlierJobsToggle
 *   count={3}
 *   isExpanded={isExpanded}
 *   controls={JOB_LIST_ID}
 *   onToggle={() => setIsExpanded(value => !value)}
 * />
 */
const EarlierJobsToggle = ({
  count,
  isExpanded = false,
  controls,
  onToggle,
}: EarlierJobsToggleProps) => {
  const { t } = useTranslation();

  if (!isPositiveInteger(count)) return null;

  return (
    <Button
      type="button"
      aria-expanded={isExpanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      {isExpanded ? t('experiences.hideEarlier') : t('experiences.showEarlier', { count })}
      <Arrow
        aria-hidden="true"
        $isExpanded={isExpanded}
      >
        {ARROW}
      </Arrow>
    </Button>
  );
};

export default EarlierJobsToggle;
