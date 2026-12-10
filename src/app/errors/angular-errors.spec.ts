import { EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { errorRefs } from '@core/content/notes';
import { lessonUrl } from '@topics/catalog';
import { TOPICS } from '@topics/topic-registry';
import { ANGULAR_ERRORS } from './angular-errors';
import { REPROS } from './repros';
import { runRepro } from './repros/repro';

// Tests run in development mode, so they see the full messages that production builds leave out.
describe('Angular error index', () => {
  const codes = ANGULAR_ERRORS.map((entry) => entry.code);
  const runtime = ANGULAR_ERRORS.filter((entry) => entry.kind === 'runtime');
  const lessonUrls = TOPICS.flatMap((topic) =>
    topic.lessons.map((lesson) => lessonUrl(topic, lesson)),
  );

  it('lists each code once, in numeric order like angular.dev (NG0991 before NG01203)', () => {
    expect(new Set(codes).size).toBe(codes.length);
    codes.forEach((code) => expect(code).toMatch(/^(NG|TS)\d{4,5}$/));
    const byNumber = (a: string, b: string) =>
      a.slice(0, 2).localeCompare(b.slice(0, 2)) || Number(a.slice(2)) - Number(b.slice(2));
    expect(codes).toEqual([...codes].sort(byNumber));
  });

  it('only links to lessons and errors that exist', () => {
    for (const entry of ANGULAR_ERRORS) {
      entry.lessons?.forEach((url) => expect(lessonUrls, `${entry.code} → ${url}`).toContain(url));
      entry.related?.forEach((code) => expect(codes, `${entry.code} → ${code}`).toContain(code));
    }
  });

  it('has a page for every error code mentioned in the lesson notes', async () => {
    for (const topic of TOPICS.filter((topic) => topic.content)) {
      const content = (await topic.content!()).default;
      for (const lesson of topic.lessons) {
        const notes = (await content[lesson.slug].notes()).default;
        for (const code of errorRefs(notes)) {
          expect(codes, `${lessonUrl(topic, lesson)} mentions ${code}`).toContain(code);
        }
      }
    }
  }, 20_000); // reads the notes of every lesson

  it('has a runnable scenario for every case of every runtime error', async () => {
    expect(Object.keys(REPROS).sort()).toEqual(runtime.map((entry) => entry.code).sort());
    for (const entry of runtime) {
      const pairs = (await REPROS[entry.code]()).default;
      expect(pairs.length, entry.code).toBe(entry.cases.length);
    }
  });

  // THE REAL MESSAGES: each broken scenario must produce exactly the stored message
  for (const entry of runtime) {
    entry.cases.forEach((errorCase, index) => {
      const name = `${entry.code}${entry.cases.length > 1 ? ` case ${index + 1}` : ''}`;

      it(`${name}: the broken code gives the stored message, the fixed code gives none`, async () => {
        const env = TestBed.inject(EnvironmentInjector);
        const pair = (await REPROS[entry.code]()).default[index];

        const broken = await runRepro(pair.broken, env);
        const reported = [broken.thrown, ...broken.logged].filter((text) => text !== undefined);
        const ours = reported.find((text) => text.includes(`${entry.code}:`));
        expect(ours && cleanMessage(ours, entry.code), `reported: ${reported.join(' | ')}`).toBe(
          errorCase.message,
        );

        const fixed = await runRepro(pair.fixed, env);
        expect(fixed).toEqual({ logged: [] });
      });
    });
  }
});

/** "ERROR NG0201: No provider … Find more at https://…" → "No provider …" */
function cleanMessage(text: string, code: string): string {
  return text
    .slice(text.indexOf(`${code}:`) + code.length + 1)
    .replace(/\s*Find more at \S+$/, '')
    .trim();
}
