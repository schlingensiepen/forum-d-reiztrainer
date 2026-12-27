import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import tseslint from 'typescript-eslint';

/** Markup belongs into the templates of index.html, so building it in code is an error. */
const noMarkupInCode = [
  {
    selector:
      'CallExpression[callee.property.name=/^(createElement|createElementNS|insertAdjacentHTML|setHTML|setHTMLUnsafe|createContextualFragment|parseFromString)$/]',
    message: 'Put the markup into a <template> in index.html and clone it.',
  },
  {
    selector: 'AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]',
    message: 'Put the markup into a <template> in index.html and clone it.',
  },
  {
    selector:
      'CallExpression[callee.object.name="document"][callee.property.name=/^(write|writeln)$/]',
    message: 'Put the markup into a <template> in index.html and clone it.',
  },
];

export default tseslint.config(
  { ignores: ['dist/', 'playwright-report/', 'test-results/'] },
  js.configs.recommended,
  tseslint.configs.strict,
  {
    files: ['src/**/*.ts'],
    extends: [jsdoc.configs['flat/recommended-typescript-error']],
    rules: {
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
      // Types and names say what goes in and out; comments explain the rest.
      'jsdoc/require-param': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/require-jsdoc': [
        'error',
        { publicOnly: true, contexts: ['TSInterfaceDeclaration', 'TSTypeAliasDeclaration'] },
      ],
      'no-restricted-syntax': ['error', ...noMarkupInCode],
    },
  },
  {
    // The rules of the game must run without a browser, e.g. in unit tests.
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['**/ui/*', '**/i18n/*', '**/sw/*'] }],
      'no-restricted-globals': ['error', 'document', 'window', 'navigator', 'localStorage'],
    },
  },
);
