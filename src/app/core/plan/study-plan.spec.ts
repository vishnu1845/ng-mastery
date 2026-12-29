import { FIRST_QUESTIONS } from '@core/interview/first-questions';
import { CHALLENGES } from '@practice/challenge-list';
import { TOPICS } from '@topics/topic-registry';
import { buildPlan } from './study-plan';

const lessons = TOPICS.flatMap((topic) => topic.lessons.map(({ slug }) => `${topic.slug}/${slug}`));
const plan = (interview: string) =>
  buildPlan({
    start: '2027-01-01',
    interview,
    lessons,
    first: FIRST_QUESTIONS,
    challenges: CHALLENGES,
  });

describe('Study plan', () => {
  it('fits the first 100 questions in a week, and keeps the last day free', () => {
    const days = plan('2027-01-08');
    expect(days.map(({ day }) => day.slice(-2))).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
    ]);
    expect(days.at(-1)!.lessons).toEqual([]);
    const all = days.flatMap((day) => day.lessons);
    expect([...FIRST_QUESTIONS].filter((key) => !all.includes(key))).toEqual([]);
    expect(Math.max(...days.map((day) => day.lessons.length))).toBeLessThanOrEqual(17);
  });

  it('covers every topic in a month, in syllabus order, without a lesson twice', () => {
    const all = plan('2027-01-31').flatMap((day) => day.lessons);
    expect(new Set(all).size).toBe(all.length);
    expect(new Set(all.map((key) => key.split('/')[0])).size).toBe(TOPICS.length);
    expect(all).toEqual(lessons.filter((key) => all.includes(key)));
  });

  it('has a different challenge every day, about the lessons of the day where it can', () => {
    const days = plan('2027-01-15');
    const slugs = days.map((day) => day.challenge);
    expect(new Set(slugs).size).toBe(days.length);
    const fitting = days.filter((day) =>
      CHALLENGES.find(({ slug }) => slug === day.challenge)!.lessons.some((key) =>
        day.lessons.includes(key),
      ),
    );
    expect(fitting.length).toBeGreaterThan(days.length / 2);
  });

  it('still works for tomorrow, today, and next year', () => {
    expect(plan('2027-01-02')).toHaveLength(1);
    expect(plan('2027-01-01')[0].lessons.length).toBe(17);
    const year = plan('2028-01-01');
    expect(year.flatMap((day) => day.lessons).length).toBe(lessons.length);
    expect(year.at(-1)!.challenge).toBeUndefined();
  });
});
