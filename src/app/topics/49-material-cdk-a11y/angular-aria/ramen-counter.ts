import { Listbox, Option } from '@angular/aria/listbox';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

export interface Broth {
  id: string;
  name: string;
  soldOut?: boolean;
}

export const BROTHS: Broth[] = [
  { id: 'shoyu', name: 'Shoyu' },
  { id: 'miso', name: 'Miso' },
  { id: 'shio', name: 'Shio', soldOut: true },
  { id: 'tonkotsu', name: 'Tonkotsu' },
];

/**
 * Tabs and a listbox from Angular Aria. Aria adds the roles, ARIA attributes and keyboard
 * handling; every bit of styling below is ours (it ships no CSS).
 */
@Component({
  selector: 'app-ramen-counter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Listbox, Option, Tab, TabContent, TabList, TabPanel, Tabs],
  template: `
    <div ngTabs>
      <ul ngTabList [(selectedTab)]="tab" aria-label="Ichiraku Ramen">
        <li ngTab value="menu">Menu</li>
        <li ngTab value="hours">Hours</li>
        <li ngTab value="find">Find us</li>
      </ul>

      <div ngTabPanel value="menu">
        <ng-template ngTabContent>
          <p id="broth-label" class="line">Pick a broth (arrow keys, or type a letter):</p>
          <ul ngListbox [(value)]="broth" aria-labelledby="broth-label" data-testid="broths">
            @for (item of broths; track item.id) {
              <li ngOption [value]="item.id" [label]="item.name" [disabled]="!!item.soldOut">
                {{ item.name }}{{ item.soldOut ? ' (sold out)' : '' }}
              </li>
            }
          </ul>
          <p class="line muted" data-testid="order">Your bowl: {{ picked() }}</p>
        </ng-template>
      </div>
      <div ngTabPanel value="hours">
        <ng-template ngTabContent>
          <p class="line">Every day, 11:00 to 22:00. Closed when Naruto eats everything.</p>
        </ng-template>
      </div>
      <div ngTabPanel value="find">
        <ng-template ngTabContent>
          <p class="line">Hidden Leaf Village, next to the academy.</p>
        </ng-template>
      </div>
    </div>
  `,
  styles: `
    [role='tablist'] {
      display: flex;
      gap: var(--space-1);
      margin: 0 0 var(--space-2);
      padding: 0;
      border-bottom: 1px solid var(--border);
      list-style: none;
    }

    [role='tab'] {
      padding: var(--space-1) var(--space-3);
      border-bottom: 2px solid transparent;
      cursor: pointer;

      &[aria-selected='true'] {
        border-bottom-color: var(--accent);
        font-weight: 600;
      }
    }

    /* Aria only marks hidden panels inert; hiding them is our job */
    [role='tabpanel'][inert] {
      display: none;
    }

    [role='listbox'] {
      display: grid;
      gap: 2px;
      max-width: 16rem;
      margin: 0;
      padding: var(--space-1);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      list-style: none;
    }

    [role='option'] {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      cursor: pointer;

      &[data-active='true'] {
        outline: 2px solid var(--focus);
      }

      &[aria-selected='true'] {
        background: color-mix(in oklab, var(--accent) 30%, transparent);
      }

      &[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    [role='tab']:focus-visible,
    [role='option']:focus-visible {
      outline: 2px solid var(--focus);
    }
  `,
})
export class RamenCounter {
  protected readonly broths = BROTHS;
  readonly tab = signal<string | undefined>('menu');
  readonly broth = signal<string[]>(['shoyu']);

  protected readonly picked = computed(
    () => BROTHS.find((item) => item.id === this.broth()[0])?.name ?? 'nothing yet',
  );
}
