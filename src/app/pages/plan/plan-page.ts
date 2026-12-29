import { formatDate } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { FIRST_QUESTIONS } from '@core/interview/first-questions';
import { InterviewStore } from '@core/interview/interview-store';
import { buildPlan, MINUTES_PER_LESSON } from '@core/plan/study-plan';
import { PlanStore } from '@core/plan/plan-store';
import { addDays } from '@core/platform/days';
import { ProgressStore } from '@core/progress/progress-store';
import { CHALLENGES, findChallenge } from '@practice/challenge-list';
import { PracticeStore } from '@practice/practice-store';
import { Catalog } from '@topics/catalog';

/** "My interview is in a week": what to read, say and code on every day until then. */
@Component({
  imports: [RouterLink, NgIcon],
  selector: 'app-plan-page',
  styleUrl: './plan-page.scss',
  templateUrl: './plan-page.html',
})
export default class PlanPage {
  private readonly progress = inject(ProgressStore);
  protected readonly catalog = inject(Catalog);
  protected readonly plan = inject(PlanStore);
  protected readonly practice = inject(PracticeStore);
  protected readonly interview = inject(InterviewStore);

  // CHOOSE A DATE
  protected readonly choices = [
    { label: 'In 1 week', days: 7 },
    { label: 'In 2 weeks', days: 14 },
    { label: 'In 1 month', days: 30 },
  ];
  /** Asking for the date: at the start, and when the reader wants another one. */
  protected readonly choosing = linkedSignal(() => !this.plan.dates());

  protected startIn(days: number): void {
    this.startOn(addDays(this.plan.today(), days));
  }

  protected startOn(interview: string): void {
    this.plan.start(interview);
    this.choosing.set(!this.plan.dates());
  }

  // THE PLAN
  private readonly lessons = new Map(
    this.catalog.lessonPath.map((entry) => [entry.url.slice(1), entry]),
  );

  protected readonly days = computed(() => {
    const dates = this.plan.dates();
    if (!dates) return [];
    const days = buildPlan({
      ...dates,
      lessons: [...this.lessons.keys()],
      first: FIRST_QUESTIONS,
      challenges: CHALLENGES,
    });
    return days.map(({ day, lessons, challenge }, index) => {
      const entries = lessons.map((key) => this.lessons.get(key)!);
      return {
        day,
        number: index + 1,
        date: formatDate(`${day}T12:00:00`, 'EEE d MMM', 'en-US'),
        entries,
        topics: summaryOf([...new Set(entries.map(({ topic }) => topic.title))]),
        challenge: challenge ? findChallenge(challenge) : undefined,
        minutes: lessons.length * MINUTES_PER_LESSON,
      };
    });
  });

  protected readonly today = computed(() =>
    this.days().find(({ day }) => day === this.plan.today()),
  );
  /** Lessons of the days before today that are still open. */
  protected readonly leftOver = computed(() =>
    this.days()
      .filter(({ day }) => day < this.plan.today())
      .flatMap(({ entries }) => entries)
      .filter((entry) => !this.isDone(entry)),
  );

  protected readonly total = computed(() => this.days().flatMap(({ entries }) => entries).length);
  protected readonly doneCount = computed(
    () =>
      this.days()
        .flatMap(({ entries }) => entries)
        .filter((entry) => this.isDone(entry)).length,
  );
  protected readonly interviewDate = computed(() => {
    const dates = this.plan.dates();
    return dates ? formatDate(`${dates.interview}T12:00:00`, 'EEEE d MMMM', 'en-US') : '';
  });

  protected isDone = ({ topic, lesson }: Entry) => this.progress.isDone(topic.slug, lesson.slug);
  protected toggle = ({ topic, lesson }: Entry) => this.progress.toggle(topic.slug, lesson.slug);
  protected countDone = (entries: Entry[]) => entries.filter((entry) => this.isDone(entry)).length;
}

type Entry = Catalog['lessonPath'][number];

/** "Pipes, Lifecycle Hooks and 3 more topics" */
function summaryOf(topics: string[]): string {
  const more = topics.length - 3;
  return topics.slice(0, 3).join(', ') + (more > 0 ? ` and ${more} more` : '');
}
