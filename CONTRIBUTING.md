# Contributing to GDPR

[Português (Brasil)](docs/CONTRIBUTING.pt-BR.md) · [Back to the README](README.md)

To [report a bug](https://github.com/obolseiro/GDPR/issues/new), include your browser, operating system, steps to reproduce, expected result and actual result. For rendering issues, include the palette, slider values and export dimensions.

## Set up a fork

[Fork the repository](https://github.com/obolseiro/GDPR/fork), install Node.js 22.12 or later and replace YOUR-USERNAME below with your GitHub login.

```sh
git clone https://github.com/YOUR-USERNAME/GDPR.git
cd GDPR
git remote add upstream https://github.com/obolseiro/GDPR.git
git switch -c feat/my-change
npm ci
npm run dev
```

## Make and verify your change

- Keep both READMEs and the [English](FEATURES.md) and [Portuguese](docs/FEATURES.pt-BR.md) feature guides in sync.
- To replace a palette, edit its five hex values in `render.ts` and the matching entries in `ptNames` and `enNames` in `main.tsx`. Collections currently contain six palettes each. Update navigation and tests together if that changes.
- Check both languages, keyboard navigation, mobile layout and PNG export. Add a regression case to `editor.spec.ts` or `studio.spec.ts` for new behavior.

In another terminal, run these commands from the project root.

```sh
npx playwright install chromium
npm run build
npm test
```

Playwright starts Vite or reuses the server on port 5173. Make sure any existing server on that port belongs to this project. To refresh the four editor screenshots on macOS or Linux, run `SCREENSHOTS=1 npm test` and review the files in `docs/`.

## Open a pull request

Review the diff and stage new files explicitly with `git add path/to/file`.

```sh
git add -p
git diff --cached
git commit -m "Describe the change"
git push -u origin HEAD
```

Open a pull request from your branch to `obolseiro/GDPR` on `main`. Explain the problem, the change and how to verify it. Link related issues and include before-and-after screenshots for visual changes.
