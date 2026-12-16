import { TOPICS } from '@topics/topic-registry';
import { loadAnswers } from './answers';

describe('Interview answers', () => {
  it('has one answer per lesson, taken from "Say it like this" without the quotes', async () => {
    for (const topic of TOPICS.filter((item) => item.content)) {
      const answers = await loadAnswers(topic);
      expect(answers.map((answer) => answer.slug)).toEqual(topic.lessons.map((l) => l.slug));

      for (const { key, answer, url } of answers) {
        expect(answer.split(/\s+/).length, `${key} answer`).toBeGreaterThan(30);
        expect(answer, `${key} answer`).not.toMatch(/^[“"]|[”"]$/);
        expect(url).toBe(`/${key}`);
      }
    }
  }, 20_000); // reads the notes of every lesson
});
