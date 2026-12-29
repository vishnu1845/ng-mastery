import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import type { Check } from '../engine/lab-page';
import type { CheckResult } from '../engine/run-checks';
import { InlineCode } from '../inline-code';

/** What the app must do: the task list before a run, and the proof after it. */
@Component({
  imports: [NgIcon, InlineCode],
  selector: 'app-check-list',
  styleUrl: './check-list.scss',
  templateUrl: './check-list.html',
})
export class CheckList {
  readonly checks = input.required<readonly Check[]>();
  readonly results = input.required<readonly (CheckResult | undefined)[]>();
}
