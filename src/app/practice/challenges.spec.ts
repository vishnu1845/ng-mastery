import { TOPICS } from '@topics/topic-registry';
import { parseChallenge } from './challenge-content';
import { CHALLENGE_GROUPS, CHALLENGES } from './challenge-list';

const LESSONS = new Set(
  TOPICS.flatMap((topic) => topic.lessons.map((lesson) => `${topic.slug}/${lesson.slug}`)),
);

describe('Practice challenges', () => {
  it('have unique slugs, a known group, and link to lessons that exist', () => {
    expect(new Set(CHALLENGES.map(({ slug }) => slug)).size).toBe(CHALLENGES.length);
    const groups = CHALLENGE_GROUPS.map(({ id }) => id);

    for (const { slug, group, lessons } of CHALLENGES) {
      expect(groups, `${slug} group`).toContain(group);
      expect(lessons.length, `${slug} lessons`).toBeGreaterThan(0);
      for (const lesson of lessons) expect(LESSONS, `${slug} lesson`).toContain(lesson);
    }
  });

  it('each have a task, a starter, a different solution, hints, a reason and checks', async () => {
    for (const { slug, content, checks } of CHALLENGES) {
      const challenge = parseChallenge((await content()).default);
      expect(challenge.starter, `${slug} starter`).toContain('export class App');
      expect(challenge.solution, `${slug} solution`).toContain('export class App');
      expect(challenge.solution, `${slug} solution`).not.toBe(challenge.starter);
      expect(challenge.hints.length, `${slug} hints`).toBeGreaterThanOrEqual(2);
      expect(challenge.why.length, `${slug} why`).toBeGreaterThan(40);
      expect((await checks()).default.checks.length, `${slug} checks`).toBeGreaterThanOrEqual(2);
    }
  });
});
