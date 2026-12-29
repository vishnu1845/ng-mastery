import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LessonInfo, Topic } from '@core/models/topic.model';
import { NgIcon } from '@ng-icons/core';
import { challengesFor } from '../challenge-list';
import { PracticeStore } from '../practice-store';

/** "Now write it yourself": the challenges that use a lesson, at the end of that lesson. */
@Component({
  imports: [RouterLink, NgIcon],
  selector: 'app-try-it',
  styleUrl: './try-it.scss',
  templateUrl: './try-it.html',
})
export class TryIt {
  protected readonly practice = inject(PracticeStore);

  readonly topic = input.required<Topic>();
  readonly lesson = input.required<LessonInfo>();
  /** The lesson has short exercises too, so this is the next step up. */
  readonly isExtra = input(false);

  /** The last lesson of a topic can show the topic's other challenges. */
  protected readonly challenges = computed(() => {
    const { slug, lessons } = this.topic();
    const lesson = this.lesson().slug;
    const found = challengesFor(`${slug}/${lesson}`);
    const all = lesson === lessons.at(-1)?.slug ? challengesFor(`${slug}/`) : [];
    // Two are enough here; /practice has them all
    return (found.length ? found : all).slice(0, 2);
  });
}
