## Definition

A **migration** is a [[schematic]] that rewrites our code for us. Angular ships two kinds in `@angular/core`: the ones [[ng-update|ng update]] runs by itself during an upgrade, and **optional code migrations** we run when we are ready, with `ng generate @angular/core:<name>`. They read the real [[typescript|TypeScript]] program (types, [[template|templates]], who uses what), so they are much safer than search and replace, and they skip code they cannot migrate safely.

## Example

```bash
# one at a time, each in its own commit, build and tests in between
ng generate @angular/core:control-flow      # *ngIf / *ngFor → @if / @for
ng generate @angular/core:signal-input-migration  # @Input() → input()
ng generate @angular/core:output-migration        # @Output() → output()
ng generate @angular/core:signal-queries-migration # @ViewChild() → viewChild()
ng generate @angular/core:inject                  # constructor(...) → inject()
ng generate @angular/core:service-migration       # @Injectable({ providedIn: 'root' }) → @Service()
ng generate @angular/core:self-closing-tag        # <app-badge></app-badge> → <app-badge />
ng generate @angular/core:ngclass-to-class        # [ngClass] → [class.x]
```

## Key points

- **Measured in the demo** (the real migrations from `@angular/core` 22.2.3, each run on a fresh copy of the same old-style [[component|component]] during the build):

| Migration                     | What it changed                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `control-flow-migration`      | `*ngIf="open; else closed"` → `@if (open) { … } @else { … }`, `*ngFor` → `@for (dish of dishes; track dish; let i = $index)`, `NgIf`/`NgFor` removed from `imports` |
| `signal-input-migration`      | `@Input() guest = 'Naruto'` → `readonly guest = input('Naruto')`, required → `input.required<number>()`, template reads `{{ guest() }}`                             |
| `output-migration`            | `@Output() ordered = new EventEmitter<string>()` → `readonly ordered = output<string>()` (`.emit()` stays)                                                          |
| `signal-queries-migration`    | `@ViewChild('note')` → `viewChild<ElementRef<HTMLInputElement>>('note')`, `@ContentChildren` → `contentChildren`                                                    |
| `inject-migration`            | `constructor(private cart: Cart) {}` → `private cart = inject(Cart);`                                                                                               |
| `service-migration`           | `@Injectable({ providedIn: 'root' })` → `@Service()`                                                                                                                |
| `self-closing-tags-migration` | `<app-badge></app-badge>` → `<app-badge />`                                                                                                                         |
| `ngclass-to-class-migration`  | `[ngClass]="{ done: served }"` → `[class.done]="served"`, `NgClass` removed from `imports`                                                                          |

- **15 code migrations** ship in v22 (the demo lists them). Some names have short aliases: `control-flow-migration` is also `control-flow`.
- **They are careful, not complete.** The [[signal|signal]] input migration skips an input the code assigns to (`this.guest = …`) or one with a setter, because a signal input is read-only. Read the summary they print ("Migrated 2/2 inputs") and the diff.
- **A template must parse first.** In an early version of this demo the sample had `<input #note></input>` (invalid HTML: `input` has no closing tag). The control-flow migration then removed `NgIf` and `NgFor` from `imports` but left `*ngIf` in the template, which broke the build. Always build after a migration.
- **Order that works:** [[control-flow|control flow]], then signal inputs, outputs and queries (or `ng g @angular/core:signals` for all three), then `inject()`, then the small ones. One commit per migration keeps review easy.
- **Interview angle:** "How would you move a big app to signals?" Run the official migrations folder by folder (`--path`), keep the build and tests green after each, and hand-fix what they skipped.

## Say it like this

"Angular ships migrations as schematics in the core package. Ng update runs the required ones during an upgrade, and the optional ones I run myself with ng generate at-angular-core, like control-flow, signal inputs, outputs, queries and inject. They read the real TypeScript program, so they are safer than search and replace, and they skip what they can't migrate. I run them one at a time with a build in between. In the demo, eight real migrations rewrote the same old component, from star-ngIf to the new at-if block."
