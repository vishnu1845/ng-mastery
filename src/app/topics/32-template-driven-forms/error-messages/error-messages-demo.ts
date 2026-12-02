import { Component, EnvironmentInjector, inject, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../_shared/mount';
import { ShowWhen, SignupForm } from './signup-form';

/** Counts the visible messages of a fresh form at four moments, for one "show when" rule. */
function countMessages(env: EnvironmentInjector, rule: ShowWhen): Promise<string> {
  return measure(SignupForm, env, async (box) => {
    box.ref.setInput('showWhen', rule);
    await box.settle();
    const count = () => box.host.querySelectorAll('.field-error').length;
    const onLoad = count();
    await box.blur('#su-name');
    const leftName = count();
    await box.type('#su-email', 'a');
    const typed = count();
    box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await box.settle();
    const submitted = count();
    return `on load ${onLoad} · left Name empty ${leftName} · typed 'a' in Email ${typed} · pressed Create account ${submitted}`;
  });
}

/** The same signup form with four rules for when to show messages. */
@Component({
  imports: [CaseList, SignupForm],
  selector: 'app-error-messages-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './error-messages-demo.html',
})
export default class ErrorMessagesDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly rules: ShowWhen[] = ['always', 'dirty', 'touched', 'touched or submitted'];
  protected readonly rule = signal<ShowWhen>('touched or submitted');

  protected readonly cases: Case[] = this.rules.map((rule) => ({
    code: `Show messages when: ${rule}`,
    run: () => countMessages(this.env, rule),
  }));
}
