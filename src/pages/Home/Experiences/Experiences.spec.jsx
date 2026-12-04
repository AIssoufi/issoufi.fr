import { act, render, screen, within } from '@testing-library/react';

import { CV_URLS } from '../../../constants/cv.ts';
import i18n from '../../../i18n/index.ts';
import experiencesData from './.data/experiences.json';
import Experiences from './Experiences.tsx';

/** Cards of the section, in order. */
const getCards = () =>
  within(screen.getByRole('region', { name: 'Expériences' }))
    .getAllByRole('listitem')
    .filter(item => item.querySelector('h3'));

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
    pastJobs.forEach(card => expect(within(card).queryByText('En poste')).not.toBeInTheDocument());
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

  it('opens the French CV in a new tab', () => {
    render(<Experiences />);

    const link = screen.getByRole('link', { name: 'Voir le CV complet (nouvel onglet)' });
    expect(link).toHaveAttribute('href', CV_URLS.fr);
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('writes its texts and opens the CV in English', async () => {
    render(<Experiences />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('region', { name: 'Experience' })).toBeInTheDocument();
    expect(screen.getByText('2021 to present')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^View the full CV/ })).toHaveAttribute(
      'href',
      CV_URLS.en,
    );
  });
});
