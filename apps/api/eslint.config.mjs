import base from '../../packages/eslint-config/base.js';

export default [
  ...base,
  {
    languageOptions: {
      globals: { console: 'readonly' },
    },
  },
];
