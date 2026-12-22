import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '**/dist',
      '**/node_modules',
      '**/coverage',
      '**/.next',
      '**/.turbo',
      '**/src/generated',
      '**/next-env.d.ts',
      // the brand reels are a separate Remotion package with its own checks
      'video/**',
      // agent tooling and local reference files, not site code
      '.claude/**',
      '.agents/**',
      '.codex/**',
      '.gemini/**',
      'graphify-out/**',
      'assets/**',
      'photos/**'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-floating-promises': 'error'
    }
  },
  // Content layer (buildPlan D35, §21.9): only query functions and scripts read content/.
  // Pages and components call features/*/queries.ts, so the move to MongoDB changes those files only.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/features/*/queries.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@content/*',
                '../content/*',
                '../../content/*',
                '../../../content/*',
                '../../../../content/*'
              ],
              message: 'Read content through features/*/queries.ts (buildPlan D35).'
            }
          ]
        }
      ]
    }
  },
  { files: ['**/*.{js,mjs,cjs}'], ...tseslint.configs.disableTypeChecked },
  prettier
)
