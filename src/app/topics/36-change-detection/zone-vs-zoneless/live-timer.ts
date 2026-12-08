import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';

/** A timer that adds 1 to a plain field every second. Nothing tells Angular. */
@Component({
  selector: 'app-live-timer',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the old default, on purpose
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <p class="count" data-testid="count">{{ count }}</p>
    <div class="actions">
      <button type="button" class="btn" (click)="toggle()">
        {{ timer ? 'Stop' : 'Start' }} the timer
      </button>
      <button type="button" class="btn btn-ghost" (click)="checkNow()">Click to check</button>
    </div>
  `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class LiveTimer implements OnDestroy {
  count = 0;
  protected timer: ReturnType<typeof setInterval> | undefined;

  protected toggle(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    } else {
      this.timer = setInterval(() => this.count++, 1000);
    }
  }

  protected checkNow(): void {
    // nothing to do: any click handled by Angular starts change detection
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
