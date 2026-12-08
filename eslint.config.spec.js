// @vitest-environment node
import { ESLint } from 'eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';

// Lints code with eslint.config.js, as `pnpm lint` does, under the path of a file of the app

const RULE_PREFIX = 'jsx-a11y-x/';
const APP_FILE = 'src/components/Example/Example.tsx';
const LIST_FILE = 'src/components/List/List.tsx';
const SPEC_FILE = 'src/components/Example/Example.spec.jsx';

const eslint = new ESLint({ cwd: import.meta.dirname });

/**
 * Lints a component that returns the given JSX, and returns the ids of the jsx-a11y rules that
 * report it.
 */
const getAccessibilityRules = async ({ jsx, filePath = APP_FILE }) => {
  const code = `export const Example = () => (\n  ${jsx}\n);\n`;
  const [result] = await eslint.lintText(code, { filePath });

  return result.messages
    .map(({ ruleId }) => ruleId ?? '')
    .filter(ruleId => ruleId.startsWith(RULE_PREFIX));
};

describe('eslint.config.js', () => {
  it('turns on every rule of the recommended jsx-a11y config for the TypeScript of the app', async () => {
    const { rules } = await eslint.calculateConfigForFile(APP_FILE);
    const recommendedRules = Object.keys(jsxA11y.configs.recommended.rules);

    expect(recommendedRules.length).toBeGreaterThan(0);
    recommendedRules.forEach(rule => {
      expect(rules).toHaveProperty(rule);
    });
  });

  it.each([
    ['an image without alt text', '<img src="/chess-480.webp" />', 'jsx-a11y-x/alt-text'],
    [
      'a click handler on a div',
      '<div onClick={() => undefined}>Menu</div>',
      'jsx-a11y-x/no-static-element-interactions',
    ],
    ['a link without content', '<a href="/en" />', 'jsx-a11y-x/anchor-has-content'],
    ['a redundant role of a button', '<button role="button" />', 'jsx-a11y-x/no-redundant-roles'],
  ])('reports %s', async (_, jsx, rule) => {
    expect(await getAccessibilityRules({ jsx })).toContain(rule);
  });

  it.each([
    ['the list role of the ul of List', '<ul role="list" />', LIST_FILE],
    ['the navigation role of a nav, the default exception', '<nav role="navigation" />', APP_FILE],
    ['an image with alt text', '<img src="/chess-480.webp" alt="" />', APP_FILE],
  ])('accepts %s', async (_, jsx, filePath) => {
    expect(await getAccessibilityRules({ jsx, filePath })).toEqual([]);
  });

  it('leaves the specs out, whose JSX only drives the tests', async () => {
    expect(
      await getAccessibilityRules({ jsx: '<img src="/chess-480.webp" />', filePath: SPEC_FILE }),
    ).toEqual([]);
  });
});
