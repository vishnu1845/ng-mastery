import { Component, input, resource } from '@angular/core';
import type { LazyDefault } from '@core/models/topic.model';
import { ExerciseCard } from './exercise-card';
import { parseExercises } from './exercise-content';

/** "Your turn": the exercises at the end of a lesson. */
@Component({
  imports: [ExerciseCard],
  selector: 'app-exercise-box',
  styleUrl: './exercise-box.scss',
  template: `
    <h2 class="box-title">Your turn</h2>
    @for (exercise of exercises.value(); track lesson() + exercise.slug) {
      <app-exercise-card [exercise]="exercise" [id]="lesson() + '/' + exercise.slug" />
    }
  `,
})
export class ExerciseBox {
  /** The lesson's exercises.md. */
  readonly content = input.required<LazyDefault<string>>();
  /** "topic/lesson" */
  readonly lesson = input.required<string>();

  protected readonly exercises = resource({
    params: () => this.content(),
    loader: async ({ params }) => parseExercises((await params()).default),
  });
}
