# Roadmap

The plan for taking NgMastery from its first live topics to a finished, public site.

## Goal

The first place an Angular developer opens to **understand** a concept and to **answer it in an interview**.

angular.dev stays the official reference, and MDN-style docs are complete but heavy to read. NgMastery wins on four things together, which no other Angular site has:

1. **Simple English.** A short definition first, then code, then key points.
2. **Proof, not claims.** Every lesson has a live demo that measures the real behaviour.
3. **Interview ready.** Every lesson ends with "Say it like this", an answer to say out loud.
4. **Verified.** Every Angular 22 fact is checked against the installed source and compiler, not copied from blog posts.

Since December 2026 there is a fifth: **you write it yourself.** `/practice` compiles the reader's code with the real Angular compiler and checks the running app, and lessons end with two-minute exercises ("Your turn").

Every feature and lesson below is judged against these five.

## Where we are

|                | Done | Total                 |
| -------------- | ---- | --------------------- |
| Topics         | 52   | 52                    |
| Lessons        | 412  | 412                   |
| Glossary terms | 324  | grows with each topic |
| Challenges     | 54   | grows with new ideas  |
| Exercises      | 196  | grows topic by topic  |

Already shipped: dark and light themes with accent presets, SSR with every page prerendered, Ctrl+K search, progress tracking ("Mark as done", continue where you left off), Notes and Code tabs with copy buttons, previous/next links, MDN-style glossary links with hover cards, phone layout, the Angular error index (`/errors`, 77 codes, each message checked against the real compiler or runtime), a "Checked on Angular 22.x" note on every lesson, interview practice (`/interview`: one question per lesson with the "Say it like this" answer hidden, "knew it" / "revise" marks saved in the browser, and a one-card-at-a-time practice mode), `#` links on every notes section, an "Edit these notes on GitHub" link, `←` / `→` between lessons, coding practice (`/practice`: 54 challenges in 9 groups, and `/playground`), site pages in search, and CI (lint, format, unit tests, error snippets, build, Playwright on every page).

## Syllabus check

**Resources, `@defer` and directives were already in the syllabus.** They are topics 34, 37 and 09. They look missing because the sidebar lists only finished topics. The home page shows all 52, with unfinished ones dimmed.

The full syllabus was then compared with the Angular 22 APIs installed in this repo. These 23 lessons were missing and are now in the outlines. No topic was added or renumbered, so the 52 topics still match the Notion pages one to one.

| Topic                 | Added lessons                                              | Why                                                                            |
| --------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 08 Control Flow       | `for-context-empty`                                        | `$index`, `$first`, `$even` and `@empty` are asked with every `@for` question  |
| 12 Lifecycle Hooks    | `hooks-with-signals`                                       | "Which hooks do we still need with signals?" is a standard modern question     |
| 14 Dynamic Components | `angular-elements`                                         | "What are Angular Elements?" is a standard question                            |
| 28 Routing Basics     | `location-strategies`, `scroll-fragments`                  | Hash vs path strategy; scroll restoring and `#anchor` links                    |
| 30 Lazy Loading       | `route-reuse-strategy`                                     | Keeping a page alive between visits                                            |
| 33 Reactive Forms     | `typed-forms`, `update-on`                                 | Typed forms and `nonNullable`; validating on blur or submit                    |
| 35 Signal Forms       | `reactive-interop`                                         | Using an existing `FormControl` inside a signal form                           |
| 19 RxJS Operators     | `custom-operator`                                          | "Write your own operator" is a common coding question                          |
| 27 Resources          | `status-reload`, `local-updates`, `streaming`, `snapshots` | The six statuses, `reload()`, `set()`, streamed values, keeping the old value  |
| 37 Deferrable Views   | `loading-states`, `what-gets-deferred`, `testing-defer`    | `@placeholder` / `@loading` / `@error` timing; why a block is not split; tests |
| 40 SSR & Hydration    | `pending-tasks`                                            | Why the server waits, and how to debug an app that never becomes stable        |
| 42 Deployment         | `pwa-service-worker`                                       | Offline support and caching                                                    |
| 51 What's New         | `ai-tooling`                                               | `ng mcp` and the AI helpers that ship with the CLI                             |
| 52 Scenarios          | `data-table`, `multi-step-form`, `optimistic-update`       | Common machine-test tasks                                                      |

Experimental APIs (`snapshots`, `debounced`, parts of Signal Forms) get an "Experimental" label in the lesson, because their shape can still change.

### Second check (November 2026)

The outlines were read again against three things: the Angular 22 source in `node_modules`, the questions interviewers ask most, and the older codebases (Angular 9 to 18) that many teams still maintain. 19 lessons were added and one duplicate replaced. Still 52 topics, no renumbering.

**Old-style Angular that real jobs still use.** Interviews and existing code still use these, so each one is taught next to its modern replacement:

| Topic                 | Added                 | Why                                                                                                            |
| --------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------- |
| 16 Advanced DI        | `provide-functions`   | `RouterModule.forRoot()` vs `provideRouter()`: writing your own `provideX()` with `makeEnvironmentProviders()` |
| 31 Guards & Resolvers | `class-vs-functional` | Class guards (`implements CanActivate`) are in most older apps and still asked about                           |
| 24 Interceptors       | `class-interceptors`  | `HttpInterceptor` classes with `HTTP_INTERCEPTORS` and `withInterceptorsFromDi()`                              |
| 36 Change Detection   | `run-outside-angular` | `NgZone.runOutsideAngular()` for scroll and timer code in apps that still use Zone.js                          |
| 43 Testing Basics     | `jasmine-karma`       | Karma and Jasmine run the tests of most apps created before v21; the syntax maps almost 1:1 to Vitest          |
| 50 Architecture       | `ngmodule-structure`  | Core, shared and feature modules: the layout of every pre-standalone codebase                                  |
| 51 What's New         | `upgrade-old-app`     | Upgrading an old app one major version at a time with `ng update`                                              |

**Gaps in what Angular 22 does today:**

| Topic               | Added                                                     | Why                                                                                                                                                  |
| ------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 23 HttpClient       | `provide-http-client`                                     | Verified in the v22 source: `provideHttpClient()` now uses the **fetch** backend by default. Upload progress needs `withXhr()`, or it throws NG02824 |
| 23 HttpClient       | `cors-proxy`                                              | "How do you handle CORS in development?" The dev-server proxy config                                                                                 |
| 43 Testing Basics   | `zoneless-tests`, `coverage`                              | Zoneless is the default, so async tests wait with `await fixture.whenStable()`; plus reading a coverage report                                       |
| 39 Performance      | `web-vitals`                                              | LCP, CLS and INP: the numbers Google ranks on and that performance questions are about                                                               |
| 40 SSR & Hydration  | `seo-meta`                                                | `Title` and `Meta` per route, canonical links: "How do you make an Angular app SEO-friendly?"                                                        |
| 38 State Management | `ngrx-actions-reducers`, `ngrx-selectors`, `ngrx-effects` | One lesson for all of NgRx was too much. Each part is a separate interview question                                                                  |

**Basics that were missing:**

| Topic                    | Added                   | Why                                                                                      |
| ------------------------ | ----------------------- | ---------------------------------------------------------------------------------------- |
| 02 TypeScript            | `promises-async-await`  | Resource loaders, app initializers, `firstValueFrom()` and tests all use `async`/`await` |
| 32 Template-Driven Forms | `custom-validators`     | A custom validator for `ngModel` needs a directive with `NG_VALIDATORS` (built)          |
| 17 RxJS Basics           | `observable-to-promise` | `firstValueFrom()` and `lastValueFrom()`, since `toPromise()` is deprecated              |
| 52 Scenarios             | `websocket-live`        | Live updates with RxJS `webSocket()`: a common machine-test and system question          |

**Duplicate removed:** topic 42 had an `environments` lesson that topic 03 already teaches. It is now `runtime-config`: loading settings from a JSON file when the app starts, so one build can be deployed to every environment.

**Moved and merged:** `route-providers` moved from topic 16 to Lazy Loading, where route-level injectors are created. Lazy Loading's `can-match-lazy` merged into the Guards topic's `can-match`. Error Handling's `http-errors` and `rxjs-errors` repeated the HTTP and RxJS topics, so they became `error-layers` (which layer catches which error) and `error-reporting` (sending errors to a monitoring service).

**Checked and already covered:** NgModule anatomy (in `standalone-vs-ngmodule`), what template expressions allow (in `interpolation`), `::ng-deep` (in `host-styling`).

The new lessons in topics 02 (`promises-async-await`) and 17 (`observable-to-promise`) are built. The Notion checklists get the new items when each topic is built.

### Third pass: the order (November 2026)

The topics were in the order of the original notes, which put RxJS (then 27–32) after Routing, Forms and HTTP. But those topics need it: route params are Observables, router events need `filter`, `valueChanges` needs `debounceTime` and `switchMap`, every HTTP call returns an Observable, and interceptors use `catchError`, `retry`, `finalize` and `switchMap`. Resolvers also called HTTP before the HTTP topic.

So topics 17–35 were renumbered while they were still unbuilt (lesson URLs use slugs, so no link changed, and the Notion page titles were renamed to match):

| New   | Topics                                                   | Was        |
| ----- | -------------------------------------------------------- | ---------- |
| 17–22 | RxJS: basics, subjects, operators, errors & sharing      | 27–32      |
| 23–24 | HttpClient, interceptors                                 | 25–26      |
| 25–27 | Advanced signals, signals ↔ RxJS interop, resources      | 33, 35, 34 |
| 28–31 | Routing, params, lazy loading, guards & resolvers        | 17–20      |
| 32–35 | Template-driven, reactive, custom controls, Signal Forms | 21–24      |

Interop now comes before Resources, because `rxResource` and `toSignal()` build on it. Inside topics, lessons were reordered so each one uses only what came before: the first HttpClient lessons set up `provideHttpClient()` and wrap calls in a service; interceptors start with the auth token, not the execution order; `form-states` (touched, dirty) comes before validation messages that depend on them; SSR's `browser-only-code` comes right after the rendering basics, because every later lesson needs it.

## The lesson standard

A lesson is done only when all of this is true:

- [ ] **Definition** is the exact short one from the Notion notes.
- [ ] **Live demo** shows real, measured behaviour (DOM changes, timings, counts), never a fake animation.
- [ ] **Notes** follow: Definition → code → Key points → Say it like this. Simple English, one idea per sentence.
- [ ] **Say it like this** is a real question and a 35–55 word answer (about 20 seconds out loud) that stays true next year. See "Interview answers" in [AUTHORING.md](./AUTHORING.md).
- [ ] **Facts are verified** against the installed Angular source or compiler output.
- [ ] **Old vs new** is shown where interviewers still ask about the old way (`*ngIf`, `@Input()`, NgModules).
- [ ] **Glossary:** new words are added, and the first mention of each known word is linked.
- [ ] **Code** is the simplest version that works: signals, `inject()`, `@if` / `@for`, no `any`, `// SECTION NAME` comments.
- [ ] **Measured facts are tested:** the numbers the notes quote from the demo get a test in `e2e/facts/<topic>.spec.ts`, and the lessons get `factsTested: true`.
- [ ] **Error codes have pages:** every NG/TS code in the notes has an entry in `src/app/errors/angular-errors.ts` (a unit test enforces it), with a checked message and a broken and fixed snippet.
- [ ] **Checks pass:** lint, format, unit tests, `check:errors`, build, `e2e` (no console errors, no sideways scroll at 360px).
- [ ] **Notion** page for the topic is updated to match.

## Site features

In priority order. Each one makes the site easier to read or more useful before an interview.

### 1. Reading

| Feature               | What the reader gets                                                              |
| --------------------- | --------------------------------------------------------------------------------- |
| "On this page" list   | The sections of the lesson, with the current one highlighted while scrolling      |
| Heading links         | Every heading has a `#link`, so one exact answer can be shared (shipped)          |
| Keyboard navigation   | `←` / `→` for previous and next lesson (shipped)                                  |
| "Edit on GitHub" link | One click to fix a typo, which is how open-source docs get contributors (shipped) |

### 2. Interview mode

This is what no official documentation has, so it is our strongest feature.

| Feature             | What the reader gets                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Questions per topic | Every question of a topic on one page, answers hidden until clicked (shipped)                                                   |
| `/interview` page   | All questions across topics, by topic (shipped); a level filter is still to do                                                  |
| Flashcards          | Question on the front, "Say it like this" on the back, with "knew it" / "revise" tracking (shipped as "Practice one at a time") |
| Cheat sheet         | One printable page per topic                                                                                                    |

Shipped in December 2026: the mock interview (`/interview/mock`: three questions, a clock, one task to code), missed questions that come back after 1, 3 and 7 days (`/interview/review`), the study plan (`/plan`), the challenge of the day with a streak, a share card for a solved challenge, and the live signals view in every editor. It also snows: by itself only on the home page in the holiday season, and anywhere with the button in the top bar. The 100 questions to know first are in `src/app/core/interview/first-questions.ts`.

The questions are built from the notes that already exist ("Say it like this" and the rapid-fire lists), so nothing is written twice.

### 3. Going public

| Feature | Notes                                                                                                                                    |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy  | Shipped: Cloudflare Pages serves the site; `render.yaml` runs the SSR server for four pages (see the README)                             |
| SEO     | Shipped: a description per page (a lesson's definition), canonical URLs, share cards, `sitemap.xml` (written by the build), `robots.txt` |
| README  | Screenshots and a short clip of a demo, since the README is the first thing people see                                                   |

### 4. Later

- Exercises for the other topics, in the format of [AUTHORING.md](./AUTHORING.md). A topic without good two-minute exercises gets none.
- More challenges. These topics have none and would suit one: RxJS basics and subjects (17, 18), lazy loading and `@defer` (30, 37), testing (43, 44), error handling (46), animations (47) and accessibility (49).
- A true-black theme next to the current gray dark theme.
- Old vs new syntax switch on code samples.
- A "what changed" page listing new and updated lessons.

## Folder structure

No restructure is needed. The current layout is the modern Angular shape (feature folders, no `components/` or `services/` buckets, v20+ file names), and adding a lesson touches only its own folder.

Rules that keep it clean as it grows to about 400 lessons:

- **One lesson, one folder:** `lesson-slug-demo.ts/.html/.scss` plus `notes.md`. Helper files sit next to the demo and are named for what they are (`stopwatch.ts`, `effect-lab.ts`).
- **Used by one topic:** put it in that topic's `_shared/`.
- **Used by two or more topics:** move it to `shared/ui` (components) or `shared/utils` (functions).
- **No UI and app-wide:** `core/`.
- **A file past roughly 150 lines** is a sign the demo is doing two things. Split it.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full tree.

## Sequence

Topics are built in syllabus order, because each one uses words from the ones before it. One site feature ships with each phase, so the site improves while the content grows.

| Phase | Topics | Content                                            | Lessons | Site feature shipped with it      |
| ----- | ------ | -------------------------------------------------- | ------- | --------------------------------- |
| 0     |        | Go public                                          |         | Deploy, SEO basics, README        |
| 1     | 08–14  | Components & Templates (control flow, directives…) | 52      | Reading features                  |
| 2     | 15–22  | Services & DI, RxJS                                | 55      | Questions per topic               |
| 3     | 23–27  | HTTP, advanced signals, interop, resources         | 43      | `/interview` page                 |
| 4     | 28–31  | Routing                                            | 29      | Flashcards                        |
| 5     | 32–37  | Forms, change detection, defer                     | 47      | Cheat sheets                      |
| 6     | 38–42  | State, performance, SSR, build, deployment         | 42      | "Open in StackBlitz"              |
| 7     | 43–49  | Testing, security, animations, i18n, Material      | 43      | True-black theme, syntax switch   |
| 8     | 50–52  | Architecture, what's new, scenarios                | 31      | "What changed" page, final polish |

Phase 0 comes first because it is small and everything after it then ships to real users.

### The loop for every topic

1. Read the Notion page for the topic and take the exact definitions.
2. Verify each Angular 22 fact against the installed source.
3. Build the demos, one lesson at a time.
4. Write the notes, add glossary terms, link known words.
5. Run the checks and look at every lesson on a phone-sized screen.
6. Push, wait for CI, update the Notion page.

## Open decisions

- **Hosting:** GitHub Pages (free, `vishnu1845.github.io/ng-mastery`) or a custom domain.
- **Theme:** keep the gray dark theme as the default and add true black as an option, or switch the default.
- **Order:** keep syllabus order, or pull topics 34 (resources) and 37 (`@defer`) forward.
