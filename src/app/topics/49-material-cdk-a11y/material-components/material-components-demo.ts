import { ChangeDetectionStrategy, Component, EnvironmentInjector, inject } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef, MatDialogState } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { useMaterialTheme } from '../_shared/material-theme';
import { AddNinjaDialog } from './add-ninja-dialog';
import { NinjaRoster } from './ninja-roster';
import { NINJAS } from './ninjas';

// PROBES

@Component({
  selector: 'app-paginator-probe',
  imports: [MatPaginator],
  template: `<mat-paginator [length]="9" />`,
})
class PaginatorProbe {}

// MEASURING

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Presses Escape on an element. The CDK reads the old `keyCode`, not `key`. */
function escape(element: HTMLElement, withKeyCode = true): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      ...(withKeyCode && { keyCode: 27 }),
    }),
  );
}

/** Sorts the roster the way MatSort would, by one column and direction. */
function sorted<T>(rows: T[], active: string, direction: 'asc' | 'desc'): T[] {
  return new MatTableDataSource<T>().sortData([...rows], { active, direction } as MatSort);
}

@Component({
  selector: 'app-material-components-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, NinjaRoster],
  templateUrl: './material-components-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class MaterialComponentsDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly theme = useMaterialTheme();

  /** Opens the add-ninja dialog and waits until it is open and focus has moved into it. */
  private async open(config: MatDialogConfig = {}): Promise<MatDialogRef<AddNinjaDialog>> {
    await this.theme;
    const ref = this.dialog.open(AddNinjaDialog, {
      data: { village: 'Leaf' },
      panelClass: 'app-material',
      ...config,
    });
    await firstValueFrom(ref.afterOpened());
    // The focus trap moves focus in right after the open animation
    for (let i = 0; i < 40 && !this.container(ref).contains(document.activeElement); i++) {
      await wait(25);
    }
    return ref;
  }

  private async close<T>(ref: MatDialogRef<T>, how: () => void): Promise<string> {
    const closed = firstValueFrom(ref.afterClosed());
    how();
    return JSON.stringify((await closed) ?? 'undefined');
  }

  private container(ref: MatDialogRef<unknown>): HTMLElement {
    return document.getElementById(ref.id)!;
  }

  protected readonly cases: Case[] = [
    {
      code: 'dialog.open(): role and aria-modal, and aria-hidden on the rest of the page',
      run: async () => {
        const hidden = () =>
          `<app-root> aria-hidden: ${document.querySelector('app-root')!.getAttribute('aria-hidden')}`;
        const ref = await this.open();
        const container = this.container(ref);
        const overlays = document
          .querySelector('.cdk-overlay-container')!
          .getAttribute('aria-hidden');
        const open = `role="${container.getAttribute('role')}", aria-modal="${container.getAttribute('aria-modal')}" · ${hidden()}, overlay container: ${overlays}`;
        await this.close(ref, () => ref.close());
        return `${open} · after close: ${hidden()}`;
      },
    },
    {
      code: 'Where focus is once the dialog opens, and after it closes',
      run: async () => {
        const opener = document.activeElement;
        const ref = await this.open();
        const focused = document.activeElement as HTMLElement;
        const inside = `${focused.tagName.toLowerCase()}[formcontrolname=${focused.getAttribute('formcontrolname')}]`;
        await this.close(ref, () => ref.close());
        await wait(50);
        return `open: ${inside} · closed: back on the button that opened it: ${document.activeElement === opener}`;
      },
    },
    {
      code: 'afterClosed() for Escape, a backdrop click and close({ name: "Mikasa" })',
      run: async () => {
        const pressed = await this.open();
        const byEscape = await this.close(pressed, () => escape(this.container(pressed)));
        const backdrop = await this.open();
        const byBackdrop = await this.close(backdrop, () =>
          document.querySelector<HTMLElement>('.cdk-overlay-backdrop')!.click(),
        );
        const value = await this.open();
        const byValue = await this.close(value, () => value.close({ name: 'Mikasa' }));
        return `Escape: ${byEscape} · backdrop: ${byBackdrop} · close(value): ${byValue}`;
      },
    },
    {
      code: "A test's keydown with only key: 'Escape', then with keyCode: 27 too",
      run: async () => {
        const ref = await this.open();
        escape(this.container(ref), false);
        await wait(50);
        const keyOnly = ref.getState() === MatDialogState.OPEN ? 'still open' : 'closed';
        const withCode = await this.close(ref, () => escape(this.container(ref)));
        return `key only: ${keyOnly} · with keyCode: closed, afterClosed gave ${withCode}`;
      },
    },
    {
      code: '{ disableClose: true }, then Escape and a backdrop click',
      run: async () => {
        const ref = await this.open({ disableClose: true });
        const seen: string[] = [];
        ref.keydownEvents().subscribe((event) => seen.push(`keydown ${event.key}`));
        ref.backdropClick().subscribe(() => seen.push('backdropClick'));
        escape(this.container(ref));
        document.querySelector<HTMLElement>('.cdk-overlay-backdrop')!.click();
        await wait(50);
        const open = ref.getState() === MatDialogState.OPEN;
        await this.close(ref, () => ref.close());
        return `still open: ${open} · events seen: ${seen.join(', ')}`;
      },
    },
    {
      code: "The dialog's surface color, with no panelClass and with panelClass: 'app-material'",
      run: async () => {
        const read = async (config: MatDialogConfig) => {
          const ref = await this.open(config);
          const surface = this.container(ref).querySelector('.mat-mdc-dialog-surface')!;
          const color = getComputedStyle(surface).backgroundColor;
          await this.close(ref, () => ref.close());
          return color;
        };
        return `no panelClass: ${await read({ panelClass: '' })} · app-material: ${await read({})}`;
      },
    },
    {
      code: 'new MatDialogConfig(): the defaults',
      run: () => {
        const config = new MatDialogConfig();
        return `hasBackdrop: ${config.hasBackdrop}, disableClose: ${config.disableClose}, autoFocus: '${config.autoFocus}', restoreFocus: ${config.restoreFocus}, ariaModal: ${config.ariaModal}, closeOnNavigation: ${config.closeOnNavigation}`;
      },
    },
    {
      code: 'mat-error in the dialog: untouched, touched, "Li", "Lee"',
      run: async () => {
        const ref = await this.open();
        const container = this.container(ref);
        const name = ref.componentInstance.form.controls.name;
        const read = async () => {
          ref.componentRef!.changeDetectorRef.detectChanges();
          await wait(0);
          const error = container.querySelector('mat-error')?.textContent?.trim();
          return error ? `"${error}"` : 'no error';
        };
        const results = [`untouched: ${await read()}`];
        name.markAsTouched();
        results.push(`touched: ${await read()}`);
        for (const value of ['Li', 'Lee']) {
          name.setValue(value);
          results.push(`"${value}": ${await read()}`);
        }
        await this.close(ref, () => ref.close());
        return results.join(' · ');
      },
    },
    {
      code: 'new MatSnackBarConfig(): the defaults',
      run: () => {
        const config = new MatSnackBarConfig();
        return `duration: ${config.duration} (stays until dismissed), politeness: '${config.politeness}', position: ${config.verticalPosition} ${config.horizontalPosition}`;
      },
    },
    {
      code: "The snack bar's aria-live region, right after open() and 200ms later",
      run: async () => {
        const ref = this.snackBar.open('Added Neji', 'Undo', { panelClass: 'app-material' });
        const live = () => {
          const region = document.querySelector('.mat-mdc-snack-bar-container [aria-live]')!;
          const text = region.textContent!.replace(/\s+/g, ' ').trim();
          return `aria-live="${region.getAttribute('aria-live')}" holds "${text}"`;
        };
        await wait(0);
        const first = live();
        await wait(200);
        const later = live();
        const dismissed = firstValueFrom(ref.afterDismissed());
        ref.dismiss();
        await dismissed;
        return `at once: ${first} · 200ms later: ${later}`;
      },
    },
    {
      code: 'Two snack bars in a row, then the action button of the second',
      run: async () => {
        const first = this.snackBar.open('Added Neji', 'Undo', { panelClass: 'app-material' });
        const firstGone = firstValueFrom(first.afterDismissed());
        const second = this.snackBar.open('Added Hinata', 'Undo', { panelClass: 'app-material' });
        await firstValueFrom(second.afterOpened());
        const shown = document.querySelectorAll('.mat-mdc-snack-bar-container').length;
        const secondGone = firstValueFrom(second.afterDismissed());
        second.dismissWithAction();
        return `on screen: ${shown} · first: ${JSON.stringify(await firstGone)} · second: ${JSON.stringify(await secondGone)}`;
      },
    },
    {
      code: 'MatTableDataSource.sortData(): missions, descending',
      run: () =>
        sorted(NINJAS, 'missions', 'desc')
          .slice(0, 3)
          .map((ninja) => `${ninja.name} ${ninja.missions}`)
          .join(', '),
    },
    {
      code: "Sorting the strings '10', '9', '100' ascending: the table vs Array.sort()",
      run: () => {
        const rows = ['10', '9', '100'].map((id) => ({ id }));
        return `table: ${sorted(rows, 'id', 'asc')
          .map((row) => row.id)
          .join(', ')} · Array.sort(): ${['10', '9', '100'].sort().join(', ')}`;
      },
    },
    {
      code: "data.filter = 'ka', then 'sand'",
      run: () => {
        const data = new MatTableDataSource(NINJAS);
        const match = (filter: string) => {
          data.filter = filter;
          return data.filteredData.map((ninja) => ninja.name).join(', ');
        };
        return `'ka': ${match('ka')} · 'sand': ${match('sand')}`;
      },
    },
    {
      code: '<mat-paginator [length]="9"> with no pageSize, and the range labels',
      run: () =>
        measure(PaginatorProbe, this.env, ({ host }) => {
          const paginator = host
            .querySelector('.mat-mdc-paginator-range-label')!
            .textContent!.trim();
          const intl = new MatPaginatorIntl();
          return `default label: "${paginator}" · pages of 4: "${intl.getRangeLabel(0, 4, 9)}", "${intl.getRangeLabel(2, 4, 9)}" · empty: "${intl.getRangeLabel(0, 4, 0)}"`;
        }),
    },
  ];
}
