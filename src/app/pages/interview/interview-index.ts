import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InterviewStore } from '@core/interview/interview-store';
import { Catalog, topicNumber } from '@topics/catalog';

/** Every topic with its number of interview questions and how practice went so far. */
@Component({
  imports: [RouterLink],
  selector: 'app-interview-index',
  styleUrl: './interview.scss',
  templateUrl: './interview-index.html',
})
export default class InterviewIndex {
  private readonly catalog = inject(Catalog);
  private readonly store = inject(InterviewStore);

  protected readonly total = this.catalog.lessonPath.length;

  protected readonly parts = computed(() =>
    this.catalog.liveParts.map((part) => ({
      title: part.title,
      topics: part.topics
        .filter((topic) => topic.lessons.length)
        .map((topic) => ({
          slug: topic.slug,
          number: topicNumber(topic),
          title: topic.title,
          questions: topic.lessons.length,
          ...this.store.tally(topic.slug),
        })),
    })),
  );

  protected readonly due = computed(() => this.store.due().length);
  protected readonly practised = computed(() => Object.keys(this.store.all()).length);
}
