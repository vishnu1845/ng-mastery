# NgMastery

**Angular that finally clicks.**

An open-source Angular 22 playground that covers the framework in 52 topics, from your first component to SSR. Every lesson pairs a working demo with the exact code behind it and a short answer you can say in an interview.

**[Open NgMastery →](https://ng-mastery.onrender.com)**

![Angular](https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6%20strict-3178c6?logo=typescript&logoColor=white)
![Zoneless](https://img.shields.io/badge/Zoneless-signals-7702ff)
![SSR](https://img.shields.io/badge/SSR-prerendered-111)
[![CI](https://github.com/vishnu1845/ng-mastery/actions/workflows/ci.yml/badge.svg)](https://github.com/vishnu1845/ng-mastery/actions/workflows/ci.yml)
![License](https://img.shields.io/badge/license-MIT-4ade80)

![A live demo: the same four clicks go through switchMap, mergeMap, concatMap and exhaustMap, and each one answers differently](docs/images/rxjs-operators.gif)

52 topics · 412 lessons · 54 coding challenges · 412 interview questions · 324 glossary terms · 77 Angular error codes

## Start here

| You want to…                                   | Open                                                                                                                 |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Learn Angular from the first component         | [Topic 01](https://ng-mastery.onrender.com/introduction/spa-vs-mpa)                                                  |
| Finally understand `switchMap` and its friends | [All four, side by side](https://ng-mastery.onrender.com/rxjs-flattening/compared)                                   |
| See when Angular really re-renders             | [OnPush vs Eager](https://ng-mastery.onrender.com/change-detection/onpush-vs-eager)                                  |
| Write real Angular in the browser              | [Practice](https://ng-mastery.onrender.com/practice)                                                                 |
| Get ready for an interview                     | [Interview practice](https://ng-mastery.onrender.com/interview) · [Study plan](https://ng-mastery.onrender.com/plan) |
| Fix an error like NG0100                       | [Angular errors](https://ng-mastery.onrender.com/errors)                                                             |

## Practice in the browser

![A practice challenge: the task and its checks on the left, the editor and the running app on the right](docs/images/practice.png)

Build it, fix it, or modernise old code: 54 challenges, from a first signal to the tasks companies give in a machine round. Your code is compiled by the **real Angular compiler**, running in a Web Worker, so you get the same errors and autocomplete as in your editor. Checks then click and type in your app like a person would. When it works, you see why, and then you practise saying it: the interview question for what you just built.

There is nothing to install and no account. Your code never leaves the browser.

## What makes it different

- **Live demo + real code + interview answer on every lesson.** The Code tab loads the actual source files that power the demo, so nothing is copied twice.
- **One registry drives everything.** Routes, sidebar, search, previous/next links and the home map are generated from one list of 52 topics.
- **Modern Angular only.** Standalone components, signals, zoneless change detection, OnPush by default, `@Service()`, functional guards and interceptors.
- **Prerendered and hydrated.** Every lesson is static HTML at build time, so it loads fast and can be hosted anywhere.
- **No backend needed.** A mock API runs as an HTTP interceptor with real latency and errors you can force on purpose.
- **Dark by default.** Light and system modes plus three accent colors, with no theme flash on load.
- **An Angular error index.** Every error code the lessons run into has a page at `/errors`: the exact message, why it happens, the broken code next to the fixed one, and for runtime errors a button that runs both in the page. Paste a whole error into the search box and it finds the page.
- **See your signals live.** Run your code, press "Show signals" and use the app: every signal, computed and effect with its value, who reads whom, and what lights up after a click.
- **Exercises inside the lessons.** "Your turn" at the end of a lesson: two minutes to write, fix or predict real Angular. CI proves every one of them: the starter fails, the solution passes.
- **Interview practice.** `/interview` turns every lesson into a question with its spoken answer hidden until you open it. The [mock interview](https://ng-mastery.onrender.com/interview/mock) asks three questions against the clock and ends with a task to code. Record yourself and play it back. What you miss comes back after 1, 3 and 7 days.
- **A plan until your interview.** `/plan` turns "my interview is in a week" into a list for every day, the 100 most important questions first. A challenge of the day keeps the streak going.
- **No account.** Progress, code and recordings stay in your browser.
- **Checked on every push.** The facts on the site are tested, not just written down (see below).

## Syllabus

| Part                     | Topics                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Foundations              | 01–04: Introduction, TypeScript, CLI, bootstrapping                                                                            |
| Components & Templates   | 05–14: components, binding, signals, control flow, directives, pipes, communication, lifecycle, projection, dynamic components |
| Services & DI            | 15–16                                                                                                                          |
| RxJS                     | 17–22: observables, subjects, basic / combination / flattening operators, errors & sharing                                     |
| HTTP                     | 23–24: HttpClient, interceptors                                                                                                |
| Advanced reactivity      | 25–27: advanced signals, signals ↔ RxJS interop, resources                                                                     |
| Routing                  | 28–31: routing, params, lazy loading, guards & resolvers                                                                       |
| Forms                    | 32–35: template-driven, reactive, ControlValueAccessor, Signal Forms                                                           |
| Rendering                | 36–37: change detection, `@defer`                                                                                              |
| State, performance, SSR  | 38–40                                                                                                                          |
| Build, testing, security | 41–46                                                                                                                          |
| Extras & wrap-up         | 47–52: animations, i18n, Material/CDK, architecture, what's new, machine-test scenarios                                        |

## Getting started

Requires **Node.js 24.15+** (or 22.22.3+).

```bash
git clone https://github.com/vishnu1845/ng-mastery.git
cd ng-mastery
npm install
npm start          # http://localhost:4200
```

| Script                 | What it does                                                               |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm start`            | Dev server with SSR and hot reload                                         |
| `npm run build`        | Production build with prerendering                                         |
| `npm run serve:ssr`    | Serve the production build (http://localhost:4000)                         |
| `npm test`             | Unit tests (Vitest) in watch mode                                          |
| `npm run test:ci`      | Unit tests once                                                            |
| `npm run lint`         | angular-eslint                                                             |
| `npm run format`       | Prettier                                                                   |
| `npm run check:errors` | Compile every error-index snippet with the real Angular compiler           |
| `npm run e2e`          | Playwright checks against the production build (run `npm run build` first) |

## Deploy (free, on Cloudflare Pages)

Almost every page is a prerendered file, so [Cloudflare Pages](https://pages.cloudflare.com) serves the site: fast everywhere, and it never sleeps. The small demo API runs there as a function (`functions/`).

1. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git** → pick `ng-mastery`.
2. Build command `npm run build:cloudflare`, output folder `dist/cloudflare`. The Node version comes from `.nvmrc`.
3. Every push to `main` deploys again.

Four pages of topic 40 show real server-side rendering, so they need the Node server (`npm run serve:ssr`). It runs on Render's free plan (`render.yaml`: **New → Blueprint** → pick this repo), and the Cloudflare function asks it for those pages only. That server sleeps when nobody uses it, so the first visit to one of the four can take a minute. To use another server, set `SSR_ORIGIN` in the Pages project.

The site's address is `site` in `src/app/core/app-links.ts`; also change it in `src/index.html` (`og:image`) and `public/robots.txt`.

To try the Cloudflare version locally: `npm run build:cloudflare`, then `PORT=4000 npm run serve:ssr` and `npm run serve:cloudflare` in two terminals, and open http://localhost:4100. `BASE_URL=http://localhost:4100 npm run e2e` runs the browser tests against it.

### Search engines

Every prerendered page carries its own description (a lesson's is its definition), a canonical URL and share-card tags. `npm run build` also writes `sitemap.xml` (every lesson, glossary term, error page and interview page), and `robots.txt` points to it. After the first deploy, add the site in [Google Search Console](https://search.google.com/search-console) and submit `https://ng-mastery.onrender.com/sitemap.xml`.

## How the content is checked

Every push to `main` runs all of this in CI, so when Angular changes, a test fails instead of a page quietly going wrong:

| Check                   | What it proves                                                                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check:errors`  | Each build error's broken snippet makes the real compiler print **exactly** the message on its page, and each fixed snippet compiles with no errors or warnings  |
| Unit tests              | Each runtime error's broken code throws **exactly** the message on its page, the fixed code reports nothing, and every error code in the lesson notes has a page |
| `npm run e2e`: pages    | Every prerendered page opens with no console errors and no sideways scroll on a 360px phone                                                                      |
| `npm run e2e`: errors   | The "Run it here" buttons behave as the pages say in a production build (bare codes, silent development-only checks)                                             |
| `npm run e2e`: practice | Every challenge's starter fails its checks, and its solution passes them, in the real editor; every lesson exercise too                                          |
| `npm run e2e`: facts    | The numbers a demo measures (instances, API calls, destroyed stores) still match its notes                                                                       |

These checks have already caught mistakes: a TS2729 claim in a lesson that the compiler disproved, and NG0315 turning out to be a development-only check.

## Project structure

```
e2e/            # Playwright: every page, error pages, measured lesson facts
scripts/        # check-error-snippets.mjs
src/app/
├── core/       # app-wide services: theme, progress, mock API, highlighter
├── layout/     # app shell, sidebar, top bar, search palette, topic shell
├── shared/     # reusable UI
├── errors/     # the error index data and the runnable scenarios for runtime errors
├── practice/   # coding challenges, the editor and the in-browser compiler
├── pages/      # home, about, glossary, errors, practice, not found
└── topics/     # 01-introduction … 52-scenarios (one folder per topic)
    └── 01-introduction/
        ├── topic.ts      # titles (sidebar, search)
        ├── lessons.ts    # demos and notes, loaded when the topic opens
        └── spa-vs-mpa/
            ├── spa-vs-mpa-demo.ts / .html / .scss
            └── notes.md
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full structure, conventions and how to add a lesson. The build order and planned features are in [docs/ROADMAP.md](docs/ROADMAP.md).

## Contribute

Found a mistake? Every lesson has a link at the end that opens its notes on GitHub. For anything bigger, [CONTRIBUTING.md](CONTRIBUTING.md) shows how the project is built and checked.

## Also by the author

- [JSProof](https://github.com/vishnu1845/js-proof): JavaScript, proven in your browser. Every example runs, every lesson ends with practice.
- [KOMA](https://github.com/vishnu1845/koma-css): the CSS manga you play. 60 broken pages, and your CSS inks them.

## Author

Built by **Vishnu Bandgar**: [GitHub](https://github.com/vishnu1845) · [LinkedIn](https://www.linkedin.com/in/vishnu-bandgar)

## License

[MIT](LICENSE): free to use, copy and change, as long as the copyright notice stays.
