import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { KIND_LABELS, LEVEL_LABELS } from '@practice/challenge-labels';
import { CHALLENGE_GROUPS, CHALLENGES } from '@practice/challenge-list';
import type { ChallengeInfo } from '@practice/challenge.model';
import { PracticeStore } from '@practice/practice-store';
import { Today } from '@practice/today/today';

type Filter = 'all' | 'new' | ChallengeInfo['kind'];

/** Every challenge by section, with what is solved and one button to go on. */
@Component({
  imports: [RouterLink, NgIcon, Today],
  selector: 'app-practice-index',
  styleUrl: './practice-index.scss',
  templateUrl: './practice-index.html',
})
export default class PracticeIndex {
  protected readonly store = inject(PracticeStore);
  protected readonly kinds = KIND_LABELS;
  protected readonly levels = LEVEL_LABELS;
  protected readonly total = CHALLENGES.length;

  protected readonly filter = signal<Filter>('all');
  protected readonly filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'build', label: KIND_LABELS.build },
    { id: 'fix', label: KIND_LABELS.fix },
    { id: 'upgrade', label: KIND_LABELS.upgrade },
    { id: 'new', label: 'Not solved' },
  ];

  /** The first challenge that isn't solved yet. */
  protected readonly nextUp = computed(
    () => CHALLENGES.find(({ slug }) => !this.store.isSolved(slug)) ?? CHALLENGES[0],
  );

  protected readonly groups = computed(() =>
    CHALLENGE_GROUPS.map((group) => {
      const all = CHALLENGES.filter((item) => item.group === group.id);
      return {
        ...group,
        total: all.length,
        solved: all.filter(({ slug }) => this.store.isSolved(slug)).length,
        challenges: all.filter((item) => this.matches(item)),
      };
    }).filter((group) => group.challenges.length),
  );

  private matches({ kind, slug }: ChallengeInfo): boolean {
    const filter = this.filter();
    if (filter === 'new') return !this.store.isSolved(slug);
    return filter === 'all' || kind === filter;
  }
}
