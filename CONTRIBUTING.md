# Contributing to NgMastery

Thank you for helping. NgMastery has one promise: **every fact is measured, not just written down.** If a lesson says a component is created twice, a demo counts it and a test checks it.

## Fix a mistake in a lesson

The easiest way: open the lesson and use the link "Found a mistake? Edit these notes on GitHub" at the end. GitHub does the rest.

Not sure how to fix it? [Report it](https://github.com/vishnu1845/ng-mastery/issues/new/choose) and add the page link.

## Run the project

You need Node.js 24.15 or newer.

```bash
npm install
npm start          # http://localhost:4200
```

## Where things are

| What                          | Where                                 |
| ----------------------------- | ------------------------------------- |
| A lesson: demo and `notes.md` | `src/app/topics/NN-topic/lesson/`     |
| The lesson list of a topic    | `src/app/topics/NN-topic/lessons.ts`  |
| A glossary word               | `src/app/glossary/glossary-terms.ts`  |
| An error page like NG0100     | `src/app/errors/angular-errors.ts`    |
| A coding challenge            | `src/app/practice/challenges/<slug>/` |
| Tests for measured facts      | `e2e/facts/`                          |

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) shows how the app works, how to add a lesson and how to add a challenge. [docs/AUTHORING.md](docs/AUTHORING.md) is the checklist for writing one.

## Writing style

- Simple English and short sentences.
- Modern Angular first: standalone components, signals, `inject()`, `@if` and `@for`.
- Check every Angular fact in the demo or in the Angular source, not in a blog post.
- The interview answer ("Say it like this") is 35 to 55 words, easy to say out loud, and still true next year.

## Before you open a pull request

```bash
npm run format         # Prettier
npm run lint
npm run test:ci        # unit tests
npm run check:errors   # every error snippet, with the real Angular compiler
npm run build
```

GitHub runs all of this again, plus every page in a real browser.
