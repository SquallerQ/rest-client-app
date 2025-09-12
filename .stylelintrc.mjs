import { readFileSync } from 'fs';
import { join } from 'path';

const gitignorePatterns = (() => {
  try {
    const gitignore = readFileSync(join(process.cwd(), '.gitignore'), 'utf8');
    return gitignore
      .split('\n')
      .filter((line) => line.trim() && !line.startsWith('#'))
      .map((line) => line.trim().replace(/^\//g, '').replace(/\/$/, '/**/*'))
      .filter((pattern) => pattern);
  } catch {
    return [];
  }
})();

export default {
  ignoreFiles: gitignorePatterns,
  extends: [
    'stylelint-config-standard-scss',
    'stylelint-config-recommended-scss',
    'stylelint-config-idiomatic-order',
    'stylelint-prettier/recommended',
  ],
  plugins: ['stylelint-scss', 'stylelint-order'],
  rules: {
    'prettier/prettier': true,
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$|^Toastify__.*$',
      {
        message: 'Expected class selector to be camelCase or a known external class',
      },
    ],
    'scss/at-mixin-pattern': '^[a-z][a-zA-Z0-9]*(-[a-z][a-zA-Z0-9]*)*$',
    'scss/at-function-pattern': '^[a-z][a-zA-Z0-9]*(-[a-z][a-zA-Z0-9]*)*$',
    'scss/dollar-variable-pattern': '^[a-z][a-zA-Z0-9]*(-[a-z][a-zA-Z0-9]*)*$',
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['export'],
      },
    ],
    'property-no-unknown': [
      true,
      {
        ignoreSelectors: [':export'],
      },
    ],
  },
};
