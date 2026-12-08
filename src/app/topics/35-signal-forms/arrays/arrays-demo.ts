import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { TeamForm } from './team-form';

/** Arrays with applyEach, live and measured. */
@Component({
  imports: [CaseList, TeamForm],
  selector: 'app-arrays-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './arrays-demo.html',
})
export default class ArraysDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'team.members: length, and team.members[1].name().value()',
      run: () =>
        measure(TeamForm, this.env, (box) => {
          const members = box.instance.team.members;
          return `length ${members.length} · [1] "${members[1].name().value()}" · rendered rows ${box.host.querySelectorAll('.member').length}`;
        }),
    },
    {
      code: 'add(): a new empty member',
      run: () =>
        measure(TeamForm, this.env, async (box) => {
          box.instance.add();
          await box.settle();
          const team = box.instance.team;
          return `rows ${box.host.querySelectorAll('.member').length} · new item errors ${JSON.stringify(
            team.members[2]
              .name()
              .errors()
              .map((e) => e.message),
          )} · valid ${team().valid()}`;
        }),
    },
    {
      code: 'add() three times (five members)',
      run: () =>
        measure(TeamForm, this.env, async (box) => {
          for (let i = 0; i < 3; i++) box.instance.add();
          await box.settle();
          const team = box.instance.team;
          return `members errors ${JSON.stringify(
            team
              .members()
              .errors()
              .map((e) => e.message),
          )}`;
        }),
    },
    {
      code: "Type 'Sai' in member 2, then remove member 1",
      run: () =>
        measure(TeamForm, this.env, async (box) => {
          const second = box.host.querySelector<HTMLInputElement>('#tm-member-1')!;
          const sakuraField = box.instance.team.members[1];
          second.value = 'Sai';
          second.dispatchEvent(new Event('input'));
          box.instance.remove(0);
          await box.settle();
          const first = box.host.querySelector<HTMLInputElement>('#tm-member-0')!;
          return `model ${JSON.stringify(box.instance.model().members)} · the same input element kept ${first === second} · the same field tree now at [0]: ${box.instance.team.members[0] === sakuraField}`;
        }),
    },
  ];
}
