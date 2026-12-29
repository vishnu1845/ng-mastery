import { LessonInfo, Topic } from '../models/topic.model';
import { lessonUrl } from '@topics/catalog';
import { parseNotes } from '../content/notes';

/** One interview question: a lesson, and its "Say it like this" answer. */
export interface Answer {
  /** "topic/lesson", the key the practice marks are saved under. */
  key: string;
  slug: string;
  title: string;
  url: string;
  /** How an interviewer asks it: the notes' "**Q: …**" line, or the lesson title. */
  question: string;
  /** Markdown, without the quotes around it. */
  answer: string;
}

/** The "Say it like this" answers of a topic's lessons, in lesson order. */
export async function loadAnswers(topic: Topic): Promise<Answer[]> {
  if (!topic.content) return [];
  return Promise.all(topic.lessons.map((lesson) => loadAnswer(topic, lesson)));
}

/** One lesson's answer. */
export async function loadAnswer(topic: Topic, lesson: LessonInfo): Promise<Answer> {
  const content = (await topic.content!()).default;
  const notes = parseNotes((await content[lesson.slug].notes()).default);
  const { question, answer } = sayIt(notes.sections);
  return {
    key: `${topic.slug}/${lesson.slug}`,
    slug: lesson.slug,
    title: lesson.title,
    url: lessonUrl(topic, lesson),
    question: question ?? lesson.title,
    answer,
  };
}

/** The question line ("**Q: What is …?**") and the answer under it. */
const QUESTION = /^\*\*Q:\s*(.+?)\*\*\s*/;

export function sayIt(sections: ReturnType<typeof parseNotes>['sections']): {
  question?: string;
  answer: string;
} {
  const section = sections.find((item) => item.title.toLowerCase() === 'say it like this');
  let text = (section?.blocks ?? [])
    .map((block) => (block.kind === 'text' ? block.markdown : ''))
    .join('\n\n')
    .trim();
  const question = QUESTION.exec(text)?.[1];
  if (question) text = text.replace(QUESTION, '');
  // The notes write the answer as one quoted paragraph
  return { question, answer: text.replace(/^[“"]/, '').replace(/[”"]$/, '') };
}
