import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { requests, ScenarioApi, until, withApi } from '../_shared/scenario-api';
import { SignupWizard } from './signup-wizard';

type Box = Mounted<SignupWizard>;

const where = (wizard: SignupWizard) =>
  `step ${wizard.step() + 1} (${wizard.steps[wizard.step()].title})`;

const errors = (host: HTMLElement) =>
  [...host.querySelectorAll('.field-error')].map((line) => line.textContent!.trim()).join(' · ');

@Component({
  selector: 'app-multi-step-form-demo',
  imports: [CaseList, SignupWizard],
  templateUrl: './multi-step-form-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class MultiStepFormDemo {
  private readonly env = inject(EnvironmentInjector);

  private wizard(run: (box: Box, api: ScenarioApi) => Promise<string>): Promise<string> {
    return withApi(this.env, {}, (api) =>
      measure(SignupWizard, api.injector, (box) => run(box, api)),
    );
  }

  private async click(box: Box, selector: string): Promise<void> {
    box.host.querySelector<HTMLButtonElement>(selector)!.click();
    await box.settle();
  }

  private async account(box: Box): Promise<void> {
    await box.type('#wiz-name', 'Naruto Uzumaki');
    await box.type('#wiz-email', 'naruto@example.dev');
    await this.click(box, '.next');
  }

  private async address(box: Box): Promise<void> {
    await box.type('#wiz-city', 'Bengaluru');
    await box.type('#wiz-pin', '560001');
    await this.click(box, '.next');
  }

  private async submit(box: Box): Promise<void> {
    box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await box.settle();
  }

  protected readonly cases: Case[] = [
    {
      code: 'Click Next on the empty first step',
      run: () =>
        this.wizard(async (box) => {
          await this.click(box, '.next');
          return `${where(box.instance)} · ${errors(box.host)}`;
        }),
    },
    {
      code: 'Fill in name and email, click Next',
      run: () =>
        this.wizard(async (box) => {
          await this.account(box);
          return where(box.instance);
        }),
    },
    {
      code: 'Then click Back',
      run: () =>
        this.wizard(async (box) => {
          await this.account(box);
          await this.click(box, '.back');
          const name = box.host.querySelector<HTMLInputElement>('#wiz-name')!.value;
          return `${where(box.instance)} · name still: ${name}`;
        }),
    },
    {
      code: "On step 2 with nothing typed, click '3. Plan' in the stepper",
      run: () =>
        this.wizard(async (box) => {
          await this.account(box);
          const plan = box.host.querySelectorAll<HTMLButtonElement>('.stepper button')[2];
          box.instance.goTo(2);
          await box.settle();
          return `'3. Plan' disabled: ${plan.disabled} · after goTo(2): ${where(box.instance)}`;
        }),
    },
    {
      code: 'Fill every step, tick the terms, Create account',
      run: () =>
        this.wizard(async (box, api) => {
          await this.account(box);
          await this.address(box);
          box.host.querySelector<HTMLInputElement>('#wiz-terms')!.click();
          await this.submit(box);
          await until(() => !!box.instance.result());
          return `${requests(api.server)} → ${box.instance.result()}`;
        }),
    },
    {
      code: 'On step 3, the PIN gets cleared (pin.setValue("")), then Create account',
      run: () =>
        this.wizard(async (box, api) => {
          await this.account(box);
          await this.address(box);
          box.host.querySelector<HTMLInputElement>('#wiz-terms')!.click();
          box.instance.form.controls.address.controls.pin.setValue('');
          await this.submit(box);
          return `jumped to ${where(box.instance)} · ${errors(box.host)} · requests: ${api.server.log.length}`;
        }),
    },
    {
      code: 'form.getRawValue() after steps 1 and 2',
      run: () =>
        this.wizard(async (box) => {
          await this.account(box);
          await this.address(box);
          return JSON.stringify(box.instance.form.getRawValue());
        }),
    },
  ];
}
