## Task

Build the game with 9 buttons (named "Cell 1" to "Cell 9" for screen readers):

- X starts, then O. Show **Next: X** or **Next: O**
- Show **X wins!** or **Draw**, and ignore clicks after the game is over or on a taken cell
- "Undo" takes back the last move, and "New game" starts again

## Starter

```ts
import { Component, signal } from '@angular/core';

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

@Component({
  selector: 'app-root',
  styles: `
    .board {
      display: grid;
      grid-template-columns: repeat(3, 56px);
      gap: 6px;
      margin-bottom: 12px;
    }
    .board button {
      height: 56px;
      margin: 0;
      font-size: 22px;
    }
  `,
  template: `
    <div class="board"></div>
    <p>Next: ?</p>
    <button>Undo</button>
    <button>New game</button>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

@Component({
  selector: 'app-root',
  styles: `
    .board {
      display: grid;
      grid-template-columns: repeat(3, 56px);
      gap: 6px;
      margin-bottom: 12px;
    }
    .board button {
      height: 56px;
      margin: 0;
      font-size: 22px;
    }
  `,
  template: `
    <div class="board">
      @for (cell of cells(); track $index) {
        <button [attr.aria-label]="'Cell ' + ($index + 1)" (click)="play($index)">
          {{ cell }}
        </button>
      }
    </div>
    <p>{{ status() }}</p>
    <button [disabled]="!moves().length" (click)="moves.set(moves().slice(0, -1))">Undo</button>
    <button (click)="moves.set([])">New game</button>
  `,
})
export class App {
  /** The cells in the order they were played. X has the even moves, O the odd ones. */
  readonly moves = signal<number[]>([]);

  readonly cells = computed(() => {
    const cells = Array<string>(9).fill('');
    this.moves().forEach((cell, turn) => (cells[cell] = turn % 2 ? 'O' : 'X'));
    return cells;
  });

  readonly winner = computed(() => {
    const cells = this.cells();
    const line = LINES.find(
      ([a, b, c]) => cells[a] && cells[a] === cells[b] && cells[a] === cells[c],
    );
    return line ? cells[line[0]] : '';
  });

  readonly status = computed(() => {
    if (this.winner()) return `${this.winner()} wins!`;
    if (this.moves().length === 9) return 'Draw';
    return `Next: ${this.moves().length % 2 ? 'O' : 'X'}`;
  });

  play(cell: number): void {
    if (this.winner() || this.cells()[cell]) return;
    this.moves.update((moves) => [...moves, cell]);
  }
}
```

## Hints

1. What is the smallest state that describes the whole game? Not the board, the turn and the winner: only the **list of moves**.
2. The board, the turn and the winner are all `computed()` from the moves. Even moves are X, odd ones are O.
3. With the list of moves, "Undo" is `moves.slice(0, -1)` and "New game" is an empty list.

## Why it works

If you store the board, the turn and the winner separately, undo has to repair all three. Stored as moves, undo removes the last item and everything else follows. "Store the events, derive the state" is a pattern you can name in an interview, and it is the idea behind NgRx.
