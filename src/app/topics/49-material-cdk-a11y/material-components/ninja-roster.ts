import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { AddNinjaDialog } from './add-ninja-dialog';
import { Ninja, NINJAS } from './ninjas';
import { useMaterialTheme } from '../_shared/material-theme';

/** A sortable, filterable, paged table. "Add ninja" opens a dialog, then a snack bar can undo it. */
@Component({
  selector: 'app-ninja-roster',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
  ],
  templateUrl: './ninja-roster.html',
  styleUrl: './ninja-roster.scss',
})
export class NinjaRoster {
  /** Resolves once the theme's stylesheet has loaded. */
  readonly theme = useMaterialTheme();
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly sort = viewChild.required(MatSort);
  private readonly paginator = viewChild.required(MatPaginator);

  protected readonly columns = ['name', 'village', 'missions'];
  readonly data = new MatTableDataSource<Ninja>([...NINJAS]);
  /** The last thing that happened, for the readout under the table. */
  readonly last = signal('nothing yet');

  constructor() {
    // Sort and paginator exist once the view is built
    afterNextRender(() => {
      this.data.sort = this.sort();
      this.data.paginator = this.paginator();
    });
  }

  protected filter(value: string): void {
    this.data.filter = value.trim().toLowerCase();
    this.paginator().firstPage();
  }

  protected add(): void {
    const ref = this.dialog.open(AddNinjaDialog, {
      data: { village: 'Leaf' },
      panelClass: 'app-material',
      width: '22rem',
    });
    ref.afterClosed().subscribe((ninja?: Ninja) => {
      if (!ninja) {
        this.last.set('dialog closed with no result');
        return;
      }
      this.data.data = [...this.data.data, ninja];
      this.last.set(`added ${ninja.name}`);
      this.snackBar
        .open(`Added ${ninja.name}`, 'Undo', { duration: 5000, panelClass: 'app-material' })
        .onAction()
        .subscribe(() => {
          this.data.data = this.data.data.filter((item) => item !== ninja);
          this.last.set(`undid ${ninja.name}`);
        });
    });
  }
}
