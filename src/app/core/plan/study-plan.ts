import { addDays, daysBetween } from '../platform/days';

export interface PlanDay {
  /** "2027-01-05" */
  day: string;
  /** "topic/lesson" keys, in syllabus order. */
  lessons: string[];
  /** The slug of a coding challenge, when one is left. */
  challenge?: string;
}

export interface PlanInput {
  start: string;
  interview: string;
  /** Every lesson, in syllabus order. */
  lessons: readonly string[];
  /** The lessons to know first. */
  first: ReadonlySet<string>;
  challenges: readonly { slug: string; lessons: readonly string[] }[];
}

/** A lesson with its demo, exercise and spoken answer takes about five minutes. */
export const MINUTES_PER_LESSON = 5;
const FEWEST_PER_DAY = 10;
const MOST_PER_DAY = 17;

/**
 * One entry per day from the start to the day before the interview. The last day has no new
 * lessons: it is for repeating and a mock interview. The first 100 questions always come before
 * anything else, and every topic gets its share.
 */
export function buildPlan({ start, interview, lessons, first, challenges }: PlanInput): PlanDay[] {
  const days = Math.max(1, daysBetween(start, interview));
  const studyDays = days >= 3 ? days - 1 : days;
  const perDay = Math.min(
    MOST_PER_DAY,
    Math.max(FEWEST_PER_DAY, Math.ceil(first.size / studyDays)),
  );

  const wanted = new Set(
    [
      ...topicByTopic(lessons.filter((key) => first.has(key))),
      ...topicByTopic(lessons.filter((key) => !first.has(key))),
    ].slice(0, perDay * studyDays),
  );
  const chosen = lessons.filter((key) => wanted.has(key));

  const left = [...challenges];
  return Array.from({ length: days }, (_, index) => {
    const from = Math.round((index * chosen.length) / studyDays);
    const to = Math.round(((index + 1) * chosen.length) / studyDays);
    const today = index < studyDays ? chosen.slice(from, to) : [];
    // A challenge about today's lessons, or else the next one
    const fits = left.findIndex((item) => item.lessons.some((key) => today.includes(key)));
    const [challenge] = left.splice(Math.max(0, fits), 1);
    return { day: addDays(start, index), lessons: today, challenge: challenge?.slug };
  });
}

/** The first lesson of every topic, then the second of every topic, and so on. */
function topicByTopic(keys: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return keys
    .map((key) => {
      const topic = key.split('/')[0];
      const rank = seen.get(topic) ?? 0;
      seen.set(topic, rank + 1);
      return { key, rank };
    })
    .sort((a, b) => a.rank - b.rank)
    .map(({ key }) => key);
}
