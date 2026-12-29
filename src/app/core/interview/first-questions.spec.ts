import { TOPICS } from '@topics/topic-registry';
import { FIRST_QUESTIONS } from './first-questions';

describe('The first 100 questions', () => {
  it('are 100 lessons that exist', () => {
    const lessons = TOPICS.flatMap(({ slug, lessons }) => lessons.map((l) => `${slug}/${l.slug}`));
    expect([...FIRST_QUESTIONS].filter((key) => !lessons.includes(key))).toEqual([]);
    expect(FIRST_QUESTIONS.size).toBe(100);
  });
});
