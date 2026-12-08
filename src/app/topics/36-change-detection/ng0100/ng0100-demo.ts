import {
  ApplicationRef,
  Component,
  createComponent,
  EnvironmentInjector,
  inject,
  isDevMode,
  Type,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import {
  EagerStatus,
  InitStatus,
  LuckyNumber,
  OnPushStatus,
  SignalStatus,
  TitleParent,
} from './status-cards';

/** NG0100 in this build, and the fixes, measured. */
@Component({
  imports: [CaseList, RouterLink],
  selector: 'app-ng0100-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './ng0100-demo.html',
})
export default class Ng0100Demo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);
  protected readonly mode = isDevMode() ? 'development' : 'production';

  /**
   * A full app update with appRef.tick(): in development it checks every view
   * a second time, and throws NG0100 when a value changed in between.
   */
  private tick(type: Type<unknown>, field?: (instance: never) => string): string {
    const host = document.createElement('div');
    const ref = createComponent(type, { environmentInjector: this.env, hostElement: host });
    this.appRef.attachView(ref.hostView);
    let outcome = 'no error';
    try {
      this.appRef.tick();
    } catch (error) {
      outcome = `threw ${(error as Error).message.slice(0, 6)}`;
    }
    try {
      const screen = host.querySelector('.line')?.textContent?.trim();
      const value = field ? ` · field "${field(ref.instance as never)}"` : '';
      return `${this.mode}: ${outcome} · screen "${screen}"${value}`;
    } finally {
      this.appRef.detachView(ref.hostView);
      ref.destroy();
    }
  }

  protected readonly cases: Case[] = [
    {
      code: "Eager: ngAfterViewInit() { this.status = 'Ready' }",
      run: () => this.tick(EagerStatus, (card: EagerStatus) => card.status),
    },
    {
      code: 'The same code with no setting (OnPush)',
      run: () => this.tick(OnPushStatus, (card: OnPushStatus) => card.status),
    },
    {
      code: "Fix: a signal, this.status.set('Ready') in ngAfterViewInit()",
      run: () => this.tick(SignalStatus),
    },
    {
      code: "Fix: set it earlier, in ngOnInit() { this.status = 'Ready' }",
      run: () => this.tick(InitStatus),
    },
    {
      code: 'Eager: {{ lucky() }}, a method that returns Math.random() each call',
      run: () => this.tick(LuckyNumber),
    },
    {
      code: 'Eager parent: {{ title }}, then a child that emits a new title in ngOnInit()',
      run: () => this.tick(TitleParent, (parent: TitleParent) => parent.title),
    },
  ];
}
