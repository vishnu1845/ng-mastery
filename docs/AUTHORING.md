# Writing lessons

How a lesson or a topic is written, measured and checked. Read [ARCHITECTURE.md](./ARCHITECTURE.md) first: it shows how the code works, and how to add a lesson or a challenge.

- Notes and lessons are in **simple English**: short sentences, one idea each.
- Code is the simplest version that works. Section comments look like `// SECTION NAME`.
- **Names in examples** come from anime (Naruto, Goku, Mikasa, Sasuke, Kakashi, Shikamaru…) or are common modern names (Alex, Alice, Sarah).

## When a topic is done

1. **Read the outline** in the topic's `topic.ts`. Keep its slugs and order. Check the Angular source in `node_modules/@angular/*` (types in `types/*.d.ts`, code in `fesm2022/*.mjs`) for every API and default you teach. Never trust memory or blog posts for Angular 22 facts; the outlines were already checked against v22, but behaviour must be measured.
2. **Build each lesson** in `src/app/topics/NN-topic/<slug>/` (see "How to add a lesson" in `docs/ARCHITECTURE.md`):
   - `<slug>-demo.ts/.html` (`export default class …Demo`): a small **live** demo the reader can click, plus a **"Measured" case list** (`CaseList` from `18-rxjs-subjects/_shared/case-list.ts`; each `Case` is `{ code, run }` and `run()` returns the measured text).
   - Real components live next to the demo (for example `timer-counters.ts`) and are listed in `lessons.ts` → `files` so the Code tab shows them.
   - `notes.md` (format below).
   - `exercises.md` (format below), when a two-minute exercise makes sense for the lesson.
   - Set `factsTested: true` in `lessons.ts` when an e2e facts spec checks the lesson.
3. **Probe the real numbers** (dev server, then production; see Commands) and write them into the notes tables and the spec. Dev and production must agree, except for dev-only checks, where the case text names the build (`isDevMode()`).
4. **Glossary:** add new terms to `src/app/glossary/glossary-terms.ts` (A–Z by slug; `short`, optional `body`, `example`, `related`, `lessons`), add lesson URLs to existing related terms, add the patterns to the top of `TERMS` in `scripts/authoring/link-terms.py`, then run it to link first mentions in the notes.
5. **Error index:** every NG code the notes mention needs an entry in `src/app/errors/angular-errors.ts` (sorted by code) with exact messages and broken/fixed snippets, and runtime codes need a repro in `src/app/errors/repros/ngXXXX.ts` registered in `repros/index.ts`. Add the new lesson URLs to the `lessons` of codes that already exist. Only add `docs:` when angular.dev really has that error page.
6. **e2e facts spec:** `e2e/facts/<topic-slug>.spec.ts` runs every case in production and compares the exact text, plus checks of the live demos. Add the spec to the `TIMING` list in `playwright.config.ts` when it uses timers, Zone.js or real waits.
7. **Docs:** update the counters in `docs/ROADMAP.md` ("Where we are": topics, lessons, glossary terms, error codes).
8. **All checks green**, in this order: `npm run format`, `npm run lint`, `npm run test:ci`, `npm run check:errors`, `npm run build`, then the full `npm run e2e` against the fresh build (every page must fit a 360px phone with no console errors).

## notes.md format

```md
## Definition

One short paragraph. Bold the key terms. Link the first mention of glossary words: [[signal]], [[zoneless|zoneless apps]].

## Example

One small, realistic code block.

## Key points

- **Measured in the demo:** a table of what the demo measured, with the real numbers.
- Short bullets: rules, gotchas, interview angles, old vs new APIs.

## Say it like this

**Q: What is a signal in Angular?**

"The interview answer: 35–55 words, learnt by heart and spoken in about 20 seconds."
```

### Interview answers ("Say it like this")

This section is the lesson's interview answer and the `/interview` practice page shows it, so it must sound like a good candidate, not like documentation:

- **The question** is how an interviewer really asks it ("What is…?", "What is the difference between X and Y?", "When would you use…?", "How do you…?"), on its own line as `**Q: …?**`.
- **The answer** is 35–55 words (the unit test fails outside 30–60): 3–4 short sentences. First sentence answers the question directly (the definition). Then how or why it works. Then one point that shows real experience: when to use it, the main trap, or what changed in modern Angular.
- Simple spoken English: "I", "we", short words, no lists, no code, at most 2–3 API names. No "in my demo", no measured numbers (those stay in Key points), no glossary links.
- **Learnt once, true next year:** no "currently", "recently", "experimental" or "not yet" (a unit test checks this). Put version news in Key points; name a version in the answer only when interviewers ask about it ("deprecated since version 20").
- Write them with `scripts/authoring/set-interview.py` (a JSON of `"topic-folder/lesson": [question, answer]`); it prints each word count. Topics 01 and 36 are the reference.

- Escape pipes inside table cells (`\|`), **glossary links too**: `[[ngmodule\|NgModule]]` (an unescaped one splits the row).
- **HTML examples with `@if`/`@for`/`@defer` blocks:** put `<!-- prettier-ignore -->` on the line before the fence, or Prettier strips the indentation inside the blocks.
- Write NG codes as plain text (`NG0100`): they link to `/errors` by themselves. No glossary links in headings, code or "Say it like this".

## exercises.md format

"Your turn" at the end of a lesson: one to three exercises of about **two minutes** each. Every one is built around the lesson's real trap. A weak exercise is worse than none, so lessons about tools or theory may have none.

````md
# Fix: The total never changes

One to three sentences: what is wrong, or what to write.

## Code

```ts
the code with the bug (for Write: the unfinished code; it must compile)
```

## Solution

```ts
the smallest good change
```

## Checks

- The total follows the quantity | click "Add" 2 times | see "Total: 3"
- The total is a computed signal | code has "computed("

## Hint

One nudge, not the answer.

## Why

Two or three sentences the reader sees after solving it.
````

- **`# Write:`**, **`# Fix:`** or **`# Predict:`**, then the title. The title is also the key of the reader's progress, so don't change it later.
- **Predict** has `## Answers` instead of a solution and a hint: `- [ ] wrong` and `- [x] right` lines, three or four, and the wrong ones are mistakes people really make. Its `## Checks` has no names: the steps prove the right answer.
- With a component, the file exports `class App`. Without one it is a script, and the console is the output.
- `## API` (a `http` code block) gives the exercise a backend, one address per line: `GET /api/heroes 200 100ms [{ "name": "Naruto" }]`.
- Steps: `click "Add"` (`3 times`), `type "x" in "Name"`, `choose "x" in "List"`, `tick "Done"`, `leave "Name"`, `press "Escape"`, `press Enter in "Name"`, `hover "css"`, `wait 300`, `wait for "text"`, `see "text"`, `don't see "text"`, `"Save" is disabled`, `"Name" holds "x"`, `3 of "li"`, `"h1" says "x"`, `style color of "p" is "rgb(255, 0, 0)"`, `title is "x"`, `open "/url"` (first), `address is "/url"`, `log "a, b"` (the whole console), `log has "a"`, `error "NG0203"`, `no errors`, `sent "GET /api/x"`, `code has "x"`, `code has no "x"`, `compiler says "TS2322"`. They live in `src/app/practice/exercises/steps.ts`.
- Register the file in `lessons.ts`: `exercises: () => import('./<slug>/exercises.md')`.
- **Prove it** (no build needed, only `npm run lab` once): `npx playwright test e2e/exercises.spec.ts -g signals-basics --no-deps`. The starter must fail, the solution must pass, and a prediction's answer must be what the code really does.

## Demo helpers you can reuse

| Helper                                                        | Use                                                                                                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `18-rxjs-subjects/_shared/case-list.ts` → `CaseList`, `Case`  | The "Measured" list: a button per case, shows the result or the thrown error                                                                                       |
| `32-template-driven-forms/_shared/mount.ts` → `measure()`     | Mounts a component off-screen, runs a function, destroys it. `{ attach: true }` joins the app, so the real scheduler, effects, `httpResource` and render hooks run |
| `36-change-detection/_shared/render-count.ts` → `RenderCount` | Counts template runs (`{{ renders.hit() }}`), counting a dev-mode double check once                                                                                |
| `36-change-detection/_shared/zone-app.ts` → `startZoneApp()`  | Loads Zone.js and starts a second tiny app with `provideZoneChangeDetection()` (the site itself is zoneless)                                                       |
| `28-routing-basics/_shared/sandbox.ts` → `sandbox()`          | A throwaway app with its own router for experiments that would break the site's router                                                                             |
| `shared/forms/field-errors.ts` → `FieldErrors`                | Error messages for template-driven, reactive and Signal Forms                                                                                                      |
| `core/mock-api/`                                              | A fake REST API for every `api/...` URL (`?delay=`, `?fail=`, `?flaky=`); see `docs/ARCHITECTURE.md`                                                               |

Count app-wide change detection runs with `afterEveryRender(() => this.ticks++)` in the component; never show such a counter through a binding (that is NG0100). Use `ChangeDetectionStrategy.Eager` only where the lesson needs it, with an `eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- reason` comment.

## Commands

```bash
npm start                                   # dev server on :4200
npm run build && PORT=4000 npm run serve:ssr # production SSR on :4000 (restart it after every build)

# read every case of some lessons (dev or production)
node scripts/authoring/probe-cases.mjs change-detection how-it-works,ng0100 http://localhost:4000

# glossary links: dry run, then apply
python3 scripts/authoring/link-terms.py '37-*'
python3 scripts/authoring/link-terms.py '37-*' --apply

# one spec only: --no-deps skips the whole chromium project that "timing" depends on
npx playwright test e2e/facts/change-detection.spec.ts --project=timing --no-deps
npx playwright test e2e/pages.spec.ts --project=chromium -g "/change-detection/"

npm run check:errors -- --print NG0100      # what the compiler really prints
```

The full `npm run e2e` takes about 20 minutes; run it in the background. `npm run e2e` reuses a server already on port 4000, so restart it after a build.

## Lessons learned (save yourself the time)

- **Read the screen after Angular has rendered.** Zoneless ticks run after the current task (a `setTimeout`/`requestAnimationFrame` race): await `appRef.whenStable()` or a short wait in cases, and use `expect.poll()` or `toHaveText()` in specs, never a read right after a click.
- **Detached `measure()`** (no `attach`) never runs the scheduler: signals and events change nothing until you call `detectChanges()`. That is useful for "refresh the parent" cases; use `{ attach: true }` for anything that needs a real tick.
- **`ComponentRef.changeDetectorRef` is the host view's**, not the component's: `markForCheck()` on it does not mark an OnPush component. Inject `ChangeDetectorRef` in the component.
- **Development builds re-check every view after `appRef.tick()`** (NG0100 check); `detectChanges()` alone does not.
- **Zone.js stays on the page once loaded** (it patches globals). Cases that must run without it check `zoneLoaded()` first; e2e opens a fresh page per test. `afterNextRender()` callbacks run outside the Angular zone.
- **Values that differ per run** (random numbers, generated ids) go into the spec as `expect.stringMatching(/…/)`.
- **Phone width:** long unbreakable words (like `ExpressionChangedAfterItHasBeenChecked`) can overflow 360px on CI fonts even when they fit locally. Use `overflow-wrap: anywhere` on titles that can hold them.
- **Known flaky timing tests** (not related to new work; they pass on rerun): `resources` "details-page", the RxJS merge-vs-concat timing test. CI retries once. A test that waits for `log.last()` to say "Scroll" can pass on the _previous_ navigation's line: wait for the new content itself (`expect.poll`), as `routing-basics` "router-events" now does.
- **`@defer` on `ng serve`:** HMR (on by default) makes every `@defer` dependency eager, so no chunk downloads. Measure `@defer` in production; slow or broken chunks for demos use `37-deferrable-views/_shared/network.ts` (skipped under HMR).
- **On Windows:** `python3` is not on PATH (use `py` or the full path; set `PYTHONUTF8=1` for `link-terms.py` when notes hold non-Latin text), and stopping the background `serve:ssr` task can leave `node dist/ng-mastery/server/server.mjs` holding port 4000: stop that process before restarting.
- An edit that `prettier` reformats can silently fail to apply in a later scripted replace: assert the old text exists before replacing.
- **Scripted edits:** in a JS `replace()` the replacement string treats `$'` and `` $` `` as special (pass a function instead), and `` typed into a heredoc can arrive as a backspace byte. Use the Edit tool, or splice in text from a file you wrote.
- **NgRx in one lesson route:** `Actions`, `EffectSources` and `EffectsRunner` are `providedIn: 'root'`, so route-level `provideEffects()` also lists those three (see `38-state-management/lessons.ts`); otherwise NG0201 for `Store`.
- **Mock API paging:** `?limit=` works only together with `?page=`.
- **Framework features used only by a lazy lesson still grow the initial bundle:** esbuild keeps each `@angular/*` module in one shared chunk, so the first lesson that uses `animate.enter` or `withViewTransitions()` adds that runtime to the initial download (topic 47 `animate.enter`: +10 kB; topic 48 the i18n runtime: +14 kB; topic 52 and the interview pages pushed it to 572 kB, and Angular 22.3 to about 582 kB, so the warning budget is now 600 kB). Check `Initial total` after a topic that uses a new framework API.
- **A Material theme doesn't fit a component's style budget** (one `mat.theme()` is about 8 kB of CSS; the budget errors at 8 kB). Topic 49's theme is its own non-injected stylesheet (`angular.json` → `styles` with `inject: false`, served unhashed as `/material-theme.css`), added by `useMaterialTheme()` from `49-material-cdk-a11y/_shared/material-theme.ts`, and themed parts carry the `app-material` class (dialogs and snack bars through `panelClass`).
- **Synthetic drags for the CDK** need `view: window` on the `MouseEvent` (without it `pageY` ignores the scroll and the list never sorts), `buttons: 1` and `detail: 1` (0 looks like a screen reader), and several small moves. In Playwright, scroll the list into view before `page.mouse`.
- **Libraries that set state in effects (Angular Aria) need `measure(..., { attach: true })`:** a detached mount never runs effects, so the first option had no `tabindex="0"` there but has it on a real page.
- **Testing APIs stay out of the app.** Importing `@angular/core/testing`, `vitest` or `@angular/cdk/testing` into a demo pulls JIT code into the shared core chunk (over the budget). Put them in a lab entry of `scripts/build-testing-lab.mjs` (also listed in `tsconfig.lab.json`) and load it with `loadTestbedLab()`-style helpers from `43-testing-basics/_shared/lab.ts`. The lab builds before `npm start` and `npm run build`; never rebuild it while a build runs.
- **Since CLI 22.3 `@angular/cli` ships as bundled chunks with hashed names** (`lib/cli-XXXX.js`, no `src/commands/`). Build-time scripts find code by content (`cliSource()` in `scripts/whatsnew-facts.mjs`), never by path.
- **Facts from Node tools are made at build time.** Lessons about the CLI and tooling read JSON written by the lab build (`scripts/build-testing-lab.mjs`): `schematics.json` (the real `ng generate` schematics, run in memory by `scripts/schematics-facts.mjs`) and `quality.json` (TypeScript, ESLint and Prettier on snippets, `scripts/quality-facts.mjs`). Topic 50's micro-frontend remote is a separate production esbuild of its own (one file, its own Angular). TypeScript 6 has `strict` on by default: pass `strict: false` to see the loose behaviour.
- **Running `@angular/core` migrations at build time** (`scripts/whatsnew-facts.mjs`, topic 51): they read files from the schematic tree but also from disk, relative to `process.cwd()`. Write the tree to a folder inside `node_modules/.cache/` and `chdir` there (packages resolve upwards; a symlinked `node_modules` inside the folder is read from the tree and looks empty). The signal migrations leave compiler-cli's global file system set to the tree's, which breaks Windows paths in later migrations: `setFileSystem(new NodeJSFileSystem())` first. `ng update` migrations run in memory. Normalise `\r\n` in the saved output.
- **Error experiments run in a hidden-iframe app** (`46-error-handling/_shared/error-lab.ts` → `startLab()`), so the site's own `ErrorHandler` and console stay clean. Two cross-realm traps: `appRef.bootstrap(Comp, el)` checks `instanceof Element` and fails for an iframe element (pass `{ hostElement: el }`), and a main-page function run by the frame's `setTimeout` reports its error to the main window (build it with the frame's `Function`: `lab.inWindow(code)`).
- **`retry()` inside an interceptor replays the mock API's answer:** the mock API is itself an interceptor that answers when `next(req)` is called, not on subscribe. Wrap it in `defer()` for retry demos (see `error-layers-demo.ts` → `freshMock`); a real backend re-sends.
- **On battery, local timing specs drift** (the RxJS marble lanes, `run-outside-angular`): they fail locally but pass on CI. Plug in, or let CI decide for those specs only.
- **Read the whole build log, not just the exit code:** an `unhandledRejection` or `ReferenceError` printed while prerendering does not fail the build or CI. Code that touches `window`/`location` (test lab, `fetch` of build files) must start in `afterNextRender()`, never in a constructor.
- **Components that load data in `afterNextRender()` load twice in an attached `measure()`** when the case also calls `load()`, so the request log shows an extra GET. Topic 52's `START_ON_RENDER` token (false inside `scenarioProviders()`) lets cases make every request themselves.
- **Run a facts spec against the dev server** with a throwaway config that spreads `playwright.config.ts` and sets `use.baseURL` to the dev port and `webServer: undefined`; delete it afterwards.
- **i18n:** the site runs `@angular/localize` (polyfill in `angular.json`, source texts in `src/locale/messages.json`). Prettier wrapping a `<p i18n>` onto new lines adds spaces to the message and changes its id, so translations stop matching: keep `// prettier-ignore` above i18n templates and rerun `npx ng extract-i18n --format=json --output-path=src/locale` after changing marked text. `ng build --localize` needs the default `outputMode: server`. A bare `href="?lang=fr"` resolves against `<base href="/">` (the home page): build links from the full path.

- **An empty `Injector.create()` is not "an app without the provider".** `providedIn: 'root'` services (since v21 also `HttpClient`) exist in every real app. To show what happens without a provider, start a real one: `createApplication({ providers: [] })`.
- **Practice bugs must be real in this Angular version.** Two planned "find the bug" challenges were wrong when measured: a click refreshes the view anyway, and an effect that writes a signal runs before the template is rendered. Run the starter first, then explain it.
- **`_word_` around text with `*ngIf`:** Prettier turns `**Q: … *ngIf …**` into broken emphasis. Write "ngIf" without the star in question lines.
