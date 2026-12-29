# Architecture

How NgMastery is organised, and the rules that keep it clean as it grows to 52 topics and ~400 lessons. The build order and planned features are in [ROADMAP.md](./ROADMAP.md).

## The four rules

1. **1 Notion topic = 1 topic folder.** `src/app/topics/01-introduction` … `52-scenarios`, same names and order as the notes.
2. **1 subtopic = 1 lesson = 1 small demo component + `notes.md`.** A lesson component stays around 50–100 lines. If it grows past ~150, split it into child components inside the lesson folder.
3. **One registry drives everything.** `topics/topic-registry.ts` lists the 52 topics. Routes, sidebar, search, previous/next and the home map are generated from it.
4. **Code lives where it is used.**
   - Used by one lesson → the lesson folder.
   - Used by 2+ lessons of one topic → that topic's `_shared/` folder.
   - Used across topics → `src/app/shared/` (UI) or `src/app/core/` (app-wide services).

## Folder structure

```
src/
├── index.html            # inline script applies the saved theme before Angular starts
├── main.ts · main.server.ts · server.ts
├── demo-session.ts       # the demo API of topics 45 and 46, for the Node server and Cloudflare
├── styles.scss           # imports the design system below
├── styles/               # _tokens (colors, type, spacing), _reset, _typography, _components, _code, _utilities
├── types/markdown.d.ts   # lets us import notes.md as text
└── app/
    ├── app.ts · app.config.ts · app.routes.ts · app.config.server.ts · app.routes.server.ts
    ├── core/             # app-wide, no UI
    │   ├── models/       # Topic, Lesson, Part types
    │   ├── theme/        # ThemeStore (dark / light / system + accent)
    │   ├── progress/     # ProgressStore ("mark as done", last lesson)
    │   ├── content/      # notes parser, markdown renderer, Shiki highlighter
    │   ├── interview/    # "Say it like this" answers, the first 100 questions, marks and spaced review (localStorage)
    │   ├── plan/         # the study plan: a list for every day until the interview
    │   ├── snow/         # when it snows (layout/snow draws it)
    │   ├── streak/       # days on which the reader practised
    │   ├── mock-api/     # fake backend (interceptor + in-memory tables)
    │   ├── platform/     # SSR-safe localStorage
    │   ├── seo/          # page titles, description, canonical URL and share tags per page
    │   ├── boot/         # performance marks at each startup step (read by Topic 04)
    │   ├── icons.ts      # icons used by the app frame
    │   └── app-links.ts  # GitHub / LinkedIn links
    ├── layout/           # the frame around pages
    │   ├── app-shell/    # sidebar + top bar + outlet, mobile drawer, keyboard shortcuts
    │   ├── sidebar/ · topbar/ · theme-menu/ · command-palette/ · logo/
    │   ├── topic-shell/  # renders every lesson page + builds the topic routes
    │   └── term-preview/ # hover card for glossary words (loaded when the browser is idle)
    ├── shared/           # reusable UI (markdown, code-block, code-viewer, and later demo helpers)
    ├── glossary/         # glossary-terms.ts (every term, A–Z) + its tests
    ├── practice/         # coding challenges: editor, compiler worker, preview frame, checks (see "Practice")
    ├── pages/            # home, about, not-found, glossary, errors, interview, practice, playground
    └── topics/
        ├── parts.ts          # the 17 parts
        ├── topic-registry.ts # TOPICS: 01 → 52
        ├── catalog.ts        # lookups, prev/next, search
        └── NN-topic-slug/
            ├── topic.ts      # topic info, outline (planned lessons), finished lesson titles
            ├── lessons.ts    # demo + notes loaders and Code tab files (loaded when the topic opens)
            ├── _shared/      # optional: code shared by lessons of this topic
            └── lesson-slug/
                ├── lesson-slug-demo.ts / .html / .scss
                └── notes.md
```

## How a lesson page renders

```
TOPICS ──► topicRoutes() ──► /rxjs-flattening/switch-map
                                   │
                                   ▼
                              TopicShell  (topic header, lesson links, definition)
                                   │
                    ┌──────────────┼───────────────┐
                    ▼              ▼               ▼
             <router-outlet>   Notes tab        Code tab
             (lazy demo)       (notes.md)       (real source files from /code)
```

- **Notes**: `notes.md` is imported as text (`"loader": { ".md": "text" }` in `angular.json`), so it is part of the prerendered HTML. Fenced code (` ```ts `, ` ```html `, ` ```json `, ` ```bash `, ` ```text ` for folder trees) is pulled out of the markdown and shown as a highlighted, copyable code block. Tables are wrapped in `.table-wrap`, so wide ones scroll on phones.
- **Code**: `angular.json` copies `src/**` and the root config files into `/code` as static assets. The Code tab fetches them, and Shiki highlights them in the browser. What you read is exactly what runs.

## How to add a lesson

1. Create `src/app/topics/NN-topic/lesson-slug/` with:
   - `lesson-slug-demo.ts`, using `export default class LessonSlugDemo`
   - `lesson-slug-demo.html` (and `.scss` if needed)
   - `notes.md` with these headings: `## Definition`, `## Key points`, `## Say it like this`
2. Add the lesson's title to that topic's `topic.ts`, in `lessons`:

   ```ts
   { slug: 'switch-map', title: 'switchMap' },
   ```

3. Add its content to the topic's `lessons.ts`, under the same slug:

   ```ts
   'switch-map': {
     component: () => import('./switch-map/switch-map-demo'),
     notes: () => import('./switch-map/notes.md'),
     files: [], // optional extra files for the Code tab (project paths)
   },
   ```

   `topic.ts` ships in the first download, because the sidebar and search need every title. `lessons.ts` loads only when the topic opens, so adding lessons doesn't grow the first download. The first finished lesson of a topic also adds `content: () => import('./lessons')` to `topic.ts`.

   Keep `lessons` in the same order as `outline`, with the same slugs in `lessons.ts`. The registry test fails otherwise.

4. Run `npm start`. The route, sidebar entry, search result and previous/next links appear automatically.

Optional fields in `lessons.ts`: `children` (child routes for routing demos), `providers` (route-level providers, e.g. an NgRx store), and no `component` for a theory-only lesson.

Routing demos use the real router through `children`, so the address bar and Back button are real. Experiments that would break the site's router (bad configs, hash URLs, another base href) run in a separate tiny app: `sandbox()` in `src/app/topics/28-routing-basics/_shared/sandbox.ts` starts one with `createApplication()`, its own `provideRouter()` and a fake address bar (`MockPlatformLocation`), then destroys it.

## Glossary links

Like MDN, a word in the notes can link to a short definition, so a beginner can look it up and come straight back.

- In `notes.md`, write `[[signal]]`, or `[[zoneless|zoneless apps]]` when the visible text differs from the slug. Inside a table row, escape the pipe: `[[zoneless\|zoneless apps]]`.
- Link only the **first** mention in a lesson, never inside code, headings or "Say it like this", and never the term the lesson itself teaches.
- Each term lives in `src/app/glossary/glossary-terms.ts` (`short`, optional `body`, `example`, `related`, `lessons`). Keep the list A–Z by slug.
- The glossary test fails on a broken link, an unknown related term or a lesson URL that doesn't exist.
- Hovering (mouse) or focusing (keyboard) a link shows a card with the one-line definition. Clicking opens `/glossary/<slug>`, whose "Back to <lesson>" button returns to the same scroll position.

## Error index

`/errors` explains every NG and TS code the lessons mention. Any `NG0201` or `TS2729` written in `notes.md` becomes a link to its page automatically, with the same hover card as glossary words.

- Each code is one entry in `src/app/errors/angular-errors.ts`: a short `title`, a one-line `summary`, `cause` and `fix` in markdown, and one or more `cases` with the exact `message` and a `broken` and `fixed` snippet. Keep the list sorted by code. The file has no imports, because `scripts/check-error-snippets.mjs` loads it straight into Node.
- **Build errors and warnings:** `npm run check:errors` compiles every snippet with the real compiler and the project's strict settings. The broken one must print exactly the stored message, the fixed one nothing at all. Imports from `@angular/core` and `@angular/common` are added automatically; anything else the reader doesn't need to see goes in `setup`. `npm run check:errors -- --print NG8004` shows what the compiler reports.
- **Runtime errors:** `src/app/errors/repros/ngXXXX.ts` runs the same scenario for real, one broken and fixed pair per case, registered in `repros/index.ts`. The unit tests (development mode) check the full message, and the "Run it here" button runs the same code in the production build, where Angular prints only the bare code. Set `devOnly: true` when production stays silent; `npm run e2e` checks that claim.
- Messages are stored as Angular prints them, including the leading underscore that development builds add to class names (`_CartStore`). The page explains it.

## Practice

`/practice` is where readers write code. The real Angular compiler runs in their browser, the app runs next to the editor, and checks use it like a person does. `/playground` is the same editor without a task.

```
editor (CodeMirror) ──code──► Web Worker: Angular compiler + TypeScript ──► errors, or JavaScript
                                                                               │
checks click, type and read  ◄── app in an iframe (Angular, development mode) ◄┘
```

| Folder                  | What it holds                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `_lab/`                 | Code that runs outside the app: the compiler worker, autocomplete, the loop guard, the preview frame                    |
| `engine/`               | The app's side: `PracticeEngine` (talks to the worker), `LabPage` (what a check can do), `fake-api.ts`, `run-checks.ts` |
| `editor/`, `workbench/` | The code editor, and the editor + Run + feedback + Preview / Console around it                                          |
| `signals-view/`         | "Show signals" under the preview: Angular's own debug graph of the running app, read a few times a second and drawn     |
| `exercises/`            | The short exercises at the end of a lesson: reads `exercises.md`, runs its checks written in words                      |
| `challenge-list.ts`     | Every challenge: title, group, level, minutes, and the lessons it practises                                             |
| `challenges/<slug>/`    | `challenge.md` (Task, Starter, Solution, Hints, Why it works) and `checks.ts`                                           |

- `scripts/build-practice-lab.mjs` bundles the compiler, the types and Angular for the frame into `public/practice-lab/` (git-ignored) before `npm start` and `npm run build`. Restart `ng serve` after running it by hand.
- The compiler is 4.8 MB, so it loads only on practice pages, and `src/server.ts` sends the Brotli copy (1.1 MB). It must never reach the first download: import `challenge-list.ts` only from lazy pages, or with `import()`.
- Reader code runs in the frame, never in the site's page. `guard-loops.ts` stops endless loops. Drafts and progress stay in the browser (`PracticeStore`).

**How to add a challenge**

1. Create `src/app/practice/challenges/<slug>/challenge.md` with the five sections. The main component is always `export class App`. The starter must compile, and must fail the checks.
2. Write `checks.ts`: 2 to 5 checks. Each name says what the app must do, in words the reader can follow. Prefer behaviour (`page.click('Add')`, `page.sees('1 task left')`) over reading the source; use `page.source` only when the point is _how_ it is written.
3. Add it to `CHALLENGES` in `challenge-list.ts`. The first lesson in `lessons` gives the interview question shown after solving.
4. `npx playwright test e2e/practice.spec.ts -g "/<slug>:"` proves that the starter fails and the solution passes.

A "fix the bug" challenge needs a bug that is real in the installed Angular version. Run it and watch it fail before you write the explanation.

## Coding conventions

- **Modern Angular only:** standalone components, signals for state, `inject()`, `@if` / `@for` / `@switch`, `@Service()` for services, functional guards / interceptors / resolvers. OnPush and zoneless are the Angular 22 defaults.
- **Naming:** kebab-case files with v20+ naming (`theme-store.ts` → `ThemeStore`). Demo components end in `Demo`.
- **Imports:** use the path aliases `@core/*`, `@layout/*`, `@shared/*`, `@topics/*`, `@glossary/*`, `@errors/*`, `@practice/*`.
- **Comments:** English, with section headers written as `// SECTION NAME`.
- **No `any`.** Strict TypeScript and strict templates are on.
- **Legacy syntax** (`*ngIf`, `@Input()`, class guards) appears only in lessons that compare old and new, because interviewers still ask about it.

## Design system

- Every color, size and radius is a CSS variable in `src/styles/_tokens.scss`.
- Dark is the default theme. Light mode and the accent presets (Angular, Ocean, Lime) only swap variables.
- Backgrounds are neutral warm grays that get lighter as a surface rises: `--sidebar-bg` < `--bg` < `--surface` < `--raised`. Only the accent carries color, so text stays easy to read.
- Plain elements already look right: a `<button>` looks like a button. Variants are `.btn-primary`, `.btn-ghost` and `.icon-btn`. Surfaces are `.panel` and `.callout`, plus `.badge`, `.data-table` and `.segmented` (a `role="radiogroup"` of buttons). Layout helpers for demos: `.stack`, `.row`, `.cols` (responsive columns), `.field` (label above input) and `.table-wrap` (a table that scrolls sideways on small screens).
- The brand gradient appears only where it means something: the logo, live topics, the active topic and the demo stage.

## Mock API

`core/mock-api/mock-api-interceptor.ts` answers every `api/...` request, so API demos work without a server, including on the deployed site.

| Request                     | Result                                                         |
| --------------------------- | -------------------------------------------------------------- |
| `GET api/users`             | List (supports `?q=`, `?page=`, `?limit=`)                     |
| `GET api/users/3`           | One row                                                        |
| `POST api/users`            | Create                                                         |
| `PUT` / `PATCH api/users/3` | Replace / merge                                                |
| `DELETE api/users/3`        | Delete                                                         |
| `POST api/auth/login`       | Fake JWT + refresh token (password `angular`, `?ttl=` seconds) |
| `POST api/auth/refresh`     | A new access token                                             |
| `GET api/me`                | 401 without a valid, unexpired Bearer token                    |
| `GET api/echo`              | The request as the server saw it                               |
| `POST api/upload`           | Upload progress events, then 201                               |

Collections: `users`, `products`, `posts`, `todos`. Add `?delay=2000` to any URL to simulate a slow network, `?fail=500` to force an error, or `?flaky=2&key=abc` to fail the first 2 requests with that key. Any column works as an exact filter on lists: `api/posts?userId=1`.

For demos that need a **real** network request (fetch vs XHR, progress, 404s, CORS), `public/demo-data/` holds static files served by the site itself: `users.json`, a 633 KB `catalog.json` and `not-json.txt`.

## SSR and prerendering

- Every route is prerendered at build time (`app.routes.server.ts`).
- Browser-only code (localStorage, matchMedia, the clipboard) is guarded. `ProgressStore` loads after the first render, so server and browser HTML match during hydration.
- **Deploying the SSR server:** add your domain to `security.allowedHosts` in `angular.json` (or set the `NG_ALLOWED_HOSTS` env var). Angular rejects unknown hosts to prevent SSRF.
- **Cloudflare Pages:** `scripts/cloudflare.mjs` turns the build into `dist/cloudflare`: pages as `path.html`, plus `_routes.json`, `_redirects` and `_headers` made from Angular's own route manifest. `functions/[[path]].ts` handles the few pages that are not files, `functions/demo-session/` the demo API. New routes need no extra step.
- **Unknown URLs:** the `/404` route is prerendered, and `server.ts` answers any URL it can't match with that page and a real 404 status. On Cloudflare `404.html` does the same.

## Quality gates

| Command                | Checks                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`         | angular-eslint (TypeScript + template accessibility)                                                                                                                                                                                                                                                                                                                               |
| `npm run format:check` | Prettier formatting                                                                                                                                                                                                                                                                                                                                                                |
| `npm run test:ci`      | Vitest unit tests: registry, glossary, error index, runtime error messages, interview answers, challenges                                                                                                                                                                                                                                                                          |
| `npm run check:errors` | Every error-index snippet against the real compiler                                                                                                                                                                                                                                                                                                                                |
| `npm run build`        | Production build, budgets and prerendering                                                                                                                                                                                                                                                                                                                                         |
| `npm run e2e`          | Playwright on the production build: every prerendered page at 360px with no console errors, the error-page buttons, every practice challenge (starter fails, solution passes), and `e2e/facts` (the numbers each tested demo measures). Facts measured with real timers (RxJS, async/await) run in a second project, one at a time, after the rest, so a busy CPU can't shift them |

CI (`.github/workflows/ci.yml`) runs all of them on every push. Locally, `npm run e2e` reuses a server already running on port 4000, so restart it after a new build.

## Authoring scripts

`scripts/authoring/` holds the helpers used to write lessons (not part of the build):

- `probe-cases.mjs <topic> <lesson,...> [base-url]` clicks every "Measured" case and prints the results, to copy into notes tables and e2e specs.
- `link-terms.py '<NN>-*' [--apply]` links the first mention of glossary terms in a topic's notes.

[AUTHORING.md](./AUTHORING.md) is the full checklist for building a topic.

## Packages added later, when their topics arrive

| Topic                               | Package                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| 38 State management                 | `@ngrx/store`, `@ngrx/effects`, `@ngrx/entity`, `@ngrx/signals`, `@ngrx/store-devtools` |
| 39 / 49 Performance, Material & CDK | `@angular/material`, `@angular/cdk`                                                     |
| 44 Testing (E2E)                    | `@playwright/test`                                                                      |
