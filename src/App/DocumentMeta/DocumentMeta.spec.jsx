import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import i18n from '../../i18n/index.ts';
import DocumentMeta from './DocumentMeta.tsx';

const renderAt = path =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <DocumentMeta />
    </MemoryRouter>,
  );

const description = () =>
  document.querySelector('meta[name="description"]').getAttribute('content');

describe('DocumentMeta', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 9, 17));
    document.head.innerHTML = '<meta name="description" content="" />';
  });

  afterEach(async () => {
    vi.useRealTimers();
    await act(() => i18n.changeLanguage('fr'));
  });

  it('sets the home page metadata with the years of experience', () => {
    renderAt('/');

    expect(document.documentElement.lang).toBe('fr');
    expect(document.title).toBe('ADAM Issoufi - Développeur Fullstack');
    expect(description()).toBe(
      'Développeur fullstack Node.js, TypeScript et React avec 9 ans d’expérience.',
    );
  });

  it('sets the metadata of the current page', () => {
    renderAt('/projects');

    expect(document.title).toBe('Projets - ADAM Issoufi');
    expect(description()).toBe(
      'Projets personnels et freelance d’ADAM Issoufi, développeur fullstack.',
    );
  });

  it('sets the not found metadata for unknown pages', () => {
    renderAt('/skills');

    expect(document.title).toBe('Page introuvable - ADAM Issoufi');
    expect(description()).toBe('Cette page n’existe pas.');
  });

  it.each([
    ['/en/projects', 'Projects - ADAM Issoufi'],
    ['/en/', 'ADAM Issoufi - Fullstack Developer'],
    ['/en/skills', 'Page not found - ADAM Issoufi'],
  ])('finds the page of the English URL %s', async (path, title) => {
    renderAt(path);
    await act(() => i18n.changeLanguage('en'));

    expect(document.title).toBe(title);
  });

  it('follows the language', async () => {
    renderAt('/');
    await act(() => i18n.changeLanguage('en'));

    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('ADAM Issoufi - Fullstack Developer');
    expect(description()).toBe(
      'Fullstack Node.js, TypeScript and React developer with 9 years of experience.',
    );
  });

  describe('link to the web app manifest', () => {
    const manifestUrl = () => document.querySelector('link[rel="manifest"]').getAttribute('href');

    beforeEach(() => {
      document.head.innerHTML =
        '<meta name="description" content="" /><link rel="manifest" href="/manifest.webmanifest" />';
    });

    it('links the manifest of the language of the page', () => {
      renderAt('/projects');

      expect(manifestUrl()).toBe('/manifest.webmanifest');
    });

    it('links the manifest of the language that the toggle moves to, and back', async () => {
      renderAt('/en/projects');
      await act(() => i18n.changeLanguage('en'));

      expect(manifestUrl()).toBe('/en/manifest.webmanifest');

      await act(() => i18n.changeLanguage('fr'));

      expect(manifestUrl()).toBe('/manifest.webmanifest');
    });

    it('adds no link to a page without one, as in the standalone build', async () => {
      document.head.innerHTML = '<meta name="description" content="" />';
      renderAt('/en/');
      await act(() => i18n.changeLanguage('en'));

      expect(document.querySelector('link[rel="manifest"]')).toBeNull();
      expect(document.title).toBe('ADAM Issoufi - Fullstack Developer');
    });
  });
});
