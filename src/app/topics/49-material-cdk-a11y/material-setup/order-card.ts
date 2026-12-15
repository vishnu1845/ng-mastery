import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { useMaterialTheme } from '../_shared/material-theme';

export type Palette = 'azure' | 'rose' | 'cyan';
export type Scheme = 'site' | 'light' | 'dark';

/** A ramen order card built only from Material components, themed by the app-material class. */
@Component({
  selector: 'app-order-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatCardModule, MatCheckboxModule, MatFormFieldModule, MatInputModule],
  host: {
    '[class]': 'classes()',
    // 'site' follows the page's light or dark mode, the others force one
    '[style.color-scheme]': "scheme() === 'site' ? null : scheme()",
  },
  template: `
    <mat-card appearance="outlined">
      <mat-card-header>
        <mat-card-title>Ichiraku order</mat-card-title>
        <mat-card-subtitle>Table 7</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content class="fields">
        <mat-form-field>
          <mat-label>Name</mat-label>
          <input matInput value="Naruto" />
        </mat-form-field>
        <mat-checkbox [checked]="true">Extra chashu</mat-checkbox>
      </mat-card-content>
      <mat-card-actions align="end">
        <button matButton="outlined" type="button">Cancel</button>
        <button matButton="filled" type="button">Order</button>
      </mat-card-actions>
    </mat-card>
  `,
  styleUrl: './order-card.scss',
})
export class OrderCard {
  /** Resolves once the theme's stylesheet has loaded. */
  readonly theme = useMaterialTheme();
  readonly palette = input<Palette>('azure');
  readonly scheme = input<Scheme>('site');
  /** Material density: 0 (default) down to -3. */
  readonly density = input<0 | -1 | -2 | -3>(0);
  /** Turns on the button token override. */
  readonly custom = input(false);

  protected readonly classes = computed(() =>
    [
      'app-material',
      this.palette(),
      this.density() ? `density${this.density()}` : '',
      this.custom() ? 'custom' : '',
    ].join(' '),
  );
}
