import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  copyArrayItem,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { OrderBoard } from './order-board';

// PROBES

@Component({
  selector: 'app-list-probe',
  imports: [CdkDrag, CdkDropList],
  template: `<ul cdkDropList (cdkDropListDropped)="dropped = $event" style="margin:0;padding:0">
    @for (name of names; track name) {
      <li cdkDrag (cdkDragStarted)="started = true" style="height:30px;list-style:none">
        {{ name }}
      </li>
    }
  </ul>`,
})
class ListProbe {
  readonly names = ['Naruto', 'Sasuke', 'Sakura'];
  started = false;
  dropped?: CdkDragDrop<unknown>;
}

// MEASURING

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A mouse event the CDK accepts: buttons and detail must not be 0 (that looks like a screen reader),
 * and `view` must be set, or pageY leaves out the page scroll and the CDK sorts at the wrong place.
 */
function mouse(type: string, x: number, y: number, real = true): MouseEvent {
  return new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    view: window,
    clientX: x,
    clientY: y,
    button: 0,
    buttons: real ? 1 : 0,
    detail: real ? 1 : 0,
  });
}

@Component({
  selector: 'app-cdk-drag-drop-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, OrderBoard],
  templateUrl: './cdk-drag-drop-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class CdkDragDropDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: "moveItemInArray(names, 0, 2) on ['Naruto', 'Sasuke', 'Sakura']",
      run: () => {
        const names = ['Naruto', 'Sasuke', 'Sakura'];
        const same = names;
        const returned = moveItemInArray(names, 0, 2) as unknown;
        return `names: ${names.join(', ')} · returns: ${returned} · same array: ${names === same}`;
      },
    },
    {
      code: 'moveItemInArray(names, 0, 99), then (names, -5, 1)',
      run: () => {
        const names = ['Naruto', 'Sasuke', 'Sakura'];
        moveItemInArray(names, 0, 99);
        const first = names.join(', ');
        moveItemInArray(names, -5, 1);
        return `${first} · then ${names.join(', ')}`;
      },
    },
    {
      code: "transferArrayItem(queued, cooking, 0, 1) and copyArrayItem(...) on ['Miso', 'Shoyu'], ['Shio']",
      run: () => {
        const queued = ['Miso', 'Shoyu'];
        const cooking = ['Shio'];
        transferArrayItem(queued, cooking, 0, 1);
        const moved = `move: [${queued}] [${cooking}]`;
        const menu = ['Miso', 'Shoyu'];
        const order = ['Shio'];
        copyArrayItem(menu, order, 0, 1);
        return `${moved} · copy: [${menu}] [${order}]`;
      },
    },
    {
      code: 'A real drag: Naruto down by 2px, then by 40px, then drop',
      run: () =>
        measure(
          ListProbe,
          this.env,
          async ({ instance, host, ref }) => {
            // Sorting asks the browser what is under the pointer, so the list must be on screen
            // (and below the site's sticky header)
            host.style.left = '0';
            host.style.top = '200px';
            host.style.opacity = '0';
            const item = host.querySelector('li')!;
            const start = item.getBoundingClientRect();
            const x = start.left + 10;
            const y = start.top + 10;
            item.dispatchEvent(mouse('mousedown', x, y));
            document.dispatchEvent(mouse('mousemove', x, y + 2));
            await wait(0);
            const after2 = instance.started;
            // Small steps, like a real hand: the move that starts the drag only starts it
            for (const step of [10, 20, 30, 40]) {
              document.dispatchEvent(mouse('mousemove', x, y + step));
              await wait(20);
            }
            const preview = document.querySelector('.cdk-drag-preview');
            const during = `after 40px: dragging ${instance.started}, preview popover-open ${preview?.matches(':popover-open')}, placeholder left in the list ${!!host.querySelector('.cdk-drag-placeholder')}`;
            document.dispatchEvent(mouse('mouseup', x, y + 40));
            await wait(50);
            ref.changeDetectorRef.detectChanges();
            const drop = instance.dropped!;
            return `after 2px: dragging ${after2} · ${during} · dropped: from ${drop.previousIndex} to ${drop.currentIndex}, distance y ${Math.round(drop.distance.y)}px`;
          },
          { attach: true },
        ),
    },
    {
      code: 'The same drag, started by a mousedown with buttons: 0 (what a screen reader sends)',
      run: () =>
        measure(
          ListProbe,
          this.env,
          async ({ instance, host }) => {
            const item = host.querySelector('li')!;
            const start = item.getBoundingClientRect();
            item.dispatchEvent(mouse('mousedown', start.left + 10, start.top + 10, false));
            document.dispatchEvent(mouse('mousemove', start.left + 10, start.top + 50));
            await wait(50);
            document.dispatchEvent(mouse('mouseup', start.left + 10, start.top + 50));
            await wait(50);
            return `dragging: ${instance.started} · dropped: ${!!instance.dropped}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'The keyboard: can a cdkDrag item get focus, and does ArrowDown move it?',
      run: () =>
        measure(ListProbe, this.env, async ({ instance, host }) => {
          const item = host.querySelector('li')!;
          item.focus();
          const focused = document.activeElement === item;
          for (const key of ['ArrowDown', ' ', 'Enter']) {
            item.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
          }
          await wait(0);
          return `tabIndex: ${item.tabIndex}, focusable: ${focused} · after ArrowDown, Space, Enter: dragging ${instance.started}, order ${[...host.querySelectorAll('li')].map((li) => li.textContent!.trim()).join(', ')}`;
        }),
    },
    {
      code: 'Classes on the list and the item, before a drag',
      run: () =>
        measure(ListProbe, this.env, ({ host }) => {
          const list = host.querySelector('ul')!;
          const item = host.querySelector('li')!;
          return `list: ${[...list.classList].join(' ')} · item: ${[...item.classList].join(' ')}`;
        }),
    },
  ];
}
