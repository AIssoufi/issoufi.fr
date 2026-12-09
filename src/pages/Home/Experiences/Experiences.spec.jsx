import { act, fireEvent, render, screen, within } from '@testing-library/react';

import i18n from '../../../i18n/index.ts';
import { declaredStyle } from '../../../styleTestUtils.js';
import experiencesData from './.data/experiences.json';
import { JOB_LIST_ID, VISIBLE_JOB_COUNT } from './constants.ts';
import Experiences from './Experiences.tsx';

/** Number of the jobs that the toggle shows and hides. */
const EARLIER_JOB_COUNT = experiencesData.experiences.length - VISIBLE_JOB_COUNT;

/** Name of the toggle while the earlier jobs are hidden. */
const SHOW_NAME = `Voir les ${EARLIER_JOB_COUNT} précédentes`;

/** Cards of the section, in order, the folded ones too. */
const getCards = () =>
  within(screen.getByRole('region', { name: 'Expériences' }))
    .getAllByRole('listitem', { hidden: true })
    .filter(item => item.querySelector('h3'));

/** Whether a card shows, rather than waits under the toggle. */
const isShown = card => declaredStyle({ element: card, property: 'display' }) !== 'none';

describe('Experiences', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the experiences section without any props', () => {
    render(<Experiences />);

    expect(screen.getByRole('region', { name: 'Expériences' })).toHaveAttribute(
      'id',
      'experiences',
    );
  });

  it('shows a card per job of the data, most recent first, the hidden ones of the CV too', () => {
    render(<Experiences />);

    const companies = getCards().map(card => card.querySelector('h3 span').textContent);
    expect(companies).toEqual([
      'Sewan Groupe',
      'Wibilong',
      'Supralog',
      'Junior MIAGE Concept',
      'Beepeers',
      'ESPE de Nice',
    ]);
    expect(getCards()).toHaveLength(experiencesData.experiences.length);
  });

  it('marks the current job only, with its years up to today', () => {
    render(<Experiences />);

    const [sewan, ...pastJobs] = getCards();
    expect(within(sewan).getByText('En poste')).toBeInTheDocument();
    expect(within(sewan).getByText('2021 à aujourd’hui')).toBeInTheDocument();
    // Like Chromium and Safari, jsdom puts a space before a text hidden out of the flow
    // (ISF-590-E1)
    expect(within(sewan).getByRole('heading', { level: 3 })).toHaveAccessibleName(
      'Sewan Groupe Développeur fullstack senior , en poste',
    );
    pastJobs.forEach(card => {
      expect(within(card).queryByText('En poste')).not.toBeInTheDocument();
      expect(
        within(card).getByRole('heading', { level: 3, hidden: true }),
      ).not.toHaveAccessibleName(/en poste/);
    });
  });

  it('writes a period of several years, and the year alone of a job of one', () => {
    render(<Experiences />);

    const cards = getCards();
    expect(within(cards[1]).getByText('2019 à 2021')).toBeInTheDocument();
    expect(within(cards[3]).getByText('2018')).toBeInTheDocument();
  });

  it('shows no row of technologies for a job without any', () => {
    render(<Experiences />);

    const espeNice = getCards().at(-1);
    expect(within(espeNice).queryByRole('list')).not.toBeInTheDocument();
    expect(within(getCards()[0]).getByRole('list', { name: 'Technologies' })).toBeInTheDocument();
  });

  it('writes the job of Supralog without the work-study, which the CV keeps', () => {
    render(<Experiences />);

    expect(
      screen.getByRole('heading', { level: 3, name: 'Supralog Développeur fullstack' }),
    ).toBeInTheDocument();
  });

  it(`shows the ${VISIBLE_JOB_COUNT} latest jobs, then a toggle that names the others`, () => {
    render(<Experiences />);

    const cards = getCards();
    expect(cards.slice(0, VISIBLE_JOB_COUNT).every(isShown)).toBe(true);
    expect(cards.slice(VISIBLE_JOB_COUNT).some(isShown)).toBe(false);
    const toggle = screen.getByRole('button', { name: SHOW_NAME });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', JOB_LIST_ID);
    expect(document.getElementById(JOB_LIST_ID)).toContainElement(cards[0]);
  });

  it('shows the earlier jobs in place with the toggle, then hides them again', () => {
    render(<Experiences />);

    fireEvent.click(screen.getByRole('button', { name: SHOW_NAME }));

    expect(getCards().every(isShown)).toBe(true);
    const toggle = screen.getByRole('button', { name: 'Masquer' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(getCards().at(-1)).toHaveTextContent('ESPE de Nice');

    fireEvent.click(toggle);

    expect(getCards().slice(VISIBLE_JOB_COUNT).some(isShown)).toBe(false);
    expect(screen.getByRole('button', { name: SHOW_NAME })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it.each([
    ['no job', 0],
    ['a single job', 1],
    [`${VISIBLE_JOB_COUNT} jobs`, VISIBLE_JOB_COUNT],
  ])('shows every job and no toggle for %s', (_, jobCount) => {
    const experiences = experiencesData.experiences.slice(0, jobCount);
    render(<Experiences experiences={experiences} />);

    const cards = within(screen.getByRole('region', { name: 'Expériences' }))
      .queryAllByRole('listitem')
      .filter(item => item.querySelector('h3'));
    expect(cards).toHaveLength(jobCount);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('names the one earlier job of a list of one job more than the visible ones', () => {
    const experiences = experiencesData.experiences.slice(0, VISIBLE_JOB_COUNT + 1);
    render(<Experiences experiences={experiences} />);

    expect(
      screen.getByRole('button', { name: 'Voir l’expérience précédente' }),
    ).toBeInTheDocument();
  });

  it('shows nothing but its heading for data that is not a list', () => {
    render(<Experiences experiences={null} />);

    expect(screen.getByRole('region', { name: 'Expériences' })).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('offers no link to the CV, which the left column and the header of phones offer', () => {
    render(<Experiences />);

    expect(
      within(screen.getByRole('region', { name: 'Expériences' })).queryByRole('link'),
    ).not.toBeInTheDocument();
  });

  it('writes its texts in English', async () => {
    render(<Experiences />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('region', { name: 'Experience' })).toBeInTheDocument();
    expect(screen.getByText('2021 to present')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Supralog Fullstack developer' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: `Show the ${EARLIER_JOB_COUNT} earlier jobs` }),
    );

    expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument();
  });
});
