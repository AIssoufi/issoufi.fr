import { theme } from '../theme/theme.ts';
import { LOGO_BLOCKS, LOGO_GRID_SIZE } from './logo.ts';

/** The blocks of the logo, each with its name. */
const blocks = Object.entries(LOGO_BLOCKS).map(([name, block]) => ({ name, ...block }));

describe('LOGO_BLOCKS', () => {
  it('draws the i of the redesign: a lime dot over a bone stem, on a 64 × 64 grid', () => {
    expect(LOGO_GRID_SIZE).toBe(64);
    expect(LOGO_BLOCKS).toEqual({
      dot: { x: 24, y: 11, width: 16, height: 12, color: 'accent-foreground' },
      stem: { x: 24, y: 27, width: 16, height: 26, color: 'foreground' },
    });
    expect(theme.colors[LOGO_BLOCKS.dot.color]).toBe('#c8f560');
    expect(theme.colors[LOGO_BLOCKS.stem.color]).toBe('#edede8');
  });

  it.each(blocks)('keeps the $name inside the grid', ({ x, y, width, height }) => {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
    expect(x + width).toBeLessThanOrEqual(LOGO_GRID_SIZE);
    expect(y + height).toBeLessThanOrEqual(LOGO_GRID_SIZE);
  });

  it.each(blocks)('fills the $name with a color of the theme', ({ color }) => {
    expect(theme.colors).toHaveProperty([color]);
  });

  it('leaves a gap between the dot and the stem, which keeps them apart in a small icon', () => {
    const { dot, stem } = LOGO_BLOCKS;

    expect(stem.y - (dot.y + dot.height)).toBeGreaterThan(0);
  });

  it('centers the i on its grid, as the icons center it', () => {
    const left = Math.min(...blocks.map(({ x }) => x));
    const right = Math.max(...blocks.map(({ x, width }) => x + width));
    const top = Math.min(...blocks.map(({ y }) => y));
    const bottom = Math.max(...blocks.map(({ y, height }) => y + height));

    expect((left + right) / 2).toBe(LOGO_GRID_SIZE / 2);
    expect((top + bottom) / 2).toBe(LOGO_GRID_SIZE / 2);
  });
});
