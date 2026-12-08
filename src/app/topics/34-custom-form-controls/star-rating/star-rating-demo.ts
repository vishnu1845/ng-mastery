import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { ReviewForm } from './review-form';

const filled = (box: Mounted<ReviewForm>) =>
  box.host.querySelector('app-star-rating')!.querySelectorAll('.star.on').length;
const stars = (box: Mounted<ReviewForm>) => [
  ...box.host.querySelector('app-star-rating')!.querySelectorAll<HTMLButtonElement>('.star'),
];

/** The star rating, live and measured. */
@Component({
  imports: [CaseList, ReviewForm],
  selector: 'app-star-rating-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './star-rating-demo.html',
})
export default class StarRatingDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'On load: rating 0',
      run: () =>
        measure(ReviewForm, this.env, (box) => {
          const rating = box.instance.form.controls.rating;
          return `${filled(box)} stars filled · ${rating.status} ${JSON.stringify(rating.errors)}`;
        }),
    },
    {
      code: 'rating.setValue(4)',
      run: () =>
        measure(ReviewForm, this.env, async (box) => {
          box.instance.form.controls.rating.setValue(4);
          await box.settle();
          const rating = box.instance.form.controls.rating;
          return `${filled(box)} stars filled · ${rating.status} · dirty ${rating.dirty}`;
        }),
    },
    {
      code: 'Click star 3',
      run: () =>
        measure(ReviewForm, this.env, async (box) => {
          stars(box)[2].click();
          await box.settle();
          const rating = box.instance.form.controls.rating;
          return `control ${rating.value} · dirty ${rating.dirty} · touched ${rating.touched}`;
        }),
    },
    {
      code: 'Focus star 1, press → twice, then Tab away',
      run: () =>
        measure(ReviewForm, this.env, async (box) => {
          const rating = box.instance.form.controls.rating;
          stars(box)[0].focus();
          for (let i = 0; i < 2; i++) {
            const active = document.activeElement as HTMLElement;
            active.dispatchEvent(
              new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
            );
            await box.settle();
          }
          const focused = stars(box).indexOf(document.activeElement as HTMLButtonElement) + 1;
          const touchedWhileInside = rating.touched;
          (document.activeElement as HTMLElement).blur();
          return `value ${rating.value} · focus on star ${focused} · touched while moving ${touchedWhileInside} · after leaving ${rating.touched}`;
        }),
    },
    {
      code: 'rating.disable()',
      run: () =>
        measure(ReviewForm, this.env, async (box) => {
          box.instance.form.controls.rating.disable();
          await box.settle();
          return `buttons disabled ${stars(box).every((b) => b.disabled)} · form.value ${JSON.stringify(box.instance.form.value)}`;
        }),
    },
    {
      code: 'Click star 5, then form.reset()',
      run: () =>
        measure(ReviewForm, this.env, async (box) => {
          stars(box)[4].click();
          await box.settle();
          box.instance.form.reset();
          await box.settle();
          return `${filled(box)} stars filled · control ${box.instance.form.controls.rating.value} (nonNullable start value)`;
        }),
    },
    {
      code: 'The ngModel copy: click star 4',
      run: () =>
        measure(ReviewForm, this.env, async (box) => {
          await box.settle();
          const second = box.host.querySelectorAll('app-star-rating')[1];
          const before = box.instance.stars();
          second.querySelectorAll<HTMLButtonElement>('.star')[3].click();
          await box.settle();
          return `stars() ${before} → ${box.instance.stars()}`;
        }),
    },
  ];
}
