import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { PlanStore } from '@core/plan/plan-store';
import { ProgressStore } from '@core/progress/progress-store';
import { CHALLENGES } from '@practice/challenge-list';
import { PracticeStore } from '@practice/practice-store';
import { Catalog, isLive, topicNumber } from '@topics/catalog';
import { SignalCard } from './signal-card/signal-card';

/** Home: a short intro with a live signal demo, and the full 52-topic map. */
@Component({
  imports: [RouterLink, NgIcon, SignalCard],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export default class Home {
  protected readonly catalog = inject(Catalog);
  protected readonly progress = inject(ProgressStore);
  protected readonly practice = inject(PracticeStore);
  protected readonly plan = inject(PlanStore);
  protected readonly challengeCount = CHALLENGES.length;

  protected readonly topicNumber = topicNumber;
  protected readonly isLive = isLive;

  private readonly firstLessonUrl = this.catalog.lessonPath[0]?.url ?? '/';

  protected readonly liveTopicCount = this.catalog.topics.filter(isLive).length;
  /** The first topic that isn't fully built yet: what the site works on next. */
  protected readonly nextTopicId = this.catalog.topics.find((topic) => !isLive(topic))?.id;

  /** How much of a topic is built, for the thin bar under each row. */
  protected builtShare(topic: { lessons: unknown[]; outline: unknown[] }): string {
    return `${Math.round((topic.lessons.length / topic.outline.length) * 100)}%`;
  }

  protected readonly startUrl = computed(
    () => this.progress.lastLessonUrl() ?? this.firstLessonUrl,
  );
  protected readonly startLabel = computed(() =>
    this.progress.lastLessonUrl() ? 'Continue where you left off' : 'Start with topic 01',
  );
}
