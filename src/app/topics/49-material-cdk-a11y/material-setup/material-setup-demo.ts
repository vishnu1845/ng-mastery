import { VERSION as CDK_VERSION } from '@angular/cdk';
import {
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  isDevMode,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MATERIAL_ANIMATIONS, VERSION } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { useMaterialTheme } from '../_shared/material-theme';
import { OrderCard, Palette, Scheme } from './order-card';

// PROBES

@Component({
  selector: 'app-card-probe',
  imports: [OrderCard],
  template: `<app-order-card
    [palette]="palette()"
    [scheme]="scheme()"
    [density]="density()"
    [custom]="custom()"
  />`,
})
class CardProbe {
  readonly palette = signal<Palette>('azure');
  readonly scheme = signal<Scheme>('light');
  readonly density = signal<0 | -1 | -2 | -3>(0);
  readonly custom = signal(false);
}

@Component({
  selector: 'app-no-theme-probe',
  imports: [MatButtonModule],
  template: `<button matButton="filled" type="button">Order</button>`,
})
class NoThemeProbe {}

@Component({
  selector: 'app-leak-probe',
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `<mat-form-field><mat-label>Name</mat-label><input matInput /></mat-form-field>
    <button matButton="filled" type="button">Order</button>`,
})
class LeakProbe {}

@Component({
  selector: 'app-checkbox-probe',
  imports: [MatCheckboxModule],
  template: `<mat-checkbox>Extra chashu</mat-checkbox>`,
})
class CheckboxProbe {}

@Component({
  selector: 'app-no-control-probe',
  imports: [MatFormFieldModule],
  template: `<mat-form-field><input placeholder="Name" /></mat-form-field>`,
})
class NoControlProbe {}

// MEASURING

const build = isDevMode() ? 'development build' : 'production build';

/** Every --mat-sys-* custom property the element sees. */
function systemTokens(element: Element): string[] {
  return [...getComputedStyle(element)].filter((name) => name.startsWith('--mat-sys-'));
}

@Component({
  selector: 'app-material-setup-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, OrderCard],
  templateUrl: './material-setup-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class MaterialSetupDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly theme = useMaterialTheme();

  protected readonly palettes: Palette[] = ['azure', 'rose', 'cyan'];
  protected readonly schemes: Scheme[] = ['site', 'light', 'dark'];
  protected readonly densities = [0, -1, -2, -3] as const;
  protected readonly palette = signal<Palette>('azure');
  protected readonly scheme = signal<Scheme>('site');
  protected readonly density = signal<0 | -1 | -2 | -3>(0);
  protected readonly custom = signal(false);

  /** Mounts the card with some settings and reads something from it. */
  private async card(
    settings: Partial<{
      palette: Palette;
      scheme: Scheme;
      density: 0 | -1 | -2 | -3;
      custom: boolean;
    }>,
    read: (card: HTMLElement) => string,
  ): Promise<string> {
    await this.theme;
    return measure(CardProbe, this.env, ({ instance, ref, host }) => {
      if (settings.palette) instance.palette.set(settings.palette);
      if (settings.scheme) instance.scheme.set(settings.scheme);
      if (settings.density) instance.density.set(settings.density);
      if (settings.custom) instance.custom.set(true);
      ref.changeDetectorRef.detectChanges();
      return read(host.querySelector('app-order-card')!);
    });
  }

  private orderButton(card: HTMLElement): HTMLElement {
    return card.querySelector('[matButton="filled"]')!;
  }

  protected readonly cases: Case[] = [
    {
      code: 'VERSION.full of @angular/material and @angular/cdk',
      run: () => `Material ${VERSION.full} · CDK ${CDK_VERSION.full}`,
    },
    {
      code: '--mat-sys-primary, as mat.theme() wrote it',
      run: () =>
        this.card({}, (card) => getComputedStyle(card).getPropertyValue('--mat-sys-primary')),
    },
    {
      code: 'The Order button background with color-scheme: light, then dark',
      run: async () => {
        const read = (card: HTMLElement) =>
          getComputedStyle(this.orderButton(card)).backgroundColor;
        return `light: ${await this.card({ scheme: 'light' }, read)} · dark: ${await this.card({ scheme: 'dark' }, read)}`;
      },
    },
    {
      code: 'How many --mat-sys-* variables mat.theme() defines',
      run: () =>
        this.card({}, (card) => {
          const style = getComputedStyle(card);
          const names = systemTokens(card);
          const colors = names.filter((name) =>
            style.getPropertyValue(name).startsWith('light-dark('),
          ).length;
          return `${names.length} variables · ${colors} colors as light-dark() pairs`;
        }),
    },
    {
      code: 'The Order button background: azure, rose and cyan palettes',
      run: async () => {
        const read = (card: HTMLElement) =>
          getComputedStyle(this.orderButton(card)).backgroundColor;
        const results: string[] = [];
        for (const palette of this.palettes) {
          results.push(`${palette} ${await this.card({ palette }, read)}`);
        }
        return results.join(' · ');
      },
    },
    {
      code: 'Button and form field height at density 0, -1, -2, -3',
      run: async () => {
        const results: string[] = [];
        for (const density of this.densities) {
          results.push(
            await this.card({ density }, (card) => {
              const button = Math.round(this.orderButton(card).getBoundingClientRect().height);
              const field = card.querySelector('.mat-mdc-text-field-wrapper')!;
              return `${density}: button ${button}px, field ${Math.round(field.getBoundingClientRect().height)}px`;
            }),
          );
        }
        return results.join(' · ');
      },
    },
    {
      code: "The site's global input styles: field height and input min-height, without and with a reset",
      run: async () => {
        const read = (host: HTMLElement) => {
          const field = host.querySelector('.mat-mdc-text-field-wrapper')!;
          const input = getComputedStyle(host.querySelector('input')!);
          return `${Math.round(field.getBoundingClientRect().height)}px, input min-height ${input.minHeight}`;
        };
        const leaked = await measure(LeakProbe, this.env, ({ host }) => read(host));
        const reset = await this.card({}, (card) => read(card));
        return `without: ${leaked} · with the reset: ${reset}`;
      },
    },
    {
      code: '<button matButton="filled"> with no mat.theme() above it',
      run: () =>
        measure(NoThemeProbe, this.env, ({ host }) => {
          const button = getComputedStyle(host.querySelector('button')!);
          return `background: ${button.backgroundColor} · --mat-sys-primary: "${button.getPropertyValue('--mat-sys-primary')}"`;
        }),
    },
    {
      code: 'mat.button-overrides((filled-container-color: #e65100)): Order and Cancel',
      run: () =>
        this.card({ custom: true }, (card) => {
          const cancel = card.querySelector('[matButton="outlined"]')!;
          return `Order: ${getComputedStyle(this.orderButton(card)).backgroundColor} · Cancel: ${getComputedStyle(cancel).backgroundColor}`;
        }),
    },
    {
      code: 'The card text, set by font: var(--mat-sys-body-medium)',
      run: () =>
        this.card({}, (card) => {
          const style = getComputedStyle(card);
          return `size ${style.fontSize}, line height ${style.lineHeight}, weight ${style.fontWeight}, family ${style.fontFamily}`;
        }),
    },
    {
      code: 'mat-checkbox class: by default, then with MATERIAL_ANIMATIONS { animationsDisabled: true }',
      run: async () => {
        const noopable = (env: EnvironmentInjector) =>
          measure(CheckboxProbe, env, ({ host }) =>
            host.querySelector('mat-checkbox')!.classList.contains('_mat-animation-noopable')
              ? 'animations off'
              : 'animations on',
          );
        const disabled = createEnvironmentInjector(
          [{ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }],
          this.env,
        );
        try {
          const reduced = matchMedia('(prefers-reduced-motion)').matches;
          return `default: ${await noopable(this.env)} (reduced motion: ${reduced}) · disabled: ${await noopable(disabled)}`;
        } finally {
          disabled.destroy();
        }
      },
    },
    {
      code: '<mat-form-field> around a plain <input> (no matInput)',
      run: () =>
        measure(NoControlProbe, this.env, ({ host }) => {
          const label = host.querySelector('.mat-mdc-form-field') ? 'rendered' : 'missing';
          return `${build}: no error, the field is ${label}`;
        }).catch((error: Error) => `${build}: ${error.message}`),
    },
  ];
}
