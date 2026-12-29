import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { StreakStore } from '@core/streak/streak-store';
import { CHALLENGES } from '../challenge-list';
import { pickForDay } from '../daily';
import { PracticeStore } from '../practice-store';

/** The challenge of the day, and the days in a row the reader practised. */
@Component({
  imports: [RouterLink, NgIcon],
  selector: 'app-today',
  styleUrl: './today.scss',
  templateUrl: './today.html',
})
export class Today {
  protected readonly streak = inject(StreakStore);
  protected readonly practice = inject(PracticeStore);

  /** Nothing on the server: it doesn't know the reader's date. */
  protected readonly challenge = computed(() => {
    const today = this.streak.today();
    return today ? pickForDay(CHALLENGES, today) : null;
  });

  protected readonly week = computed(() =>
    this.streak.week().map(({ day, done }) => ({
      day,
      done,
      letter: 'SMTWTFS'[new Date(`${day}T12:00:00`).getDay()],
    })),
  );

  protected readonly message = computed(() => {
    const days = this.streak.streak();
    if (!days) return 'Solve anything today and start a streak.';
    const row = days === 1 ? '1 day' : `${days} days in a row`;
    return this.streak.doneToday()
      ? `${row}. See you tomorrow.`
      : `${row}. Solve one today to keep it.`;
  });
}
