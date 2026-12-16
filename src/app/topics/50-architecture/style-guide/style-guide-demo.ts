import {
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  input,
  isDevMode,
  Service,
} from '@angular/core';
import { RenderCount } from '../../36-change-detection/_shared/render-count';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { exported, fileEnding, loadSchematics, names } from '../_shared/schematics';
import { GenerateViewer } from '../_shared/generate-viewer';

// PROBES

/** Written like `ng g component` writes it: no changeDetection line. */
@Component({ selector: 'app-plain-badge', template: '{{ label() }} {{ renders.hit() }}' })
class PlainBadge {
  readonly label = input('Naruto');
  readonly renders = new RenderCount();
}

/** The old default, now opt-in. */
@Component({
  selector: 'app-eager-badge',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the lesson compares it
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ label() }} {{ renders.hit() }}',
})
class EagerBadge {
  readonly label = input('Naruto');
  readonly renders = new RenderCount();
}

/** Eager itself, so every pass reaches both badges. */
@Component({
  selector: 'app-badges',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- every pass must reach both badges
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [PlainBadge, EagerBadge],
  template: '<app-plain-badge #plain /><app-eager-badge #eager />',
})
class Badges {}

/** Like `ng g service`: no providers needed anywhere. */
@Service()
class Cart {}

/** Opted out: someone must list it in providers. */
@Service({ autoProvided: false })
class Wallet {}

// MEASURING

/** Production builds keep only the error code; development builds add the message. */
const build = isDevMode() ? 'development build' : 'production build';

@Component({
  selector: 'app-style-guide-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, GenerateViewer],
  templateUrl: './style-guide-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class StyleGuideDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly commands = [
    'component',
    'component-2016',
    'service',
    'pipe',
    'guard',
    'directive',
  ];

  /** The files and the exports of one generator command. */
  private async generated(id: string): Promise<string> {
    const command = (await loadSchematics()).commands[id];
    const code = Object.entries(command.files)
      .filter(([path]) => path.endsWith('.ts') && !path.endsWith('.spec.ts'))
      .map(([, content]) => content ?? '')
      .join('\n');
    return `${names(command).join(', ')} · ${exported(code)}`;
  }

  protected readonly cases: Case[] = [
    {
      code: 'ng g component order-card',
      run: () => this.generated('component'),
    },
    {
      code: 'ng g component menu-card --type=component (the old suffix, on request)',
      run: () => this.generated('component-2016'),
    },
    {
      code: 'ng g service cart, then ng g service menu --injectable: the decorator',
      run: async () => {
        const { commands } = await loadSchematics();
        const decorator = (id: string) =>
          fileEnding(commands[id], id === 'service' ? '/cart.ts' : '/menu.ts')
            .match(/^@\w+\([\s\S]*?\)$/m)?.[0]
            .replace(/\s+/g, ' ');
        return `service: ${decorator('service')} · --injectable: ${decorator('service-injectable')}`;
      },
    },
    {
      code: 'ng g pipe price · guard auth · interceptor auth · directive highlight',
      run: async () =>
        (
          await Promise.all(
            ['pipe', 'guard', 'interceptor', 'directive'].map((id) => this.generated(id)),
          )
        ).join(' | '),
    },
    {
      code: 'ng new shop, then ng new shop --file-name-style-guide=2016: the app folder and angular.json',
      run: async () => {
        const { app } = await loadSchematics();
        const short = (paths: string[]) =>
          paths
            .map((path) => path.split('/').pop())
            .filter((name) => name!.startsWith('app.'))
            .join(', ');
        const defaults = Object.entries(app.schematics2016)
          .map(([name, value]) => `${name.split(':')[1]} ${JSON.stringify(value)}`)
          .slice(0, 3)
          .join(', ');
        return `2025: ${short(app.files)} · schematics: ${JSON.stringify(app.schematics)} · 2016: ${short(app.files2016)} · schematics: ${defaults}, …`;
      },
    },
    {
      code: 'The generated order-card.ts: which @Component options it writes',
      run: async () => {
        const code = fileEnding((await loadSchematics()).commands['component'], 'order-card.ts');
        const keys = [...code.matchAll(/^ {2}(\w+):/gm)].map((match) => match[1]);
        return `${keys.join(', ')} · standalone: ${code.includes('standalone') ? 'written' : 'not written'} · changeDetection: ${code.includes('changeDetection') ? 'written' : 'not written'}`;
      },
    },
    {
      code: 'A component with no changeDetection vs ChangeDetectionStrategy.Eager: 3 passes from an Eager parent, inputs unchanged',
      run: () =>
        measure(Badges, this.env, async (mounted) => {
          for (let i = 0; i < 2; i++) {
            await Promise.resolve();
            mounted.ref.changeDetectorRef.detectChanges();
          }
          const [plain, eager] = [
            ...mounted.host.querySelectorAll('app-plain-badge, app-eager-badge'),
          ];
          return `no changeDetection: rendered ${plain.textContent!.split(' ')[1]} time(s) · Eager: ${eager.textContent!.split(' ')[1]} time(s)`;
        }),
    },
    {
      code: 'inject(Cart) with @Service(), and inject(Wallet) with @Service({ autoProvided: false })',
      run: () => {
        const child = createEnvironmentInjector([], this.env);
        try {
          const same = child.get(Cart) === this.env.get(Cart);
          let wallet: string;
          try {
            child.get(Wallet);
            wallet = 'found';
          } catch (error) {
            wallet = (error as Error).message.split('.')[0];
          }
          return `Cart: found, one instance for the app: ${same} · Wallet (${build}): ${wallet}`;
        } finally {
          child.destroy();
        }
      },
    },
  ];
}
