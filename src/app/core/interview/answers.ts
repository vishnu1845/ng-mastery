import { Topic } from '../models/topic.model';
import { lessonUrl } from '@topics/catalog';
import { parseNotes } from '../content/notes';

/** One interview question: a lesson, and its "Say it like this" answer. */
export interface Answer {
  /** "topic/lesson", the key the practice marks are saved under. */
  key: string;
  slug: string;
  title: string;
  url: string;
  /** Markdown, without the quotes around it. */
  answer: string;
}

/** The "Say it like this" answers of a topic's lessons, in lesson order. */
export async function loadAnswers(topic: Topic): Promise<Answer[]> {
  if (!topic.content) return [];
  const content = (await topic.content()).default;
  return Promise.all(
    topic.lessons.map(async (lesson) => {
      const notes = parseNotes((await content[lesson.slug].notes()).default);
      return {
        key: `${topic.slug}/${lesson.slug}`,
        slug: lesson.slug,
        title: lesson.title,
        url: lessonUrl(topic, lesson),
        answer: sayItText(notes.sections),
      };
    }),
  );
}

function sayItText(sections: ReturnType<typeof parseNotes>['sections']): string {
  const section = sections.find((item) => item.title.toLowerCase() === 'say it like this');
  const text = (section?.blocks ?? [])
    .map((block) => (block.kind === 'text' ? block.markdown : ''))
    .join('\n\n')
    .trim();
  // The notes write the answer as one quoted paragraph
  return text.replace(/^[“"]/, '').replace(/[”"]$/, '');
}
