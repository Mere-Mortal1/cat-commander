---
name: testing-cat-commander
description: Test the cat-commander app's unit test suite and verify coverage. Use when validating test infrastructure or checking test coverage after changes.
---

# Testing cat-commander

## Overview
cat-commander is a React + TypeScript + Vite app for CAT exam aspirants. It uses Vitest for unit testing with jsdom environment and @testing-library/react for component tests.

## Prerequisites
- Node.js v16+
- Run `npm install` to install dependencies

## Running Tests

```bash
# Run all tests
npm run test

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Test Structure
- `src/utils/*.test.ts` - Utility module tests (analytics, storage, csv, cn)
- `src/components/*.test.tsx` - Component tests (AddMock, Dashboard, Insights)
- `src/test/setup.ts` - Test setup file (imports @testing-library/jest-dom)

## What to Verify
1. All tests pass with zero failures (`npm run test`)
2. Coverage thresholds: utils modules >=95% statements, tested components >=80%
3. No new build errors introduced (`npm run build`) - note: `types.ts` has a pre-existing parse error (duplicate empty `SectionStats` interface on line 30) that causes both `tsc` and the coverage parser to emit warnings. This is not related to tests.
4. Test dependencies are in `devDependencies` and test config is scoped to the `test` block in `vite.config.ts`

## Known Issues
- `src/types.ts` has a duplicate empty `SectionStats` interface definition that causes a TS parse error. This is pre-existing and does not affect test execution, but it does cause `npm run build` to fail and the coverage tool to log a warning about excluding `types.ts`.
- Component labels in `AddMock.tsx` lack `htmlFor` attributes, so tests use `getByPlaceholderText` instead of `getByLabelText`.
- Recharts components must be mocked in jsdom tests (see `Dashboard.test.tsx` for the mock pattern).

## Devin Secrets Needed
None - this is a frontend-only app with localStorage, no API keys required.

## Tips
- When adding new component tests that use recharts, mock the recharts module to avoid jsdom rendering issues.
- The `Insights` component requires a `goal` prop (number) in addition to `mocks`.
- Coverage reports may show a warning about `types.ts` being excluded - this is expected and harmless.