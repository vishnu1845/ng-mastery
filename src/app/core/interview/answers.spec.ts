import { TOPICS } from '@topics/topic-registry';
import { parseNotes } from '../content/notes';
import { loadAnswers, sayIt } from './answers';

describe('Interview answers', () => {
  it('has one answer per lesson, taken from "Say it like this" without the quotes', async () => {
    for (const topic of TOPICS.filter((item) => item.content)) {
      const answers = await loadAnswers(topic);
      expect(answers.map((answer) => answer.slug)).toEqual(topic.lessons.map((l) => l.slug));

      for (const { key, question, answer, url, title } of answers) {
        const words = answer.split(/\s+/).length;
        expect(answer, `${key} answer`).not.toMatch(/^[“"]|[”"]$/);
        expect(url).toBe(`/${key}`);
        // the interview format: a real question, and an answer short enough to learn by heart
        expect(question, `${key} has a "**Q: …?**" line`).not.toBe(title);
        expect(question, `${key} question`).toMatch(/\?$/);
        expect(words, `${key} answer: ${words} words`).toBeGreaterThanOrEqual(30);
        expect(words, `${key} answer: ${words} words`).toBeLessThanOrEqual(60);
        expect(answer, `${key} answer`).not.toMatch(/\b(my|the) demo\b/i);
        // learnt once, true next year: words that go out of date stay in "Key points"
        expect(answer, `${key} answer`).not.toMatch(
          /\b(currently|recently|newest|latest version|as of|experimental|not yet)\b/i,
        );
      }
    }
  }, 20_000); // reads the notes of every lesson

  it('reads the "**Q: …?**" line as the question', () => {
    const notes = parseNotes(
      '## Say it like this\n\n**Q: What is a signal?**\n\n"A signal is a value that tells Angular when it changes."',
    );
    expect(sayIt(notes.sections)).toEqual({
      question: 'What is a signal?',
      answer: 'A signal is a value that tells Angular when it changes.',
    });
  });
});
