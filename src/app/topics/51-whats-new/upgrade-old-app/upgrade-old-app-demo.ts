import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { BeforeAfter, Change } from '../_shared/before-after';
import { added, loadWhatsNew, WhatsNewFacts } from '../_shared/whatsnew';
import { UpgradePlanner } from './upgrade-planner';

@Component({
  selector: 'app-upgrade-old-app-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, BeforeAfter, UpgradePlanner],
  templateUrl: './upgrade-old-app-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class UpgradeOldAppDemo {
  private readonly facts = signal<WhatsNewFacts | undefined>(undefined);

  /** The files the v22 `ng update` migrations changed in an app written for v21. */
  protected readonly changes = computed<Change[]>(() => {
    const update = this.facts()?.migrations.update;
    if (!update) return [];
    return [
      {
        id: 'card',
        label: 'order-card.ts',
        file: 'src/app/order-card.ts',
        before: update.before.card,
        after: update.card,
      },
      {
        id: 'tsconfig',
        label: 'tsconfig.app.json',
        file: 'tsconfig.app.json',
        before: update.before.tsconfig,
        after: update.tsconfig,
      },
    ];
  });

  constructor() {
    afterNextRender(() => void loadWhatsNew().then((facts) => this.facts.set(facts)));
  }

  protected readonly cases: Case[] = [
    {
      code: 'ng update @angular/core@22 in an app on v18 (the check in the installed CLI)',
      run: async () => {
        const { update } = await loadWhatsNew();
        return `one major at a time: ${update.oneMajorAtATime} · ${update.message.split('\n').slice(0, 2).join(' ')}`;
      },
    },
    {
      code: 'ng update --help: the flags',
      run: async () =>
        (await loadWhatsNew()).update.options.map((option) => `--${option}`).join(' '),
    },
    {
      code: '@angular/core/package.json → "ng-update": the migrations it runs for v22',
      run: async () => {
        const { updateList } = (await loadWhatsNew()).migrations;
        const names = Object.keys(updateList);
        return `${names.length}, all version ${[...new Set(names.map((name) => updateList[name].version))].join(', ')}: ${names.join(', ')}`;
      },
    },
    {
      code: 'change-detection-eager on a component written for v21 (no changeDetection line)',
      run: async () => {
        const { update } = (await loadWhatsNew()).migrations;
        return `+ ${added(update.before.card, update.card).join(' ⏎ ')}`;
      },
    },
    {
      code: 'strict-templates-default on a tsconfig with no strictTemplates',
      run: async () => {
        const { update } = (await loadWhatsNew()).migrations;
        return `+ ${added(update.before.tsconfig, update.tsconfig).join(' ')}`;
      },
    },
    {
      code: 'What Angular 22 needs (package.json of @angular/core, compiler-cli and cli)',
      run: async () => {
        const { versions } = await loadWhatsNew();
        return `TypeScript ${versions.typescript} · Node ${versions.node} · rxjs ${versions.corePeers['rxjs']} · zone.js ${versions.corePeers['zone.js']} (optional: ${versions.corePeersOptional.includes('zone.js')})`;
      },
    },
    {
      code: '@angular/core peerDependencies["@angular/compiler"]',
      run: async () => {
        const { versions } = await loadWhatsNew();
        return `"${versions.corePeers['@angular/compiler']}" (core is ${versions.core}): every @angular package moves together`;
      },
    },
  ];
}
