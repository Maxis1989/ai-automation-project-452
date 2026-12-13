export default [
  {
    files: ['**/*.js'],
    languageOptions: {
      globals: {
        AbortSignal: 'readonly',
        fetch: 'readonly',
        URL: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'error',
      quotes: ['error', 'single'],
      semi: ['error', 'always'],
    },
  },
];
