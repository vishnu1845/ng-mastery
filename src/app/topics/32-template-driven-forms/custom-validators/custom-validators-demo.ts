import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../_shared/mount';
import { AccountForm } from './account-form';
import { UsernameApi } from './username-free';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Runs steps on a fresh form (with fresh request counts) and returns their report. */
function run(
  env: EnvironmentInjector,
  steps: (box: Mounted<AccountForm>, api: UsernameApi) => Promise<string>,
): Promise<string> {
  const api = env.get(UsernameApi);
  return measure(AccountForm, env, async (box) => {
    await box.settle();
    api.resetCounts();
    return steps(box, api);
  });
}

const username = (box: Mounted<AccountForm>) => box.instance.username();

/** Sync, cross-field and async validators, live and measured. */
@Component({
  imports: [CaseList, AccountForm],
  selector: 'app-custom-validators-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './custom-validators-demo.html',
})
export default class CustomValidatorsDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: "Username 'naruto p'",
      run: () =>
        run(this.env, async (box, api) => {
          await box.type('#ac-username', 'naruto p');
          await wait(600);
          return `errors ${JSON.stringify(username(box).errors)} · server checks ${api.started()}`;
        }),
    },
    {
      code: "Username 'admin': right away, then 600 ms later",
      run: () =>
        run(this.env, async (box) => {
          await box.type('#ac-username', 'admin');
          const now = `${username(box).status}, classes ${box.classes('#ac-username')}`;
          await wait(600);
          box.ref.changeDetectorRef.detectChanges();
          return `right away ${now} · later ${username(box).status} ${JSON.stringify(username(box).errors)}`;
        }),
    },
    {
      code: "Type 'm', 'mi', 'mik', 'mika', 'mikasa' quickly (50 ms apart)",
      run: () =>
        run(this.env, async (box, api) => {
          for (const value of ['m', 'mi', 'mik', 'mika', 'mikasa']) {
            await box.type('#ac-username', value);
            await wait(50);
          }
          await wait(600);
          return `server checks started ${api.started()} · answers used ${api.answered()} · ${username(box).status}`;
        }),
    },
    {
      code: "Password and confirm: 'secret1' and 'secret2'",
      run: () =>
        run(this.env, async (box) => {
          await box.type('#ac-password', 'secret1');
          await box.type('#ac-confirm', 'secret2');
          const group = box.instance.passwords();
          const confirm = group.control.get('confirm');
          return `group errors ${JSON.stringify(group.errors)} · confirm field errors ${JSON.stringify(confirm?.errors)}`;
        }),
    },
  ];
}
