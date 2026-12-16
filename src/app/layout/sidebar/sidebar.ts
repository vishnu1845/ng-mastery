import { afterNextRender, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { ProgressStore } from '@core/progress/progress-store';
import { Catalog, topicNumber } from '@topics/catalog';
import { Logo } from '../logo/logo';

/** Topic navigation, generated from the registry. Only parts with live lessons are listed. */
@Component({
  imports: [RouterLink, RouterLinkActive, NgIcon, Logo],
  selector: 'app-sidebar',
  styleUrl: './sidebar.scss',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly catalog = inject(Catalog);
  protected readonly progress = inject(ProgressStore);
  protected readonly topicNumber = topicNumber;
  protected readonly liveTopicCount = this.catalog.liveParts.reduce(
    (sum, part) => sum + part.topics.length,
    0,
  );

  // FOOTER LINKS: a row that scrolls sideways when the sidebar is narrow
  private readonly footLinks = viewChild.required<ElementRef<HTMLElement>>('footLinks');
  /** Scrolled to the end, or everything fits: no fade over the last link. */
  protected readonly linksAtEnd = signal(false);

  constructor() {
    afterNextRender(() => this.updateLinksEnd(this.footLinks().nativeElement));
  }

  protected updateLinksEnd(row: HTMLElement): void {
    this.linksAtEnd.set(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
  }

  /** A mouse wheel scrolls the row sideways (it has no scrollbar). */
  protected scrollLinks(event: WheelEvent, row: HTMLElement): void {
    if (row.scrollWidth <= row.clientWidth || !event.deltaY) return;
    event.preventDefault();
    row.scrollLeft += event.deltaY;
  }
}
