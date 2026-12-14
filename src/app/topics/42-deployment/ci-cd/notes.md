## Definition

**CI (continuous integration)** runs the same checks on a clean machine for every push and pull request: install, lint, format check, unit tests, build, end-to-end tests. **CD (continuous delivery or deployment)** takes a commit that passed and ships the built files to the server automatically. With GitHub Actions the pipeline is a YAML file in `.github/workflows/`; each step is a shell command (`run:`) or a ready-made action (`uses:`). If one step fails, the steps after it are skipped and nothing ships.

## Example

```yaml
on:
  push: { branches: [main] }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run test:ci
      - run: npm run build
      # deploy: only from main, only after every check passed
      - if: github.ref == 'refs/heads/main'
        run: npm run deploy # uploads dist/my-app/browser to the host
        env: { DEPLOY_TOKEN: '${{ secrets.DEPLOY_TOKEN }}' }
```

## Key points

- **Measured in the demo:** this site's real workflow file, served from the build.

  | Measured                 | Result                                                                                         |
  | ------------------------ | ---------------------------------------------------------------------------------------------- |
  | When it runs             | every push to `main` and every pull request, on `ubuntu-latest`                                |
  | Its commands, in order   | `npm ci` → lint → format check → unit tests → error snippets → build → install a browser → e2e |
  | Ready-made actions       | `actions/checkout@v4`, `actions/setup-node@v4`, `actions/upload-artifact@v4`                   |
  | Node version             | 24.15.0, read from `.nvmrc` by both CI and developers                                          |
  | What the npm scripts run | `build`: `ng build` · `lint`: `ng lint` · `test:ci`: `ng test --watch=false`                   |

- **`npm ci`, not `npm install`:** it installs exactly what `package-lock.json` says and fails if the lock file and `package.json` disagree. Builds become repeatable.
- **Cheap checks first:** lint and format take seconds, e2e takes minutes. A failure early saves the rest of the run.
- **`ng build` is already production** (the default configuration), so CI needs no `--configuration` flag.
- **Tests in CI must not watch:** `ng test --watch=false` runs once and exits with an error code on failure.
- **Secrets live in the CI settings** (`secrets.X`), never in the repository or in environment files.
- **Deploy targets:** `ng deploy` with a builder like `@angular/fire`, or upload `dist/<app>/browser` to any static host; [[ssr|SSR]] apps also run `dist/<app>/server/server.mjs` on Node.
- This site has no deploy step: its CI proves every commit, and hosting is set up separately.

## Say it like this

"CI runs the same checks for every push and pull request on a clean machine: install with npm ci, lint, format, unit tests, build, and end-to-end tests. CD then ships a commit that passed. If a step fails, the later steps are skipped and nothing is deployed. In the demo I read this site's real GitHub Actions file: it runs on every push to main and every pull request, uses npm ci, takes Node from the .nvmrc file, and runs eight commands from lint to the Playwright end-to-end tests."
