// No imports on purpose: scripts/check-error-snippets.mjs loads this file straight into Node.

/** When the error shows up. */
export type ErrorKind = 'build' | 'warning' | 'runtime';

/** One way to cause an error. Most codes have one; NG5002 and NG8002 have several. */
export interface ErrorCase {
  /** Only when a code has more than one case, e.g. "No track expression". */
  label?: string;
  /**
   * The exact message, without the "NG0201: " prefix and the "Find more at" link.
   * Build cases are checked against the real compiler, runtime cases against the real runtime.
   */
  message: string;
  /** Code that causes it. Imports from @angular/core and @angular/common are added by the checker. */
  broken: string;
  /** The same code, fixed. Must compile with no errors and no warnings. */
  fixed: string;
  /** Hidden code the checker adds before both snippets, for things the reader doesn't need to see. */
  setup?: string;
}

export interface AngularError {
  /** 'NG0201', 'NG01203', 'TS2729'. */
  code: string;
  /** A short name: "No provider found". */
  title: string;
  kind: ErrorKind;
  /** Runtime checks that exist only in development builds. Production stays silent. */
  devOnly?: boolean;
  /**
   * For a development-only check: production isn't silent, the bug still crashes there,
   * later and with a plain JavaScript error (a TypeError) instead of this code.
   */
  crashesInProduction?: boolean;
  /**
   * The Angular version whose compiler stopped reporting this warning ('22.3'). The page stays for
   * apps on older versions; the snippet check then expects the compiler to stay silent.
   */
  retiredIn?: string;
  /** One sentence, in plain words: what the error means. */
  summary: string;
  /** Markdown: why it happens. */
  cause: string;
  /** Markdown: how to fix it. */
  fix: string;
  cases: ErrorCase[];
  /** Lesson URLs where the error is shown, like '/services-di/service-decorator'. */
  lessons?: string[];
  /** Other error codes worth reading next. */
  related?: string[];
  /** The official page, when Angular has one. */
  docs?: string;
}

const OFFICIAL = 'https://angular.dev/errors/';
const EXTENDED = 'https://angular.dev/extended-diagnostics/';

// THE ERRORS: sorted by number, like angular.dev (NG0991 comes before NG01203)
export const ANGULAR_ERRORS: AngularError[] = [
  {
    code: 'NG0100',
    title: 'Expression changed after it was checked',
    kind: 'runtime',
    devOnly: true,
    summary:
      'A value on the screen changed after Angular had already checked it, in the same round of change detection.',
    cause:
      'In development, Angular checks every binding a second time right after updating the screen. If the second check reads a different value, something changed it during rendering, most often a lifecycle hook like `ngAfterViewInit` that writes to a property the template already showed.\n\nThe component must use `ChangeDetectionStrategy.Eager` (called `Default` before Angular 22) for this check to run. OnPush, the default now, skips it, so the screen silently shows the old value instead.',
    fix: 'Set the value before the view is checked (in a field or `ngOnInit`), or keep it in a signal, so Angular knows it changed and updates the screen.',
    cases: [
      {
        message:
          "ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked. Previous value: 'Loading'. Current value: 'Ready'. Expression location: _Status component.",
        broken: `@Component({
  selector: 'app-status',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p>{{ status }}</p>',
})
export class Status implements AfterViewInit {
  status = 'Loading';

  ngAfterViewInit(): void {
    this.status = 'Ready'; // the view already showed 'Loading'
  }
}`,
        fixed: `@Component({
  selector: 'app-status',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p>{{ status() }}</p>',
})
export class Status implements AfterViewInit {
  readonly status = signal('Loading');

  ngAfterViewInit(): void {
    this.status.set('Ready'); // a signal tells Angular to check again
  }
}`,
      },
    ],
    lessons: [
      '/lifecycle-hooks/content-vs-view',
      '/change-detection/ng0100',
      '/change-detection/onpush-vs-eager',
    ],
    docs: `${OFFICIAL}NG0100`,
  },
  {
    code: 'NG0200',
    title: 'Circular dependency in DI',
    kind: 'runtime',
    summary:
      'Two classes inject each other (directly or through a token), so Angular can never finish creating either one.',
    cause:
      'To create `AuthStore`, Angular must first create `UserStore`. But `UserStore` needs `AuthStore`, which is still being created. The injector notices the loop and stops.',
    fix: 'Move what both services need into a third service that both inject. A loop between two services usually means one of them is doing two jobs. For a custom form control that needs its `NgControl`, drop the `NG_VALUE_ACCESSOR` provider and set `ngControl.valueAccessor = this` instead.',
    cases: [
      {
        message:
          'Circular dependency detected for `_AuthStore`. Path: _AuthStore -> _UserStore -> _AuthStore.',
        broken: `@Service()
export class AuthStore {
  private readonly users = inject(UserStore);
}

@Service()
export class UserStore {
  private readonly auth = inject(AuthStore); // AuthStore needs UserStore needs AuthStore…
}`,
        fixed: `@Service()
export class SessionStore {
  readonly userId = signal<number | null>(null);
}

@Service()
export class AuthStore {
  private readonly session = inject(SessionStore);
}

@Service()
export class UserStore {
  private readonly session = inject(SessionStore);
}`,
      },
      {
        message:
          'Circular dependency detected for `_GuestStepper`. Path: _GuestStepper -> unknown -> FormControlDirective -> InjectionToken NgValueAccessor -> _GuestStepper.',
        broken: `// a custom form control that provides NG_VALUE_ACCESSOR AND injects NgControl
@Component({
  selector: 'app-guest-stepper',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: GuestStepper, multi: true }],
  template: '…',
})
export class GuestStepper implements ControlValueAccessor {
  private readonly ngControl = inject(NgControl); // NgControl needs the accessor, which is this
  writeValue(): void {}
  registerOnChange(): void {}
  registerOnTouched(): void {}
}`,
        fixed: `// inject NgControl and hand yourself over; no NG_VALUE_ACCESSOR provider
@Component({
  selector: 'app-guest-stepper',
  template: '…',
})
export class GuestStepper implements ControlValueAccessor {
  private readonly ngControl = inject(NgControl, { self: true, optional: true });

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  writeValue(): void {}
  registerOnChange(): void {}
  registerOnTouched(): void {}
}`,
        setup: `import { ControlValueAccessor, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';`,
      },
    ],
    lessons: ['/custom-form-controls/cva-validation'],
    related: ['NG0201'],
    docs: `${OFFICIAL}NG0200`,
  },
  {
    code: 'NG0201',
    title: 'No provider found',
    kind: 'runtime',
    summary: 'A class asked for a dependency that no injector knows how to create.',
    cause:
      'Angular walks up the injectors (component, parent components, then the app root) looking for a provider. Nothing registered this class: it has `@Injectable()` without `providedIn`, `@Service({ autoProvided: false })`, or no decorator at all, and no `providers` array lists it.',
    fix: "Use `@Service()` (or `@Injectable({ providedIn: 'root' })`) for an app-wide service. For one instance per component, list it in that component's `providers`.",
    cases: [
      {
        message: 'No provider found for `_CartStore`. Source: Environment Injector.',
        broken: `@Injectable() // nothing provides it
export class CartStore {}

@Component({ selector: 'app-cart', template: '' })
export class Cart {
  private readonly store = inject(CartStore);
}`,
        fixed: `@Service() // auto-provided in the root injector
export class CartStore {}

@Component({ selector: 'app-cart', template: '' })
export class Cart {
  private readonly store = inject(CartStore);
}`,
      },
    ],
    lessons: [
      '/services-di/service-decorator',
      '/advanced-di/injector-tree',
      '/advanced-di/injection-token',
      '/state-management/ngrx-effects',
      '/architecture/this-repo-structure',
      '/architecture/style-guide',
    ],
    related: ['NG0204', 'NG2028'],
    docs: `${OFFICIAL}NG0201`,
  },
  {
    code: 'NG0203',
    title: 'inject() outside an injection context',
    kind: 'runtime',
    summary:
      '`inject()` or `effect()` was called at a moment when Angular is not creating anything.',
    cause:
      'An injection context exists only while Angular creates a class or runs a factory: field initializers, the constructor, provider factories, functional guards and interceptors. `ngOnInit`, click handlers, `setTimeout` and `subscribe` callbacks all run later, outside it.',
    fix: 'Call `inject()` in a field initializer. For an `effect()` you need to create later, pass the injector you saved: `effect(fn, { injector })`.',
    cases: [
      {
        label: 'inject() in ngOnInit',
        message:
          'The `DestroyRef` token injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`.',
        broken: `@Component({ selector: 'app-profile', template: '' })
export class Profile implements OnInit {
  ngOnInit(): void {
    const destroyRef = inject(DestroyRef); // too late
  }
}`,
        fixed: `@Component({ selector: 'app-profile', template: '' })
export class Profile {
  private readonly destroyRef = inject(DestroyRef); // field initializer
}`,
      },
      {
        label: 'effect() in ngOnInit',
        message:
          'effect() can only be used within an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`.',
        broken: `@Component({ selector: 'app-profile', template: '' })
export class Profile implements OnInit {
  readonly name = signal('Naruto');

  ngOnInit(): void {
    effect(() => console.log(this.name()));
  }
}`,
        fixed: `@Component({ selector: 'app-profile', template: '' })
export class Profile implements OnInit {
  readonly name = signal('Naruto');
  private readonly injector = inject(Injector);

  ngOnInit(): void {
    effect(() => console.log(this.name()), { injector: this.injector });
  }
}`,
      },
    ],
    lessons: [
      '/signals-basics/injection-context',
      '/lifecycle-hooks/constructor-vs-oninit',
      '/lifecycle-hooks/destroy-ref',
      '/services-di/inject-vs-constructor',
      '/advanced-di/injection-context',
      '/testing-advanced/service-test',
      '/testing-advanced/signals-test',
      '/testing-advanced/guard-router-test',
    ],
    docs: `${OFFICIAL}NG0203`,
  },
  {
    code: 'NG0204',
    title: "Can't resolve all parameters",
    kind: 'runtime',
    summary:
      'Angular was asked to create a class whose constructor parameters it knows nothing about.',
    cause:
      'Angular reads constructor parameters from the metadata a decorator generates. A class with no decorator has none, so Angular sees only "one parameter, type unknown" and gives up.',
    fix: 'Use `inject()` in a field instead of constructor parameters. A plain class with `inject()` works once it is provided. Or add `@Service()` to the class.',
    cases: [
      {
        message: "Can't resolve all parameters for ReportService: (?).",
        broken: `@Service()
export class ApiClient {}

export class ReportService { // no decorator
  constructor(private readonly api: ApiClient) {}
}

// providers: [ReportService]`,
        fixed: `@Service()
export class ApiClient {}

export class ReportService {
  private readonly api = inject(ApiClient);
}

// providers: [ReportService]`,
      },
    ],
    lessons: ['/services-di/service-decorator'],
    related: ['NG0201'],
    docs: `${OFFICIAL}NG0204`,
  },
  {
    code: 'NG0303',
    title: "Can't set an input that doesn't exist",
    kind: 'runtime',
    devOnly: true,
    summary: '`setInput()` was called with a name the component has no input for.',
    cause:
      '`componentRef.setInput()` takes the input name as a plain string, so the compiler cannot check it. In development Angular logs this error to the console and carries on. In production nothing is logged, and nothing is set.',
    fix: "Use the input's public name (its alias, if it has one). With `inputBinding()` a wrong name throws NG0315 in development builds.",
    cases: [
      {
        message:
          "Can't set value of the 'title' input on the '_Badge' component. Make sure that the 'title' property is declared as an input using the input() or model() function or the @Input() decorator.",
        broken: `@Component({ selector: 'app-badge', template: '{{ label() }}' })
export class Badge {
  readonly label = input('');
}

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });

  show(): void {
    const ref = this.slot().createComponent(Badge);
    ref.setInput('title', 'New'); // Badge has no 'title' input
  }
}`,
        fixed: `@Component({ selector: 'app-badge', template: '{{ label() }}' })
export class Badge {
  readonly label = input('');
}

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });

  show(): void {
    const ref = this.slot().createComponent(Badge);
    ref.setInput('label', 'New');
  }
}`,
      },
    ],
    lessons: ['/dynamic-components/input-output-binding', '/testing-advanced/component-test'],
    related: ['NG0315', 'NG0317'],
  },
  {
    code: 'NG0315',
    title: 'inputBinding() with an unknown input',
    kind: 'runtime',
    devOnly: true,
    summary: '`inputBinding()` names an input that the created component does not have.',
    cause:
      'The binding is checked the first time change detection runs on the new component, not inside `createComponent()`. So the error appears a moment later, away from the line that caused it.\n\nOnly development builds check it. In production the binding silently sets nothing, so the component shows its default value.',
    fix: "Use the input's public name, the alias if it has one.",
    cases: [
      {
        message: '_Badge does not have an input with a public name of "title".',
        broken: `@Component({ selector: 'app-badge', template: '{{ label() }}' })
export class Badge {
  readonly label = input('');
}

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });

  show(): void {
    this.slot().createComponent(Badge, {
      bindings: [inputBinding('title', () => 'New')], // no input called 'title'
    });
  }
}`,
        fixed: `@Component({ selector: 'app-badge', template: '{{ label() }}' })
export class Badge {
  readonly label = input('');
}

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });

  show(): void {
    this.slot().createComponent(Badge, {
      bindings: [inputBinding('label', () => 'New')],
    });
  }
}`,
      },
    ],
    lessons: ['/dynamic-components/input-output-binding'],
    related: ['NG0303', 'NG0317'],
  },
  {
    code: 'NG0317',
    title: 'setInput() on a component with bindings',
    kind: 'runtime',
    devOnly: true,
    summary: 'A component created with `bindings` was also given inputs through `setInput()`.',
    cause:
      "With `inputBinding()`, the binding owns the input for the component's whole life. A `setInput()` call would fight with it, so development builds throw. Production builds skip the check and let the call through.",
    fix: 'Pick one style per component: change the signal the binding reads, or create the component without bindings and use `setInput()`.',
    cases: [
      {
        message:
          'Cannot call `setInput` on a component that is using the `inputBinding` or `twoWayBinding` functions.',
        broken: `@Component({ selector: 'app-badge', template: '{{ label() }}' })
export class Badge {
  readonly label = input('');
}

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });
  private readonly label = signal('New');

  show(): void {
    const ref = this.slot().createComponent(Badge, {
      bindings: [inputBinding('label', this.label)],
    });
    ref.setInput('label', 'Sale'); // the binding already owns 'label'
  }
}`,
        fixed: `@Component({ selector: 'app-badge', template: '{{ label() }}' })
export class Badge {
  readonly label = input('');
}

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });
  private readonly label = signal('New');

  show(): void {
    this.slot().createComponent(Badge, {
      bindings: [inputBinding('label', this.label)],
    });
    this.label.set('Sale'); // change the signal the binding reads
  }
}`,
      },
    ],
    lessons: ['/dynamic-components/input-output-binding'],
    related: ['NG0303', 'NG0315'],
  },
  {
    code: 'NG0500',
    title: 'Hydration node mismatch',
    kind: 'runtime',
    devOnly: true,
    summary:
      'While hydrating server-rendered HTML, Angular found a different DOM node than the template expects at that spot.',
    cause:
      "Hydration walks the server's DOM and matches it to the component templates. The DOM differs when the template renders something else in the browser than on the server (`isPlatformBrowser()` in a template, a value from `localStorage`), when code or a third-party script edits the DOM by hand, or when the browser's HTML parser fixed invalid HTML (a `<table>` with no `<tbody>`). Development builds stop with this error and draw the expected DOM. Production builds skip the check and trust the DOM, so the page can stay broken without any error.",
    fix: 'Render the same structure on the server and in the browser: move browser-only DOM work into `afterNextRender()`, write valid HTML (add `<tbody>`), and keep browser-only values out of the first render. As a last resort, put `ngSkipHydration` on the host of the component that edits its own DOM.',
    cases: [
      {
        message: `During hydration Angular expected <div> but found <p>.

Angular expected this DOM:

<div>
  <div>…</div>  <-- AT THIS LOCATION
  …
</div>

Actual DOM is:

<div>
  <p class="name">…</p>  <-- AT THIS LOCATION
</div>

Note: attributes are only displayed to better represent the DOM but have no effect on hydration mismatches.

To fix this problem:
  * check the "_NameCard" component for hydration-related issues
  * check to see if your template has valid HTML structure
  * check if there are any third-party scripts that manipulate the DOM. More info: https://v22.angular.dev/guide/hydration#third-party-scripts-with-dom-manipulation
  * or skip hydration by adding the \`ngSkipHydration\` attribute to its host node in a template

Note: It looks like this mismatch may have been caused by a third-party script or browser extension that modified the DOM outside of Angular's control. Angular hydration does not support nodes injected or removed outside of the Angular-managed DOM. Note: If you know which element in the DOM this will be inserted, consider adding ngSkipHydration to prevent this error.`,
        broken: `// the server sent: <p class="name">Mikasa</p>
@Component({
  selector: 'app-name-card',
  template: \`<div class="name">Mikasa</div>\`,
})
export class NameCard {}`,
        fixed: `// the server sent: <p class="name">Mikasa</p>
@Component({
  selector: 'app-name-card',
  template: \`<p class="name">Mikasa</p>\`,
})
export class NameCard {}`,
      },
    ],
    lessons: ['/ssr-hydration/hydration-event-replay', '/ssr-hydration/skip-hydration'],
    related: ['NG0504'],
    docs: `${OFFICIAL}NG0500`,
  },
  {
    code: 'NG0504',
    title: 'ngSkipHydration on a non-component node',
    kind: 'runtime',
    devOnly: true,
    summary: '`ngSkipHydration` was put on an element that is not a component host.',
    cause:
      "Hydration can only be skipped for a whole component: Angular clears the component's server DOM and renders it again. On a plain element there is nothing to re-render, so development builds throw. Production builds ignore the attribute.",
    fix: "Put `ngSkipHydration` on the component's host element in the parent's template, or in the component's own `host: { ngSkipHydration: 'true' }`.",
    cases: [
      {
        message: `The \`ngSkipHydration\` flag is applied on a node that doesn't act as a component host. Hydration can be skipped only on per-component basis.

<div>
  <div ngskiphydration="">…</div>  <-- AT THIS LOCATION
</div>

Please move the \`ngSkipHydration\` attribute to the component host element.`,
        broken: `@Component({
  selector: 'app-profile',
  template: \`<div ngSkipHydration><p>12:00</p></div>\`,
})
export class Profile {}`,
        fixed: `@Component({ selector: 'app-clock', template: \`<p>12:00</p>\` })
export class Clock {}

@Component({
  selector: 'app-profile',
  imports: [Clock],
  template: \`<app-clock ngSkipHydration />\`,
})
export class Profile {}`,
      },
    ],
    lessons: ['/ssr-hydration/skip-hydration'],
    related: ['NG0500'],
    docs: `${OFFICIAL}NG0504`,
  },
  {
    code: 'NG0600',
    title: 'Writing to signals is not allowed here',
    kind: 'runtime',
    summary: 'A signal was set inside a computed(), or while Angular was rendering a template.',
    cause:
      'A `computed()` must only read signals and return a value, and a template must only read them. Setting a signal there would change state in the middle of working it out, so Angular throws. In a template it usually hides inside a method or getter the template calls.',
    fix: 'Move the write out. A value that depends on other signals is a `computed()` of its own. A write that should happen when something changes goes in an event handler, or, for side effects, in an `effect()`. Methods called from a template should only read.',
    cases: [
      {
        label: 'Inside computed()',
        message: "Writing to signals is not allowed in a `computed`. Signal: 'lastTotal'.",
        broken: `@Component({ selector: 'app-cart', template: '{{ total() }}' })
export class Cart {
  readonly items = signal([499, 1299]);
  readonly lastTotal = signal(0);

  readonly total = computed(() => {
    const total = this.items().reduce((sum, price) => sum + price, 0);
    this.lastTotal.set(total); // writes a signal
    return total;
  });
}`,
        fixed: `@Component({ selector: 'app-cart', template: '{{ total() }}' })
export class Cart {
  readonly items = signal([499, 1299]);

  readonly total = computed(() => this.items().reduce((sum, price) => sum + price, 0));
}`,
      },
      {
        label: 'While the template renders',
        message:
          "Writing to signals is not allowed while Angular renders the template (eg. interpolations). Template location: '_Counter' component. Signal: 'views'.",
        broken: `@Component({ selector: 'app-counter', template: '<p>{{ label() }}</p>' })
export class Counter {
  readonly views = signal(0);

  label(): string {
    this.views.update((views) => views + 1); // a template method that writes
    return 'Viewed ' + this.views() + ' times';
  }
}`,
        fixed: `@Component({ selector: 'app-counter', template: '<p>{{ label() }}</p>' })
export class Counter {
  readonly views = signal(0);
  readonly label = computed(() => 'Viewed ' + this.views() + ' times');

  ngOnInit(): void {
    this.views.update((views) => views + 1); // write once, outside rendering
  }
}`,
      },
    ],
    lessons: ['/advanced-signals/mistakes', '/signals-basics/computed'],
  },
  {
    code: 'NG0601',
    title: 'toSignal() with requireSync, but no value yet',
    kind: 'runtime',
    summary: '`toSignal()` was told the Observable has a value right away, and it did not.',
    cause:
      '`requireSync: true` promises that the Observable emits **synchronously**, the moment `toSignal()` subscribes. That is true for a `BehaviorSubject`, `of(...)` or `startWith(...)`, and lets the signal skip `undefined` in its type. An HTTP call, a timer or a plain `Subject` emits later, so `toSignal()` throws as soon as it is created.',
    fix: 'Use `requireSync` only for streams that always have a current value. For anything async, give an `initialValue` instead (or accept `undefined`), or add `startWith(...)` to the stream.',
    cases: [
      {
        message:
          '`toSignal()` called with `requireSync` but `Observable` did not emit synchronously.',
        broken: `import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({ selector: 'app-users', template: '{{ users().length }} users' })
export class Users {
  private readonly http = inject(HttpClient);
  readonly users = toSignal(this.http.get<string[]>('/api/users'), { requireSync: true });
}`,
        fixed: `import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({ selector: 'app-users', template: '{{ users().length }} users' })
export class Users {
  private readonly http = inject(HttpClient);
  readonly users = toSignal(this.http.get<string[]>('/api/users'), { initialValue: [] });
}`,
      },
    ],
    lessons: ['/signals-rxjs-interop/to-signal'],
  },
  {
    code: 'NG0602',
    title: 'toSignal() called in a reactive context',
    kind: 'runtime',
    devOnly: true,
    summary: '`toSignal()` was called inside a `computed()`, an effect or a template expression.',
    cause:
      'Every call to `toSignal()` subscribes to the Observable. Inside a `computed()` or a method the template calls, that happens again on every run, so subscriptions pile up. Development builds throw to warn you. Production builds skip the check and quietly subscribe again each time.',
    fix: 'Call `toSignal()` once, in a field or the constructor, and read the signal it returns wherever you need the value.',
    cases: [
      {
        message:
          'toSignal() cannot be called from within a reactive context. Invoking `toSignal` causes new subscriptions every time. Consider moving `toSignal` outside of the reactive context and read the signal value where needed.',
        broken: `import { toSignal } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-clock', template: '{{ seconds() }}' })
export class Clock {
  readonly seconds = computed(() => toSignal(interval(1000), { initialValue: 0 })());
}`,
        fixed: `import { toSignal } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-clock', template: '{{ seconds() }}' })
export class Clock {
  private readonly tick = toSignal(interval(1000), { initialValue: 0 });
  readonly seconds = computed(() => this.tick());
}`,
      },
    ],
    lessons: ['/signals-rxjs-interop/to-signal'],
  },
  {
    code: 'NG0701',
    title: 'Missing locale data',
    kind: 'runtime',
    summary:
      'A pipe or a format function was asked to format for a locale whose data was never registered.',
    cause:
      'Angular formats dates, numbers and currencies with its own copy of the CLDR locale data, and only `en-US` is built in. Any other locale needs `registerLocaleData()` first. The check is lenient in one way: a locale like `en-GB` or `en-IN` silently falls back to the `en` data (US formats), so it never throws; it just formats wrongly. The currency pipe throws NG0701 directly; the date, number and percent pipes wrap it in NG02100.',
    fix: "Import the locale's data from `@angular/common/locales/…` and call `registerLocaleData()` once, before anything formats for it (in `main.ts` or `app.config.ts`). For `en-GB` and `en-IN`, register them too, or they look like US English.",
    cases: [
      {
        message: 'Missing locale data for the locale "es".',
        broken: `@Component({
  selector: 'app-price',
  imports: [CurrencyPipe],
  template: \`{{ 9.5 | currency: 'EUR' : 'symbol' : undefined : 'es' }}\`,
})
export class Price {}`,
        fixed: `registerLocaleData(localeEs);

@Component({
  selector: 'app-price',
  imports: [CurrencyPipe],
  template: \`{{ 9.5 | currency: 'EUR' : 'symbol' : undefined : 'es' }}\`,
})
export class Price {}`,
        setup: `import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';`,
      },
    ],
    lessons: ['/i18n/locale-pipes'],
    related: ['NG02100'],
  },
  {
    code: 'NG0750',
    title: '@defer dependencies failed to load',
    kind: 'runtime',
    summary:
      "A `@defer` block's chunk could not be downloaded, and the block has no `@error` block to show instead.",
    cause:
      "When a trigger fires, Angular downloads the block's chunk with a dynamic `import()`. If that fails (the user is offline, or a new deploy removed the old file), Angular reports NG0750 to the `ErrorHandler`, which prints it. Nothing is thrown, so the page keeps running, but the block stays on its `@loading` (or `@placeholder`) for good: the download is never tried again, and later copies of the same block don't try either.",
    fix: 'Add an `@error` block to every `@defer` whose content matters, with a short message the user understands. To make a deploy safe, keep the old chunk files online for a while.',
    cases: [
      {
        message:
          "Loading dependencies for `@defer` block failed, but no `@error` block was configured (used in the '_SalesDashboard' component template). Consider using the `@error` block to render an error state.",
        broken: `// sales-chart.ts can't be downloaded: offline, or deleted by a new deploy
@Component({
  selector: 'app-sales-dashboard',
  imports: [SalesChart],
  template: \`
    @defer (on immediate) {
      <app-sales-chart />
    }
  \`,
})
export class SalesDashboard {}`,
        fixed: `@Component({
  selector: 'app-sales-dashboard',
  imports: [SalesChart],
  template: \`
    @defer (on immediate) {
      <app-sales-chart />
    } @error {
      <p>Couldn't load the chart.</p>
    }
  \`,
})
export class SalesDashboard {}`,
        setup: `@Component({ selector: 'app-sales-chart', template: '<p>Sales chart</p>' })
class SalesChart {}`,
      },
    ],
    lessons: ['/deferrable-views/loading-states', '/error-handling/defer-resource-errors'],
    docs: `${OFFICIAL}NG0750`,
  },
  {
    code: 'NG0904',
    title: 'Unsafe value in a resource URL',
    kind: 'runtime',
    summary: "A plain string was bound to a binding that loads code, like an iframe's `[src]`.",
    cause:
      "Some bindings load and run code from a URL: `<iframe [src]>`, `<script [src]>`, `<embed [src]>`, `<object [data]>`. Angular calls these resource URLs and never sanitizes them: it refuses every plain string, even one that points at your own site, because a URL from data could lead to an attacker's page. In production the error shows only the code.",
    fix: 'Check the URL against a strict allowlist, then mark it as trusted with `DomSanitizer.bypassSecurityTrustResourceUrl()`. Keep the check and the bypass together in one component or service. A URL written directly in the template (`<iframe src="/player.html">`) is a constant and needs nothing.',
    cases: [
      {
        message:
          'unsafe value used in a resource URL context (see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss).',
        broken: `@Component({
  selector: 'app-video',
  template: '<iframe [src]="url()" title="Video"></iframe>',
})
export class Video {
  readonly url = input('https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ');
}`,
        fixed: `@Component({
  selector: 'app-video',
  template: '<iframe [src]="src()" title="Video"></iframe>',
})
export class Video {
  private readonly sanitizer = inject(DomSanitizer);
  readonly url = input('https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ');
  // checked first: only one known player
  protected readonly src = computed(() =>
    this.url().startsWith('https://www.youtube-nocookie.com/embed/')
      ? this.sanitizer.bypassSecurityTrustResourceUrl(this.url())
      : null,
  );
}`,
        setup: `import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';`,
      },
    ],
    lessons: ['/security/dom-sanitizer'],
    docs: `${OFFICIAL}NG0904`,
  },
  {
    code: 'NG0908',
    title: 'Zone.js is required but not loaded',
    kind: 'runtime',
    summary: 'The app asked for Zone.js change detection, but Zone.js is not on the page.',
    cause:
      '`provideZoneChangeDetection()` creates an `NgZone`, and `NgZone` needs Zone.js to be loaded first. Apps made before v21 load it through `"polyfills": ["zone.js"]` in `angular.json`. Apps made with v21 or later are zoneless and have no such line, so copying `provideZoneChangeDetection()` from an older app, or removing the polyfill but keeping the provider, throws as soon as the app starts.',
    fix: 'Pick one: remove `provideZoneChangeDetection()` and go zoneless (the default, but timers and promises that change plain fields then need signals or `markForCheck()`), or keep it and add `zone.js` back to `polyfills` in `angular.json`.',
    cases: [
      {
        message: 'In this configuration Angular requires Zone.js',
        broken: `// main.ts, with no zone.js in angular.json "polyfills"
bootstrapApplication(App, {
  providers: [provideZoneChangeDetection()],
});`,
        fixed: `// main.ts: zoneless, the default since v21
bootstrapApplication(App, {
  providers: [],
});`,
        setup: `import { provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({ selector: 'app-root', template: '' })
class App {}`,
      },
    ],
    lessons: ['/change-detection/zone-vs-zoneless'],
    related: ['NG0100'],
  },
  {
    code: 'NG0911',
    title: 'View has already been destroyed',
    kind: 'runtime',
    summary: 'A cleanup callback was registered on a component that is already gone.',
    cause:
      '`destroyRef.onDestroy()` adds a callback for when the component is destroyed. After that moment there is nothing left to wait for, so Angular throws instead of silently ignoring the callback. It usually happens in async code that finishes after the user left the page.',
    fix: 'Check `destroyRef.destroyed` first, or register the cleanup when the work starts, not when it ends.',
    cases: [
      {
        message: 'View has already been destroyed.',
        broken: `@Component({ selector: 'app-report', template: '' })
export class Report {
  private readonly destroyRef = inject(DestroyRef);

  async load(): Promise<void> {
    const timer = setInterval(() => console.log('tick'), 1000);
    await fetch('/api/report'); // the user may have left by now
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }
}`,
        fixed: `@Component({ selector: 'app-report', template: '' })
export class Report {
  private readonly destroyRef = inject(DestroyRef);

  async load(): Promise<void> {
    const timer = setInterval(() => console.log('tick'), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer)); // registered right away
    await fetch('/api/report');
  }
}`,
      },
    ],
    lessons: ['/lifecycle-hooks/destroy-ref'],
  },
  {
    code: 'NG0950',
    title: 'Required input read too early',
    kind: 'runtime',
    summary: 'A required input was read before the parent had a chance to set it.',
    cause:
      'Inputs are set after the constructor and field initializers run. Reading `name()` directly there is caught at build time (NG8118), but reading it through a helper method hides it from the compiler, so it fails when the component is created.',
    fix: 'Derive the value with `computed()`, which reads the input only when the template asks for it, or read it in `ngOnInit` or later.',
    cases: [
      {
        message: 'Input "name" is required but no value is available yet.',
        broken: `@Component({ selector: 'app-greeting', template: '{{ greeting }}' })
export class Greeting {
  readonly name = input.required<string>();
  protected readonly greeting = this.makeGreeting(); // runs before the input is set

  private makeGreeting(): string {
    return 'Hi ' + this.name();
  }
}`,
        fixed: `@Component({ selector: 'app-greeting', template: '{{ greeting() }}' })
export class Greeting {
  readonly name = input.required<string>();
  protected readonly greeting = computed(() => 'Hi ' + this.name());
}`,
      },
    ],
    lessons: [
      '/component-communication/input-options',
      '/testing-advanced/component-test',
      '/architecture/reusable-components',
    ],
    related: ['NG8118', 'NG8008'],
    docs: `${OFFICIAL}NG0950`,
  },
  {
    code: 'NG0951',
    title: 'Required query has no result',
    kind: 'runtime',
    summary:
      'A `viewChild.required()` or `contentChild.required()` was read when there was nothing to return.',
    cause:
      "Nothing matches the query at the moment it is read: the element is inside an `@if` that is closed, or the view doesn't exist yet. `.required` promises a value, so instead of returning `undefined` it throws.\n\nReading it directly in the constructor is caught at build time (NG8118). Through a method, the compiler can't see it, so it fails here, at runtime.",
    fix: 'If the element can be missing, drop `.required` and handle `undefined`. If it is always there, read the query after the first render: in `afterNextRender()`, an event handler or a `computed()`.',
    cases: [
      {
        message: 'Child query result is required but no value is available.',
        broken: `@Component({
  selector: 'app-search',
  template: '@if (open()) { <input #box /> }',
})
export class Search {
  readonly open = signal(false);
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  focus(): void {
    this.box().nativeElement.focus(); // the input exists only while open
  }
}`,
        fixed: `@Component({
  selector: 'app-search',
  template: '@if (open()) { <input #box /> }',
})
export class Search {
  readonly open = signal(false);
  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');

  focus(): void {
    this.box()?.nativeElement.focus(); // undefined while closed
  }
}`,
      },
    ],
    lessons: ['/component-communication/view-child', '/content-projection/query-options'],
    related: ['NG8118'],
    docs: `${OFFICIAL}NG0951`,
  },
  {
    code: 'NG0955',
    title: 'Duplicate keys in @for',
    kind: 'runtime',
    devOnly: true,
    summary: 'The `track` expression of an `@for` gave the same key to two different items.',
    cause:
      "Angular uses the key to match each item to its row in the DOM. Two items with one key can't both be matched, so rows may be reused for the wrong item.\n\nThe keys are compared when the list **updates** (a refetch, an added item), so the warning shows on the first update, not the first render. Development builds warn in the console. Production builds stay silent.",
    fix: 'Track by something unique, usually `item.id`. If the list has no unique field, `$index` works for lists that are never reordered.',
    cases: [
      {
        message:
          'The provided track expression resulted in duplicated keys for a given collection. Adjust the tracking expression such that it uniquely identifies all the items in the collection. Duplicated keys were: \nkey "angular" at index "0" and "1".',
        broken: `@Component({
  selector: 'app-tags',
  template: '@for (tag of tags(); track tag.name) { <span>{{ tag.name }}</span> }',
})
export class Tags {
  readonly tags = signal([
    { id: 1, name: 'angular' },
    { id: 2, name: 'angular' }, // same name, different tag
  ]);
}`,
        fixed: `@Component({
  selector: 'app-tags',
  template: '@for (tag of tags(); track tag.id) { <span>{{ tag.name }}</span> }',
})
export class Tags {
  readonly tags = signal([
    { id: 1, name: 'angular' },
    { id: 2, name: 'angular' },
  ]);
}`,
      },
    ],
    lessons: ['/control-flow/for-track'],
    related: ['NG0956', 'NG5002'],
    docs: `${OFFICIAL}NG0955`,
  },
  {
    code: 'NG0956',
    title: '@for re-created the whole list',
    kind: 'runtime',
    devOnly: true,
    summary: 'Tracking by the object itself made Angular destroy and rebuild every row.',
    cause:
      '`track item` compares objects by reference. When the list is fetched again, every object is new, so no row matches and the whole list is rebuilt, losing focus, scroll position and component state. Development builds warn when that is expensive.',
    fix: 'Track by a stable id: `track item.id`.',
    cases: [
      {
        message:
          'The configured tracking expression (track by identity) caused re-creation of the entire collection of size 3. This is an expensive operation requiring destruction and subsequent creation of DOM nodes, directives, components etc. Please review the "track expression" and make sure that it uniquely identifies items in a collection.',
        broken: `@Component({
  selector: 'app-users',
  imports: [UserRow],
  template: \`
    @for (user of users(); track user) {
      <app-user-row [user]="user" />
    }
  \`,
})
export class Users {
  readonly users = signal<User[]>([]);

  refresh(fresh: User[]): void {
    this.users.set(fresh); // new objects, so no row matches
  }
}`,
        fixed: `@Component({
  selector: 'app-users',
  imports: [UserRow],
  template: \`
    @for (user of users(); track user.id) {
      <app-user-row [user]="user" />
    }
  \`,
})
export class Users {
  readonly users = signal<User[]>([]);

  refresh(fresh: User[]): void {
    this.users.set(fresh); // same ids, so the rows are kept
  }
}`,
        setup: `interface User { id: number; name: string }

@Component({ selector: 'app-user-row', template: '{{ user().name }}' })
class UserRow {
  readonly user = input.required<User>();
}`,
      },
    ],
    lessons: ['/control-flow/for-track', '/performance/track'],
    related: ['NG0955'],
    docs: `${OFFICIAL}NG0956`,
  },
  {
    code: 'NG01001',
    title: 'setValue() got a key the form does not have',
    kind: 'runtime',
    summary: '`setValue()` on a `FormGroup` received a key that has no control in the group.',
    cause:
      '`setValue()` is strict: the object must have exactly the keys of the group. A server object usually has more fields than the form (an `id`, a `createdAt`), and each extra key throws. In production the message is cut to the bare code.',
    fix: 'Use `patchValue()`, which ignores unknown keys and accepts missing ones, or pick the fields first (`const { id, ...fields } = user`). To also clear touched and dirty, use `reset(fields)`.',
    cases: [
      {
        message: "Cannot find form control with name: 'id'",
        broken: `const form = new FormGroup({
  name: new FormControl(''),
  email: new FormControl(''),
});

form.setValue({ id: 7, name: 'Goku', email: 'goku@example.dev' } as never);`,
        fixed: `const form = new FormGroup({
  name: new FormControl(''),
  email: new FormControl(''),
});

form.patchValue({ id: 7, name: 'Goku', email: 'goku@example.dev' } as never);`,
        setup: `import { FormControl, FormGroup } from '@angular/forms';`,
      },
    ],
    lessons: ['/reactive-forms/set-vs-patch'],
    related: ['NG01002'],
  },
  {
    code: 'NG01002',
    title: 'setValue() is missing a value',
    kind: 'runtime',
    summary: '`setValue()` on a `FormGroup` or `FormArray` did not get a value for every control.',
    cause:
      '`setValue()` replaces the whole value, so it needs one entry for every control: every key of a group, every index of an array. A partial object, or an array shorter than the `FormArray`, throws. In production the message is cut to the bare code.',
    fix: 'Use `patchValue()` to change only some controls. For a `FormArray` that must take a list of a different length, `clear()` it and `push()` a control per item.',
    cases: [
      {
        message: "Must supply a value for form control with name: 'email'.",
        broken: `const form = new FormGroup({
  name: new FormControl(''),
  email: new FormControl(''),
});

form.setValue({ name: 'Goku' } as never);`,
        fixed: `const form = new FormGroup({
  name: new FormControl(''),
  email: new FormControl(''),
});

form.patchValue({ name: 'Goku' });`,
        setup: `import { FormControl, FormGroup } from '@angular/forms';`,
      },
    ],
    lessons: ['/reactive-forms/set-vs-patch', '/reactive-forms/form-array'],
    related: ['NG01001'],
  },
  {
    code: 'NG01050',
    title: 'formControlName without a parent formGroup',
    kind: 'runtime',
    devOnly: true,
    crashesInProduction: true,
    summary:
      'An input uses `formControlName`, but no `[formGroup]` (or `formArrayName`) element is around it.',
    cause:
      '`formControlName` is only a name: it looks up its control in the nearest parent group. Without a `[formGroup]` above it there is nothing to look in. This happens when the `[formGroup]` is on another element than you think, or when the input moved into a child component. Development builds throw this error; production builds fail with a `TypeError` about `addControl`.',
    fix: 'Wrap the inputs in an element with `[formGroup]="form"`. For a single control with no group, bind the control itself with `[formControl]="control"`. In a child component, pass the group in as an input and put `[formGroup]` in the child\'s template.',
    cases: [
      {
        message: `formControlName must be used with a parent formGroup or formArray directive. You'll want to add a formGroup/formArray
      directive and pass it an existing FormGroup/FormArray instance (you can create one in your class).

      Affected Form Control name: "email"

    Example:

    
  <div [formGroup]="myGroup">
    <input formControlName="firstName">
  </div>

  In your class:

  this.myGroup = new FormGroup({
      firstName: new FormControl()
  });`,
        broken: `@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule],
  template: '<input formControlName="email" />',
})
export class Signup {
  readonly form = new FormGroup({ email: new FormControl('') });
}`,
        fixed: `@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule],
  template: '<form [formGroup]="form"><input formControlName="email" /></form>',
})
export class Signup {
  readonly form = new FormGroup({ email: new FormControl('') });
}`,
        setup: `import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';`,
      },
    ],
    lessons: ['/reactive-forms/controls-groups'],
  },
  {
    code: 'NG01055',
    title: 'formControlName names a control the group does not have',
    kind: 'runtime',
    summary:
      '`formControlName` (or `formGroupName`) uses a name the parent `FormGroup` has no control for, often a typo.',
    cause:
      'The directive looks its control up by name in the parent group. A wrong name finds nothing. Since Angular 22.3 this throws NG01055 in every build; development builds add the path and the names that do exist at that level. Before 22.3, production builds failed later with a `TypeError` about `_rawValidators`.',
    fix: 'Use the exact name from the `FormGroup`, or add the missing control to the group. Binding the control itself, `[formControl]="form.controls.email"`, lets TypeScript catch the typo at build time.',
    cases: [
      {
        message:
          "Cannot find control with path: 'emial'. Controls that do exist at this level: name, email.",
        broken: `@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  template: '<form [formGroup]="form"><input formControlName="emial" /></form>',
})
export class Profile {
  readonly form = new FormGroup({ name: new FormControl('Naruto'), email: new FormControl('') });
}`,
        fixed: `@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  template: '<form [formGroup]="form"><input formControlName="email" /></form>',
})
export class Profile {
  readonly form = new FormGroup({ name: new FormControl('Naruto'), email: new FormControl('') });
}`,
        setup: `import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';`,
      },
    ],
    lessons: ['/reactive-forms/controls-groups'],
    related: ['NG01050'],
  },
  {
    code: 'NG01101',
    title: 'An async validator did not return a Promise or an Observable',
    kind: 'runtime',
    devOnly: true,
    crashesInProduction: true,
    summary:
      'A function in `asyncValidators` returned a plain value (an errors object or `null`) instead of an Observable or a Promise.',
    cause:
      'Angular subscribes to whatever an async validator returns. TypeScript normally stops a sync validator from going into `asyncValidators`, but untyped code lets it through: validators picked from a config typed `any`, or an async validator that returns `null` early. Development builds throw this error; production builds fail with a `TypeError` about `subscribe`.',
    fix: 'Put sync validators in `validators`. In an async validator, return `of(null)` for an early exit, not `null`.',
    cases: [
      {
        message:
          'Expected async validator to return Promise or Observable. Are you using a synchronous validator where an async validator is expected?',
        broken: `// validators picked from a config typed any
const rules: Record<string, any> = { username: Validators.required };

const username = new FormControl('', { asyncValidators: rules['username'] });`,
        fixed: `// validators picked from a config typed any
const rules: Record<string, any> = { username: Validators.required };

const username = new FormControl('', { validators: rules['username'] });`,
        setup: `import { FormControl, Validators } from '@angular/forms';`,
      },
    ],
    lessons: ['/reactive-forms/async-validators'],
  },
  {
    code: 'NG01203',
    title: 'No value accessor for a form control',
    kind: 'runtime',
    devOnly: true,
    crashesInProduction: true,
    summary:
      "`formControlName`, `[formControl]` or `ngModel` is on an element that forms don't know how to read or write.",
    cause:
      'Forms talk to an element through a value accessor. Native inputs, selects and checkboxes have built-in ones. A component of your own needs either to implement `ControlValueAccessor` and provide `NG_VALUE_ACCESSOR`, or (Angular 22) to have a `value` or `checked` model. A component with only an `input()` has neither. Development builds throw this error; production builds fail with a `TypeError` about `writeValue`.',
    fix: 'Make the component a form control: give it `value = model()` (or `checked = model()` for a boolean), or implement `ControlValueAccessor` and provide `NG_VALUE_ACCESSOR` with `useExisting` and `multi: true`. Also check for a typo that put `formControlName` on the wrong element.',
    cases: [
      {
        message: "No value accessor for form control name: 'rating'.",
        broken: `@Component({
  selector: 'app-rating',
  template: '{{ value() }} stars',
})
export class Rating {
  readonly value = input(0); // only an input: forms can't write or listen
}

// <form [formGroup]="form"><app-rating formControlName="rating" /></form>`,
        fixed: `@Component({
  selector: 'app-rating',
  template: '{{ value() }} stars',
})
export class Rating {
  readonly value = model(0); // a model: forms can write it and hear valueChange
}

// <form [formGroup]="form"><app-rating formControlName="rating" /></form>`,
      },
    ],
    lessons: ['/custom-form-controls/why-custom-controls'],
  },
  {
    code: 'NG01352',
    title: 'ngModel in a form needs a name',
    kind: 'runtime',
    devOnly: true,
    summary:
      'An input with `ngModel` inside a `<form>` has no `name`, so the form has no key to store it under.',
    cause:
      'Inside a form, every `ngModel` registers its `FormControl` in the form under its `name`, which becomes its key in `f.value`. Without a name there is no key. Development builds throw when the input is first set up. Production builds skip the check and store the control under the key `""`, so a second unnamed input would share it.',
    fix: 'Give the input a unique `name`. If the control should not be part of the form (a "show password" checkbox, a filter box), mark it `[ngModelOptions]="{ standalone: true }"` instead.',
    cases: [
      {
        message: `If ngModel is used within a form tag, either the name attribute must be set or the form
    control must be defined as 'standalone' in ngModelOptions.

    Example 1: <input [(ngModel)]="person.firstName" name="first">
    Example 2: <input [(ngModel)]="person.firstName" [ngModelOptions]="{standalone: true}">`,
        broken: `@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  template: \`
    <form>
      <input [(ngModel)]="city" />
    </form>
  \`,
})
export class Profile {
  readonly city = signal('Pune');
}`,
        fixed: `@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  template: \`
    <form>
      <input name="city" [(ngModel)]="city" />
    </form>
  \`,
})
export class Profile {
  readonly city = signal('Pune');
}`,
        setup: `import { FormsModule } from '@angular/forms';`,
      },
    ],
    lessons: ['/template-driven-forms/ng-model'],
    related: ['NG01354'],
  },
  {
    code: 'NG01354',
    title: 'ngModel in a child component is cut off from the form',
    kind: 'runtime',
    devOnly: true,
    summary:
      "An `ngModel` inside a child component can't register with the parent component's form, so the form ignores it.",
    cause:
      '`ngModel` looks for its form with `@Host()`, and that lookup stops at the boundary of the component it lives in. A field moved into a child component (an address block, say) therefore becomes a standalone control: its value is missing from `f.value` and its validators no longer make the form invalid. Development builds print this warning; production builds stay silent.',
    fix: 'Give the child component `viewProviders: [{ provide: ControlContainer, useExisting: NgForm }]` (or `useFactory: () => inject(ControlContainer, { skipSelf: true })` to accept any parent container). If the field really is separate, mark it `[ngModelOptions]="{ standalone: true }"`.',
    cases: [
      {
        message:
          'ngModel on a form control inside a child component cannot register with the NgForm in the parent component because @Host() stops injection at the component boundary. To register this control with the parent form, add viewProviders to the child component: @Component({ ..., viewProviders: [{ provide: ControlContainer, useExisting: NgForm }] }). Or, to opt out of form registration, use [ngModelOptions]="{standalone: true}".',
        broken: `@Component({
  selector: 'app-address-fields',
  imports: [FormsModule],
  template: '<input name="city" ngModel required />',
})
export class AddressFields {}

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, AddressFields],
  template: '<form><input name="name" ngModel /><app-address-fields /></form>',
})
export class Checkout {}`,
        fixed: `@Component({
  selector: 'app-address-fields',
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  template: '<input name="city" ngModel required />',
})
export class AddressFields {}

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, AddressFields],
  template: '<form><input name="name" ngModel /><app-address-fields /></form>',
})
export class Checkout {}`,
        setup: `import { ControlContainer, FormsModule, NgForm } from '@angular/forms';`,
      },
    ],
    lessons: ['/template-driven-forms/model-group'],
    related: ['NG01352'],
  },
  {
    code: 'NG2014',
    title: 'Host directive is not standalone',
    kind: 'build',
    summary:
      'A directive used in `hostDirectives` is declared in an NgModule instead of being standalone.',
    cause:
      'Host directives are applied by the compiler directly, without any NgModule to look them up in, so they must be standalone.',
    fix: 'Remove `standalone: false`. Standalone is the default since Angular 19.',
    cases: [
      {
        message: 'Host directive Pressable must be standalone',
        broken: `@Directive({ selector: '[appPressable]', standalone: false })
export class Pressable {}

@Component({
  selector: 'app-chip',
  hostDirectives: [Pressable],
  template: '<ng-content />',
})
export class Chip {}`,
        fixed: `@Directive({ selector: '[appPressable]' })
export class Pressable {}

@Component({
  selector: 'app-chip',
  hostDirectives: [Pressable],
  template: '<ng-content />',
})
export class Chip {}`,
      },
    ],
    lessons: ['/directives/host-directives'],
    related: ['NG2015'],
  },
  {
    code: 'NG2015',
    title: 'Host directive is a component',
    kind: 'build',
    summary: 'A component was put in `hostDirectives`, which only accepts directives.',
    cause:
      'An element can host only one component, because only one template can render inside it. A host directive adds behavior, not a template.',
    fix: "Move the shared behavior into a directive and compose that. To reuse a template, use the component inside the other component's template instead.",
    cases: [
      {
        message: 'Host directive Tooltip cannot be a component',
        broken: `@Component({ selector: 'app-tooltip', template: '<span>Tip</span>' })
export class Tooltip {}

@Component({
  selector: 'app-chip',
  hostDirectives: [Tooltip],
  template: '<ng-content />',
})
export class Chip {}`,
        fixed: `@Directive({ selector: '[appTooltip]' })
export class Tooltip {}

@Component({
  selector: 'app-chip',
  hostDirectives: [Tooltip],
  template: '<ng-content />',
})
export class Chip {}`,
      },
    ],
    lessons: ['/directives/host-directives'],
    related: ['NG2014'],
  },
  {
    code: 'NG2028',
    title: '@Service with constructor injection',
    kind: 'build',
    summary: 'A class marked `@Service()` takes dependencies through its constructor.',
    cause:
      '`@Service()`, new in Angular 22, supports only the `inject()` function. Constructor parameters are rejected at build time.',
    fix: 'Move each constructor parameter to a field with `inject()`. `ng generate @angular/core:inject` converts a whole project.',
    cases: [
      {
        message:
          '@Service class cannot use constructor dependency injection. Use the `inject` function instead.',
        broken: `@Service()
export class UserStore {
  constructor(private readonly http: HttpClient) {}
}`,
        fixed: `@Service()
export class UserStore {
  private readonly http = inject(HttpClient);
}`,
        setup: `class HttpClient {}`,
      },
    ],
    lessons: ['/services-di/service-decorator', '/services-di/inject-vs-constructor'],
    related: ['NG0201', 'TS2729'],
  },
  {
    code: 'NG02100',
    title: 'Invalid pipe argument',
    kind: 'runtime',
    summary: "A built-in pipe got a value or a locale it can't format.",
    cause:
      "The date, number, percent and currency pipes catch what goes wrong inside and throw it again as NG02100, with the first error's message inside quotes. Two common causes: a locale whose data was never registered (the inner message is NG0701), and a string the date pipe can't read as a date, like `'next Friday'` (the inner message starts with `NG02311`; the pipe accepts `Date` objects, numbers and ISO 8601 strings).",
    fix: 'Read the message in the quotes: it names the real problem. Register the locale data with `registerLocaleData()`, or turn the value into a `Date` (or an ISO string) before it reaches the pipe.',
    cases: [
      {
        label: 'Missing locale data',
        message:
          "InvalidPipeArgument: 'NG0701: Missing locale data for the locale \"it\".' for pipe 'DatePipe'",
        broken: `@Component({
  selector: 'app-order-date',
  imports: [DatePipe],
  template: \`{{ orderedAt | date: 'short' : undefined : 'it' }}\`,
})
export class OrderDate {
  orderedAt = new Date(2026, 2, 15);
}`,
        fixed: `registerLocaleData(localeIt);

@Component({
  selector: 'app-order-date',
  imports: [DatePipe],
  template: \`{{ orderedAt | date: 'short' : undefined : 'it' }}\`,
})
export class OrderDate {
  orderedAt = new Date(2026, 2, 15);
}`,
        setup: `import { DatePipe, registerLocaleData } from '@angular/common';
import localeIt from '@angular/common/locales/it';`,
      },
      {
        label: 'A string that is not a date',
        message:
          "InvalidPipeArgument: 'NG02311: Unable to convert \"next Friday\" into a date' for pipe 'DatePipe'",
        broken: `@Component({
  selector: 'app-pickup',
  imports: [DatePipe],
  template: \`{{ pickup | date }}\`,
})
export class Pickup {
  pickup = 'next Friday';
}`,
        fixed: `@Component({
  selector: 'app-pickup',
  imports: [DatePipe],
  template: \`{{ pickup | date }}\`,
})
export class Pickup {
  pickup = '2026-03-20';
}`,
        setup: `import { DatePipe } from '@angular/common';`,
      },
    ],
    lessons: ['/i18n/locale-pipes'],
    related: ['NG0701'],
  },
  {
    code: 'NG02824',
    title: 'Upload progress needs withXhr()',
    kind: 'runtime',
    summary:
      'A request asked for upload progress, but the app sends requests with fetch, which cannot report it.',
    cause:
      "Since Angular 22, `provideHttpClient()` sends requests with the browser's `fetch` API. Fetch can report download progress, but not upload progress, so a request with `reportUploadProgress: true` fails before it is sent. The error reaches your `error` callback as an `HttpErrorResponse` with status 0, and the NG02824 error is inside its `error` property.",
    fix: 'Add `withXhr()` to `provideHttpClient()` in the app (or in the lazy route that uploads), so requests use `XMLHttpRequest`, which reports upload progress. Download progress works with either backend.',
    cases: [
      {
        message:
          'The FetchBackend does not support upload progress reporting. Please use `withXhr()` on your `provideHttpClient()` configuration if you want to report upload progress.',
        broken: `import { HttpClient, provideHttpClient } from '@angular/common/http';

export const appConfig = { providers: [provideHttpClient()] }; // fetch, the default

@Component({ selector: 'app-upload', template: '' })
export class Upload {
  private readonly http = inject(HttpClient);

  send(file: File): void {
    this.http
      .post('/api/upload', file, { reportUploadProgress: true, observe: 'events' })
      .subscribe((event) => console.log(event));
  }
}`,
        fixed: `import { HttpClient, provideHttpClient, withXhr } from '@angular/common/http';

export const appConfig = { providers: [provideHttpClient(withXhr())] }; // XMLHttpRequest

@Component({ selector: 'app-upload', template: '' })
export class Upload {
  private readonly http = inject(HttpClient);

  send(file: File): void {
    this.http
      .post('/api/upload', file, { reportUploadProgress: true, observe: 'events' })
      .subscribe((event) => console.log(event));
  }
}`,
      },
    ],
    lessons: [
      '/http-client/upload-progress',
      '/http-client/provide-http-client',
      '/scenarios/file-upload',
    ],
  },
  {
    code: 'NG02954',
    title: 'NgOptimizedImage needs width and height (or fill)',
    kind: 'runtime',
    devOnly: true,
    crashesInProduction: true,
    summary: 'An `<img ngSrc>` has no `width` and `height`, and no `fill` attribute.',
    cause:
      "`NgOptimizedImage` requires the size of every image, so the browser can reserve the space before the file arrives and the page does not jump (CLS). Development builds check it when the image starts and throw this error. Production builds skip the check and fail a moment later with `TypeError: Cannot read properties of undefined (reading 'toString')`.",
    fix: 'Add the intrinsic `width` and `height` of the image (they set the aspect ratio; CSS can still change the shown size), or use `fill` inside a parent with `position: relative` and a size.',
    cases: [
      {
        message:
          'The NgOptimizedImage directive (activated on an <img> element with the `ngSrc="/demo-data/images/desk.svg"`) has detected that these required attributes are missing: "width", "height". Including "width" and "height" attributes will prevent image-related layout shifts. To fix this, include "width" and "height" attributes on the image tag or turn on "fill" mode with the `fill` attribute.',
        broken: `@Component({
  selector: 'app-product',
  imports: [NgOptimizedImage],
  template: '<img ngSrc="/demo-data/images/desk.svg" alt="A desk" />',
})
export class Product {}`,
        fixed: `@Component({
  selector: 'app-product',
  imports: [NgOptimizedImage],
  template: '<img ngSrc="/demo-data/images/desk.svg" width="800" height="400" alt="A desk" />',
})
export class Product {}`,
        setup: `import { NgOptimizedImage } from '@angular/common';`,
      },
    ],
    lessons: ['/performance/optimized-image'],
  },
  {
    code: 'NG04002',
    title: 'Cannot match any routes',
    kind: 'runtime',
    summary: 'The router got a URL that none of the routes matches.',
    cause:
      'The router checks the routes top to bottom. When no `path` matches the URL and there is no wildcard route, the navigation fails with this error. `navigate()` and `navigateByUrl()` reject with it, and a `routerLink` click logs it. Typical causes: a typo in a path, a link that forgot to be relative (or absolute), or a page that was removed. Production builds keep the code and the URL segment, but drop the sentence.',
    fix: "Fix the link or the path. To show a page for every unknown URL, add `{ path: '**', component: NotFoundPage }` as the **last** route.",
    cases: [
      {
        message: "Cannot match any routes. URL Segment: 'shop'",
        broken: `export const routes: Routes = [{ path: 'home', component: HomePage }];

@Component({ selector: 'app-menu', template: '<button (click)="openShop()">Shop</button>' })
export class Menu {
  private readonly router = inject(Router);

  openShop(): void {
    this.router.navigateByUrl('/shop'); // no route has path 'shop'
  }
}`,
        fixed: `export const routes: Routes = [
  { path: 'home', component: HomePage },
  { path: '**', component: NotFoundPage }, // last: catches every other URL
];

@Component({ selector: 'app-menu', template: '<button (click)="openShop()">Shop</button>' })
export class Menu {
  private readonly router = inject(Router);

  openShop(): void {
    this.router.navigateByUrl('/shop'); // shows NotFoundPage
  }
}`,
        setup: `import { Router, Routes } from '@angular/router';
@Component({ selector: 'app-home', template: '' }) class HomePage {}
@Component({ selector: 'app-not-found', template: '' }) class NotFoundPage {}`,
      },
    ],
    lessons: ['/routing-basics/outlet-and-links', '/routing-basics/redirects-404'],
    related: ['NG04014'],
  },
  {
    code: 'NG04007',
    title: 'The Router was provided more than once',
    kind: 'runtime',
    devOnly: true,
    summary:
      '`RouterModule.forRoot()` was used outside the root, usually in a lazy-loaded NgModule.',
    cause:
      '`forRoot()` creates the Router and its services, so it belongs in the root module only. A lazy feature module that imports `RouterModule.forRoot()` would create a second set of router services in its own injector. In development, Angular checks for an existing Router when the module loads and throws. Production builds skip the check, so the mistake stays hidden.',
    fix: 'In lazy feature modules, import `RouterModule.forChild(routes)`. In standalone apps, use `provideRouter()` once in `app.config.ts` and export plain `Routes` from feature files.',
    cases: [
      {
        message:
          "The Router was provided more than once. This can happen if 'forRoot' is used outside of the root injector. Lazy loaded modules should use RouterModule.forChild() instead.",
        broken: `// admin.module.ts, loaded with loadChildren
@NgModule({ imports: [RouterModule.forRoot(adminRoutes)] })
export class AdminModule {}`,
        fixed: `// admin.module.ts, loaded with loadChildren
@NgModule({ imports: [RouterModule.forChild(adminRoutes)] })
export class AdminModule {}`,
        setup: `import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
declare const adminRoutes: Routes;`,
      },
    ],
    lessons: ['/lazy-loading/ngmodule-lazy'],
    related: ['NG04002'],
  },
  {
    code: 'NG04014',
    title: 'Invalid route configuration',
    kind: 'runtime',
    devOnly: true,
    summary: 'A route in the config is set up in a way that can never work.',
    cause:
      "In development, the router checks every route when it starts (and when lazy routes load). NG04014 has many messages: a path that starts with `/`, `redirectTo` together with `component`, a route with no component, children or redirect. The most common one is below: an empty-path redirect without `pathMatch`. The default `pathMatch` is `'prefix'`, and every URL starts with an empty string, so that redirect would catch every URL. Production builds skip the check.",
    fix: "Read the rest of the message: it names the route and the problem. For an empty path redirect, add `pathMatch: 'full'`.",
    cases: [
      {
        message:
          "Invalid configuration of route '{path: \"\", redirectTo: \"home\"}': please provide 'pathMatch'. The default value of 'pathMatch' is 'prefix', but often the intent is to use 'full'.",
        broken: `export const routes: Routes = [
  { path: '', redirectTo: 'home' },
  { path: 'home', component: HomePage },
];`,
        fixed: `export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomePage },
];`,
        setup: `import { Routes } from '@angular/router';
@Component({ selector: 'app-home', template: '' }) class HomePage {}`,
      },
    ],
    lessons: ['/routing-basics/redirects-404'],
    related: ['NG04016'],
  },
  {
    code: 'NG04016',
    title: 'Possible infinite redirect',
    kind: 'runtime',
    devOnly: true,
    summary: 'Redirects kept sending the router back and forth, more than 31 times.',
    cause:
      'Two (or more) routes redirect to each other with absolute URLs, so the router never reaches a page. After 31 absolute redirects, development builds throw. Production builds stop following redirects instead and match the URL as it is, often landing on the `**` page.',
    fix: 'Make every redirect chain end at a route with a component. Check redirects that point at each other, and guards or redirect functions that return the URL they came from.',
    cases: [
      {
        message: "Detected possible infinite redirect when redirecting from '/b' to '/a'.",
        broken: `export const routes: Routes = [
  { path: 'a', redirectTo: '/b' },
  { path: 'b', redirectTo: '/a' },
  { path: '**', component: NotFoundPage },
];`,
        fixed: `export const routes: Routes = [
  { path: 'a', redirectTo: '/c' },
  { path: 'b', redirectTo: '/c' },
  { path: 'c', component: CPage },
  { path: '**', component: NotFoundPage },
];`,
        setup: `import { Routes } from '@angular/router';
@Component({ selector: 'app-c', template: '' }) class CPage {}
@Component({ selector: 'app-not-found', template: '' }) class NotFoundPage {}`,
      },
    ],
    lessons: ['/routing-basics/redirects-404'],
    related: ['NG04014'],
  },
  {
    code: 'NG5002',
    title: 'Template syntax error',
    kind: 'build',
    summary:
      "The template has syntax Angular's parser can't accept. This one code covers many different mistakes.",
    cause:
      'NG5002 is the general "template parse error". The message after the code says what is wrong, so read it first. These are the cases the lessons on this site run into.',
    fix: 'Fix the syntax the message names. Each case below shows the broken template and the fixed one.',
    cases: [
      {
        label: '@for without track',
        message: '@for loop must have a "track" expression',
        broken: `@Component({
  selector: 'app-list',
  template: '@for (item of items; ) { <li>{{ item }}</li> }',
})
export class List {
  items = ['a', 'b'];
}`,
        fixed: `@Component({
  selector: 'app-list',
  template: '@for (item of items; track item) { <li>{{ item }}</li> }',
})
export class List {
  items = ['a', 'b'];
}`,
      },
      {
        label: 'Two * directives on one element',
        message:
          "Can't have multiple template bindings on one element. Use only one attribute prefixed with *",
        broken: `@Component({
  selector: 'app-list',
  imports: [NgIf, NgFor],
  template: '<li *ngFor="let item of items" *ngIf="item">{{ item }}</li>',
})
export class List {
  items = ['a', ''];
}`,
        fixed: `@Component({
  selector: 'app-list',
  template: \`
    @for (item of items; track $index) {
      @if (item) {
        <li>{{ item }}</li>
      }
    }
  \`,
})
export class List {
  items = ['a', ''];
}`,
      },
      {
        label: '@empty not right after @for',
        message: '@empty block can only be used after an @for block.',
        broken: `@Component({
  selector: 'app-list',
  template: \`
    @if (items.length) { <p>Items</p> }
    @empty { <p>None</p> }
  \`,
})
export class List {
  items: string[] = [];
}`,
        fixed: `@Component({
  selector: 'app-list',
  template: \`
    @for (item of items; track item) { <p>{{ item }}</p> }
    @empty { <p>None</p> }
  \`,
})
export class List {
  items: string[] = [];
}`,
      },
      {
        label: 'Two-way binding to a value',
        message: 'Unsupported expression in a two-way binding',
        broken: `@Component({ selector: 'app-slider', template: '' })
export class Slider {
  readonly volume = model(0);
}

@Component({
  selector: 'app-player',
  imports: [Slider],
  template: '<app-slider [(volume)]="50" />',
})
export class Player {}`,
        fixed: `@Component({ selector: 'app-slider', template: '' })
export class Slider {
  readonly volume = model(0);
}

@Component({
  selector: 'app-player',
  imports: [Slider],
  template: '<app-slider [(volume)]="volume" />',
})
export class Player {
  readonly volume = signal(50);
}`,
      },
    ],
    lessons: [
      '/control-flow/for-track',
      '/control-flow/for-context-empty',
      '/control-flow/legacy-structural',
      '/directives/custom-structural',
      '/component-communication/model-two-way',
    ],
    related: ['NG0955', 'NG8007'],
  },
  {
    code: 'NG05105',
    title: 'Animation binding without animation providers',
    kind: 'runtime',
    devOnly: true,
    summary:
      'A template uses an old `@angular/animations` trigger (`[@name]` or `(@name.done)`), but the app has no animation providers.',
    cause:
      "Bindings that start with `@` belong to the deprecated `@angular/animations` package. They only work when the app's root providers include `provideAnimationsAsync()`, `provideAnimations()` or `provideNoopAnimations()`, which replace the renderer with one that understands them. Without them, development builds throw when Angular sets up such a binding (the message says `listener` for `(@name.done)` and `property` for `[@name]`). Production builds skip the check: the element shows, but nothing animates.",
    fix: "Add `provideAnimationsAsync()` to `app.config.ts` (a route's `providers` is not enough: its animations never run). Better, move to `animate.enter` and `animate.leave`, which need no providers and no package.",
    cases: [
      {
        message: `Unexpected synthetic property @fadeIn found. Please make sure that:
  - Make sure \`provideAnimationsAsync()\`, \`provideAnimations()\` or \`provideNoopAnimations()\` call was added to a list of providers used to bootstrap an application.
  - There is a corresponding animation configuration named \`@fadeIn\` defined in the \`animations\` field of the \`@Component\` decorator (see https://angular.dev/api/core/Component#animations).`,
        broken: `@Component({
  selector: 'app-badge',
  animations: [fadeIn],
  template: '<span [@fadeIn]="state">New</span>',
})
export class Badge {
  state = 'in';
}

// app.config.ts: no animation providers
export const appConfig: ApplicationConfig = { providers: [] };`,
        fixed: `@Component({
  selector: 'app-badge',
  animations: [fadeIn],
  template: '<span [@fadeIn]="state">New</span>',
})
export class Badge {
  state = 'in';
}

export const appConfig: ApplicationConfig = { providers: [provideAnimationsAsync()] };`,
        setup: `import { animate, style, transition, trigger } from '@angular/animations';
import { ApplicationConfig } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
const fadeIn = trigger('fadeIn', [
  transition(':enter', [style({ opacity: 0 }), animate('300ms', style({ opacity: 1 }))]),
]);`,
      },
    ],
    lessons: ['/animations/legacy-animations'],
  },
  {
    code: 'NG8001',
    title: 'Unknown element',
    kind: 'build',
    summary:
      "The template uses a tag that isn't an HTML element and isn't a component this component imports.",
    cause:
      'Standalone components only know the components listed in their own `imports`. Using `<app-user-card>` without importing `UserCard` is the most common cause. A typo in the selector is the second.',
    fix: 'Add the component to the `imports` array. For a real custom element (a web component), add `CUSTOM_ELEMENTS_SCHEMA` to `schemas`.',
    cases: [
      {
        message:
          "'app-user-card' is not a known element:\n1. If 'app-user-card' is an Angular component, then verify that it is included in the '@Component.imports' of this component.\n2. If 'app-user-card' is a Web Component then add 'CUSTOM_ELEMENTS_SCHEMA' to the '@Component.schemas' of this component to suppress this message.",
        broken: `@Component({ selector: 'app-user-card', template: '<p>Card</p>' })
export class UserCard {}

@Component({
  selector: 'app-team',
  template: '<app-user-card />', // UserCard isn't imported
})
export class Team {}`,
        fixed: `@Component({ selector: 'app-user-card', template: '<p>Card</p>' })
export class UserCard {}

@Component({
  selector: 'app-team',
  imports: [UserCard],
  template: '<app-user-card />',
})
export class Team {}`,
      },
    ],
    related: ['NG8002', 'NG8004'],
    docs: `${OFFICIAL}NG8001`,
  },
  {
    code: 'NG8002',
    title: "Can't bind to an unknown property",
    kind: 'build',
    summary: "A `[property]` binding names something the element doesn't have.",
    cause:
      "Angular checks every `[name]` binding against the element's DOM properties and the inputs of the directives on it. The name is wrong, the directive that has it isn't imported, or the input has an alias.",
    fix: 'Each case below shows one cause. For HTML attributes with no DOM property, bind with `[attr.name]`.',
    cases: [
      {
        label: 'An attribute, not a property',
        message: "Can't bind to 'colspan' since it isn't a known property of 'td'.",
        broken: `@Component({
  selector: 'app-row',
  template: '<table><tr><td [colspan]="2">Total</td></tr></table>',
})
export class Row {}`,
        fixed: `@Component({
  selector: 'app-row',
  template: '<table><tr><td [attr.colspan]="2">Total</td></tr></table>',
})
export class Row {}`,
      },
      {
        label: 'The directive is not imported',
        message: "Can't bind to 'appHighlight' since it isn't a known property of 'p'.",
        broken: `@Directive({ selector: '[appHighlight]' })
export class Highlight {
  readonly appHighlight = input('');
}

@Component({
  selector: 'app-note',
  template: '<p [appHighlight]="color">Note</p>', // Highlight isn't imported
})
export class Note {
  color = 'yellow';
}`,
        fixed: `@Directive({ selector: '[appHighlight]' })
export class Highlight {
  readonly appHighlight = input('');
}

@Component({
  selector: 'app-note',
  imports: [Highlight],
  template: '<p [appHighlight]="color">Note</p>',
})
export class Note {
  color = 'yellow';
}`,
      },
      {
        label: 'Binding an aliased input by its class name',
        message:
          "Can't bind to 'imageUrl' since it isn't a known property of 'app-avatar'.\n1. If 'app-avatar' is an Angular component and it has 'imageUrl' input, then verify that it is included in the '@Component.imports' of this component.\n2. If 'app-avatar' is a Web Component then add 'CUSTOM_ELEMENTS_SCHEMA' to the '@Component.schemas' of this component to suppress this message.\n3. To allow any property add 'NO_ERRORS_SCHEMA' to the '@Component.schemas' of this component.",
        broken: `@Component({ selector: 'app-avatar', template: '' })
export class Avatar {
  readonly imageUrl = input('', { alias: 'src' });
}

@Component({
  selector: 'app-profile',
  imports: [Avatar],
  template: '<app-avatar [imageUrl]="photo" />', // the public name is 'src'
})
export class Profile {
  photo = '/me.png';
}`,
        fixed: `@Component({ selector: 'app-avatar', template: '' })
export class Avatar {
  readonly imageUrl = input('', { alias: 'src' });
}

@Component({
  selector: 'app-profile',
  imports: [Avatar],
  template: '<app-avatar [src]="photo" />',
})
export class Profile {
  photo = '/me.png';
}`,
      },
    ],
    lessons: [
      '/data-binding/attribute',
      '/directives/directive-types',
      '/directives/host-directives',
      '/component-communication/input-options',
    ],
    related: ['NG8001', 'NG8008'],
    docs: `${OFFICIAL}NG8002`,
  },
  {
    code: 'NG8003',
    title: 'No directive exported with that name',
    kind: 'build',
    summary: '`#ref="name"` asks for a directive exported as `name`, and none on the element is.',
    cause:
      'A template reference with a value, like `#tip="appTooltip"`, looks for a directive whose `exportAs` is `appTooltip`. The directive is missing its `exportAs`, uses another name, or isn\'t imported.',
    fix: "Add `exportAs: 'appTooltip'` to the directive, and import the directive.",
    cases: [
      {
        message: "No directive found with exportAs 'appTooltip'.",
        broken: `@Directive({ selector: '[appTooltip]' })
export class Tooltip {
  show(): void {}
}

@Component({
  selector: 'app-help',
  imports: [Tooltip],
  template: '<button appTooltip #tip="appTooltip" (click)="tip.show()">?</button>',
})
export class Help {}`,
        fixed: `@Directive({ selector: '[appTooltip]', exportAs: 'appTooltip' })
export class Tooltip {
  show(): void {}
}

@Component({
  selector: 'app-help',
  imports: [Tooltip],
  template: '<button appTooltip #tip="appTooltip" (click)="tip.show()">?</button>',
})
export class Help {}`,
      },
    ],
    lessons: ['/directives/export-as'],
    related: ['TS2445'],
    docs: `${OFFICIAL}NG8003`,
  },
  {
    code: 'NG8004',
    title: 'No pipe found',
    kind: 'build',
    summary: 'The template uses a pipe that this component does not import.',
    cause:
      'Built-in pipes are classes too. A standalone component must list `UpperCasePipe`, `DatePipe`, `AsyncPipe` and the rest in its `imports`, like any other dependency.',
    fix: 'Import the pipe class. The compiler message even names it.',
    cases: [
      {
        message:
          'No pipe found with name \'uppercase\'.\nTo fix this, import the "UpperCasePipe" class from "@angular/common" and add it to the "imports" array of the component.',
        broken: `@Component({
  selector: 'app-title',
  template: '<h1>{{ name | uppercase }}</h1>',
})
export class Title {
  name = 'ng mastery';
}`,
        fixed: `import { UpperCasePipe } from '@angular/common';

@Component({
  selector: 'app-title',
  imports: [UpperCasePipe],
  template: '<h1>{{ name | uppercase }}</h1>',
})
export class Title {
  name = 'ng mastery';
}`,
      },
    ],
    lessons: ['/pipes/built-in'],
    related: ['NG8001'],
  },
  {
    code: 'NG8007',
    title: 'Two-way binding on a plain input',
    kind: 'build',
    summary:
      '`[(name)]` was used on an `input()`, which can only receive values, not send them back.',
    cause:
      '`[(qty)]` means "bind `[qty]` and listen to `(qtyChange)`". A plain `input()` has no `qtyChange` output, so the two halves don\'t meet on the same target.',
    fix: 'Declare it with `model()`, which is an input and a `qtyChange` output in one.',
    cases: [
      {
        message:
          "The property and event halves of the two-way binding 'qty' are not bound to the same target.",
        broken: `@Component({ selector: 'app-stepper', template: '{{ qty() }}' })
export class Stepper {
  readonly qty = input(1);
}

@Component({
  selector: 'app-cart',
  imports: [Stepper],
  template: '<app-stepper [(qty)]="count" />',
})
export class Cart {
  count = 1;
}`,
        fixed: `@Component({ selector: 'app-stepper', template: '{{ qty() }}' })
export class Stepper {
  readonly qty = model(1);
}

@Component({
  selector: 'app-cart',
  imports: [Stepper],
  template: '<app-stepper [(qty)]="count" />',
})
export class Cart {
  count = 1;
}`,
      },
    ],
    lessons: ['/component-communication/model-two-way'],
    related: ['NG5002'],
  },
  {
    code: 'NG8008',
    title: 'Required input is missing',
    kind: 'build',
    summary: 'A component has an `input.required()` and the parent did not bind it.',
    cause:
      '`input.required()` makes the binding mandatory, and the compiler checks every place the component is used.',
    fix: "Bind the input, or make it optional with a default value: `input('')`.",
    cases: [
      {
        message: "Required input 'name' from component Greeting must be specified.",
        broken: `@Component({ selector: 'app-greeting', template: 'Hi {{ name() }}' })
export class Greeting {
  readonly name = input.required<string>();
}

@Component({
  selector: 'app-home',
  imports: [Greeting],
  template: '<app-greeting />',
})
export class Home {}`,
        fixed: `@Component({ selector: 'app-greeting', template: 'Hi {{ name() }}' })
export class Greeting {
  readonly name = input.required<string>();
}

@Component({
  selector: 'app-home',
  imports: [Greeting],
  template: '<app-greeting name="Naruto" />',
})
export class Home {}`,
      },
    ],
    lessons: ['/component-communication/input-options', '/architecture/reusable-components'],
    related: ['NG8118', 'NG0950'],
  },
  {
    code: 'NG8011',
    title: 'Control flow block blocks content projection',
    kind: 'warning',
    summary:
      'An `@if` or `@for` meant for a named slot has more than one root node, so it lands in the default slot.',
    cause:
      "A projected `@if` is matched to a slot by its single root element. With two or more root nodes Angular can't pick one, so the whole block goes to the default `<ng-content />`.",
    fix: 'Wrap the block\'s content in one `<ng-container ngProjectAs="…">`.',
    cases: [
      {
        message:
          'Node matches the "[panel-title]" slot of the "Panel" component, but will not be projected into the specific slot because the surrounding @if has more than one node at its root. To project the node in the right slot, you can:\n\n1. Wrap the content of the @if block in an <ng-container ngProjectAs="[panel-title]"> to explicitly target the "[panel-title]" slot. Use this when all nodes in the block should be projected into the same slot.\n2. Split the content of the @if block across multiple @if blocks such that each one only has a single projectable node at its root. Use this when nodes in the block target different slots.\n3. Remove all content from the @if block, except for the node being projected.\n\nThis check can be disabled using the `extendedDiagnostics.checks.controlFlowPreventingContentProjection = "suppress" compiler option.`.',
        broken: `@Component({
  selector: 'app-panel',
  template: '<header><ng-content select="[panel-title]" /></header><ng-content />',
})
export class Panel {}

@Component({
  selector: 'app-page',
  imports: [Panel],
  template: \`
    <app-panel>
      @if (show) {
        <h3 panel-title>Title</h3>
        <span panel-title>New</span>
      }
    </app-panel>
  \`,
})
export class Page {
  show = true;
}`,
        fixed: `@Component({
  selector: 'app-panel',
  template: '<header><ng-content select="[panel-title]" /></header><ng-content />',
})
export class Panel {}

@Component({
  selector: 'app-page',
  imports: [Panel],
  template: \`
    <app-panel>
      @if (show) {
        <ng-container ngProjectAs="[panel-title]">
          <h3>Title</h3>
          <span>New</span>
        </ng-container>
      }
    </app-panel>
  \`,
})
export class Page {
  show = true;
}`,
      },
    ],
    lessons: ['/content-projection/ng-project-as'],
    docs: `${OFFICIAL}NG8011`,
  },
  {
    code: 'NG8015',
    title: 'Assigning to a @let',
    kind: 'build',
    summary: 'A template tried to change a `@let` variable.',
    cause:
      '`@let` declares a read-only name for an expression. It is recalculated on every refresh, so assigning to it would be lost anyway.',
    fix: 'Change the source of the value instead: the signal or property the `@let` reads.',
    cases: [
      {
        message: "Cannot assign to @let declaration 'total'.",
        broken: `@Component({
  selector: 'app-cart',
  template: \`
    @let total = price() * qty();
    <button (click)="total = 0">Clear</button>
  \`,
})
export class Cart {
  readonly price = signal(100);
  readonly qty = signal(2);
}`,
        fixed: `@Component({
  selector: 'app-cart',
  template: \`
    @let total = price() * qty();
    <p>{{ total }}</p>
    <button (click)="qty.set(0)">Clear</button>
  \`,
})
export class Cart {
  readonly price = signal(100);
  readonly qty = signal(2);
}`,
      },
    ],
    lessons: ['/control-flow/let'],
    related: ['NG8016', 'NG8017', 'NG8112'],
  },
  {
    code: 'NG8016',
    title: '@let read before it is declared',
    kind: 'build',
    summary: 'A template used a `@let` name on a line above its declaration.',
    cause:
      'A `@let` exists from its own line downwards, in the same block and the blocks inside it.',
    fix: 'Move the `@let` above the first line that reads it.',
    cases: [
      {
        message: "Cannot read @let declaration 'total' before it has been defined.",
        broken: `@Component({
  selector: 'app-cart',
  template: \`
    <p>{{ total }}</p>
    @let total = price() * qty();
  \`,
})
export class Cart {
  readonly price = signal(100);
  readonly qty = signal(2);
}`,
        fixed: `@Component({
  selector: 'app-cart',
  template: \`
    @let total = price() * qty();
    <p>{{ total }}</p>
  \`,
})
export class Cart {
  readonly price = signal(100);
  readonly qty = signal(2);
}`,
      },
    ],
    lessons: ['/control-flow/let'],
    related: ['NG8015', 'NG8017'],
  },
  {
    code: 'NG8017',
    title: '@let name already used',
    kind: 'build',
    summary: 'A `@let` has the same name as another variable in the same template scope.',
    cause:
      "Template variables, `@let` declarations and `#references` share one namespace per block, so two of them can't have the same name.",
    fix: 'Rename one of them.',
    cases: [
      {
        message:
          "Cannot declare @let called 'query' as there is another symbol in the template with the same name.",
        broken: `@Component({
  selector: 'app-search',
  template: \`
    <input #query />
    @let query = term().trim();
    <p>{{ query }}</p>
  \`,
})
export class Search {
  readonly term = signal('');
}`,
        fixed: `@Component({
  selector: 'app-search',
  template: \`
    <input #box />
    @let query = term().trim();
    <p>{{ query }}</p>
  \`,
})
export class Search {
  readonly term = signal('');
}`,
      },
    ],
    lessons: ['/control-flow/let'],
    related: ['NG8015', 'NG8016'],
  },
  {
    code: 'NG8019',
    title: '@defer trigger with no target needs a @placeholder',
    kind: 'build',
    summary:
      '`on viewport`, `on interaction` or `on hover` has no target, and the `@defer` block has no `@placeholder` for it to watch.',
    cause:
      'Without a target in brackets, these triggers watch the `@placeholder` element: it is what scrolls into view, gets clicked or hovered. A block without a `@placeholder` renders nothing before the trigger, so there is nothing to watch.',
    fix: 'Add a `@placeholder` with one root element, or give the trigger a target: a template reference variable on an element outside the block, like `on viewport(footer)`.',
    cases: [
      {
        message:
          'Trigger with no target can only be placed on an @defer that has a @placeholder block',
        broken: `@Component({
  selector: 'app-post',
  imports: [Comments],
  template: \`
    @defer (on viewport) {
      <app-comments />
    }
  \`,
})
export class Post {}`,
        fixed: `@Component({
  selector: 'app-post',
  imports: [Comments],
  template: \`
    @defer (on viewport) {
      <app-comments />
    } @placeholder {
      <p>Comments</p>
    }
  \`,
})
export class Post {}`,
        setup: `@Component({ selector: 'app-comments', template: '<p>24 comments</p>' })
class Comments {}`,
      },
    ],
    lessons: ['/deferrable-views/triggers'],
    related: ['NG8020'],
  },
  {
    code: 'NG8020',
    title: '@defer trigger watches a @placeholder with more than one root element',
    kind: 'build',
    summary:
      'A trigger with no target watches the `@placeholder`, but the placeholder has several root elements, so Angular cannot pick one.',
    cause:
      '`on viewport`, `on interaction` and `on hover` with no target attach to the single root element of the `@placeholder`. Two or more elements side by side (or text next to an element) leave it ambiguous.',
    fix: 'Wrap the placeholder content in one element, or give the trigger a target outside the block.',
    cases: [
      {
        message:
          'Trigger with no target can only be placed on an @defer that has a @placeholder block with exactly one root element node',
        broken: `@Component({
  selector: 'app-post',
  imports: [Comments],
  template: \`
    @defer (on viewport) {
      <app-comments />
    } @placeholder {
      <h3>Comments</h3>
      <p>Scroll down to load them.</p>
    }
  \`,
})
export class Post {}`,
        fixed: `@Component({
  selector: 'app-post',
  imports: [Comments],
  template: \`
    @defer (on viewport) {
      <app-comments />
    } @placeholder {
      <div>
        <h3>Comments</h3>
        <p>Scroll down to load them.</p>
      </div>
    }
  \`,
})
export class Post {}`,
        setup: `@Component({ selector: 'app-comments', template: '<p>24 comments</p>' })
class Comments {}`,
      },
    ],
    lessons: ['/deferrable-views/triggers'],
    related: ['NG8019'],
  },
  {
    code: 'NG8021',
    title: '@defer trigger misconfiguration',
    kind: 'warning',
    summary:
      'A `@defer` block has triggers that do nothing: a prefetch identical to the main trigger, a prefetch next to `on immediate`, or extra triggers next to `on immediate`.',
    cause:
      'Prefetching is only useful when it starts the download earlier than the main trigger. `prefetch on idle` next to `on idle` downloads at the same moment, and `on immediate` already loads right after the first render, so anything else in the block adds nothing.',
    fix: 'Remove the pointless trigger, or pick a later main trigger: `on interaction; prefetch on idle` downloads while the browser is idle and renders on the click.',
    cases: [
      {
        message:
          "The Prefetch 'idle' is not scheduled before the main 'idle', so it won't run prior to rendering. Lower the prefetch timing or remove it.",
        broken: `@Component({
  selector: 'app-post',
  imports: [Comments],
  template: \`
    @defer (on idle; prefetch on idle) {
      <app-comments />
    }
  \`,
})
export class Post {}`,
        fixed: `@Component({
  selector: 'app-post',
  imports: [Comments],
  template: \`
    @defer (on interaction; prefetch on idle) {
      <app-comments />
    } @placeholder {
      <button type="button">Show comments</button>
    }
  \`,
})
export class Post {}`,
        setup: `@Component({ selector: 'app-comments', template: '<p>24 comments</p>' })
class Comments {}`,
      },
    ],
    lessons: ['/deferrable-views/prefetch'],
    docs: `${EXTENDED}NG8021`,
  },
  {
    code: 'NG8103',
    title: 'Missing control flow directive',
    kind: 'warning',
    summary:
      'The template uses `*ngIf`, `*ngFor` or `*ngSwitchCase` without importing the directive.',
    cause:
      'The old structural directives come from `@angular/common` and must be imported. Without the import, the `*ngIf` is ignored: the element always shows.',
    fix: 'Switch to the built-in `@if`, `@for` and `@switch`, which need no import. Or import `NgIf` and friends.',
    cases: [
      {
        message:
          "The `*ngIf` directive was used in the template, but neither the `NgIf` directive nor the `CommonModule` was imported. Use Angular's built-in control flow @if or make sure that either the `NgIf` directive or the `CommonModule` is included in the `@Component.imports` array of this component.",
        broken: `@Component({
  selector: 'app-alert',
  template: '<p *ngIf="show">Saved</p>',
})
export class Alert {
  show = false;
}`,
        fixed: `@Component({
  selector: 'app-alert',
  template: '@if (show) { <p>Saved</p> }',
})
export class Alert {
  show = false;
}`,
      },
    ],
    lessons: ['/control-flow/legacy-structural'],
    related: ['NG8116'],
    docs: `${EXTENDED}NG8103`,
  },
  {
    code: 'NG8109',
    title: 'Signal not called in the template',
    kind: 'warning',
    summary:
      'The template uses a signal without `()`, so it reads the signal function, not its value.',
    cause:
      'A signal is a function. `{{ count }}` shows the function itself (in development the screen shows `[Signal: 3]`), and `@if (count)` is always true, because a function is truthy.',
    fix: 'Call it: `{{ count() }}`.',
    cases: [
      {
        message: 'count is a function and should be invoked: count()}.',
        broken: `@Component({
  selector: 'app-counter',
  template: '<p>{{ count }} likes</p>',
})
export class Counter {
  readonly count = signal(3);
}`,
        fixed: `@Component({
  selector: 'app-counter',
  template: '<p>{{ count() }} likes</p>',
})
export class Counter {
  readonly count = signal(3);
}`,
      },
    ],
    lessons: ['/signals-basics/signals-in-templates', '/control-flow/if-else'],
    related: ['NG8117', 'TS2774'],
    docs: `${EXTENDED}NG8109`,
  },
  {
    code: 'NG8110',
    title: 'output() outside a component or directive',
    kind: 'build',
    summary: '`output()` was declared in a class that is not a component or directive.',
    cause:
      'Outputs are part of a component or directive. A plain class, a service or a base class without a decorator has nowhere to emit to.',
    fix: 'Declare the output in the component or directive itself. A shared base class needs `@Directive()`.',
    cases: [
      {
        message:
          'Unsupported call to the output function. This function can only be used as the initializer of a property on a @Component or @Directive class.',
        broken: `export class BaseForm {
  readonly saved = output<void>();
}

@Component({ selector: 'app-profile-form', template: '' })
export class ProfileForm extends BaseForm {}`,
        fixed: `@Directive()
export class BaseForm {
  readonly saved = output<void>();
}

@Component({ selector: 'app-profile-form', template: '' })
export class ProfileForm extends BaseForm {}`,
      },
    ],
    lessons: ['/component-communication/input-output'],
  },
  {
    code: 'NG8112',
    title: 'Unused @let',
    kind: 'warning',
    summary: 'A `@let` is declared and never read.',
    cause: 'The expression still runs on every refresh of the view, for nothing.',
    fix: 'Delete it, or use it.',
    cases: [
      {
        message: '@let total is declared but its value is never read.',
        broken: `@Component({
  selector: 'app-cart',
  template: \`
    @let total = price() * qty();
    <p>{{ price() * qty() }}</p>
  \`,
})
export class Cart {
  readonly price = signal(100);
  readonly qty = signal(2);
}`,
        fixed: `@Component({
  selector: 'app-cart',
  template: \`
    @let total = price() * qty();
    <p>{{ total }}</p>
  \`,
})
export class Cart {
  readonly price = signal(100);
  readonly qty = signal(2);
}`,
      },
    ],
    lessons: ['/control-flow/let'],
    related: ['NG8015'],
    docs: `${EXTENDED}NG8112`,
  },
  {
    code: 'NG8116',
    title: 'Missing structural directive',
    kind: 'warning',
    summary: "A custom `*directive` is used but not imported, so it doesn't run.",
    cause:
      'The `*` turns the element into an `<ng-template>`. With no directive to render it, the template is never shown, so the element silently disappears.',
    fix: "Import the directive in the component's `imports`.",
    cases: [
      {
        message:
          'A structural directive `appHasRole` was used in the template without a corresponding import in the component. Make sure that the directive is included in the `@Component.imports` array of this component.',
        broken: `@Directive({ selector: '[appHasRole]' })
export class HasRole {
  readonly appHasRole = input('');
}

@Component({
  selector: 'app-toolbar',
  template: '<button *appHasRole="role">Delete</button>',
})
export class Toolbar {
  role = 'admin';
}`,
        fixed: `@Directive({ selector: '[appHasRole]' })
export class HasRole {
  readonly appHasRole = input('');
}

@Component({
  selector: 'app-toolbar',
  imports: [HasRole],
  template: '<button *appHasRole="role">Delete</button>',
})
export class Toolbar {
  role = 'admin';
}`,
      },
    ],
    lessons: ['/directives/custom-structural', '/directives/directive-types'],
    related: ['NG8103', 'NG8002'],
    docs: `${EXTENDED}NG8116`,
  },
  {
    code: 'NG8117',
    title: 'Function in interpolation not called',
    kind: 'warning',
    retiredIn: '22.3',
    summary: 'A method or signal is used in `{{ }}` without `()`.',
    cause:
      'Without the call, the interpolation shows the function itself instead of its result.\n\nAngular 22.3 retired this check (with its faster compiler, it no longer reports NG8117), so the mistake now shows up only on the screen. A signal read without `()` is still reported as NG8109.',
    fix: 'Call it: `{{ fullName() }}`.',
    cases: [
      {
        message: 'Function in text interpolation should be invoked: fullName().',
        broken: `@Component({
  selector: 'app-user',
  template: '<p>{{ fullName }}</p>',
})
export class User {
  first = 'Naruto';
  last = 'Rao';

  fullName(): string {
    return this.first + ' ' + this.last;
  }
}`,
        fixed: `@Component({
  selector: 'app-user',
  template: '<p>{{ fullName() }}</p>',
})
export class User {
  first = 'Naruto';
  last = 'Rao';

  fullName(): string {
    return this.first + ' ' + this.last;
  }
}`,
      },
    ],
    lessons: ['/signals-basics/signals-in-templates'],
    related: ['NG8109'],
    docs: `${EXTENDED}NG8117`,
  },
  {
    code: 'NG8118',
    title: 'Required input read in the constructor',
    kind: 'build',
    summary:
      'A required input is read in the constructor or a field initializer, before Angular can set it.',
    cause:
      'Angular sets inputs after the class is created. The compiler sees the direct read and stops the build. Reading through a helper method hides it from the compiler and fails at runtime instead (NG0950).\n\nThe same check covers `viewChild.required()` and `contentChild.required()` read in the constructor, before the view exists.',
    fix: 'Use `computed()` to derive values from inputs, or read them in `ngOnInit`.',
    cases: [
      {
        message: '`name` is a required `input` and does not have a value in this context.',
        broken: `@Component({ selector: 'app-greeting', template: '{{ greeting }}' })
export class Greeting {
  readonly name = input.required<string>();
  protected readonly greeting = 'Hi ' + this.name();
}`,
        fixed: `@Component({ selector: 'app-greeting', template: '{{ greeting() }}' })
export class Greeting {
  readonly name = input.required<string>();
  protected readonly greeting = computed(() => 'Hi ' + this.name());
}`,
      },
    ],
    lessons: ['/component-communication/input-options'],
    related: ['NG0950', 'NG0951', 'NG8008'],
  },
  {
    code: 'NG8119',
    title: 'Number bound to a CSS length without a unit',
    kind: 'warning',
    summary: 'A plain number is bound to a CSS length like `[style.height]`, with no unit.',
    cause:
      'CSS lengths need a unit, so the browser ignores `height: 200`. Since Angular 22.3 the compiler warns about it when `strictTemplates` is on. It only checks number literals: `0` and properties without units, like `opacity`, are fine, and a value from a field is not checked.',
    fix: 'Put the unit in the binding, `[style.height.px]="200"`, or in the value, `[style.height]="\'200px\'"`.',
    cases: [
      {
        message:
          'Binding a number to the CSS property \'height\' will have no effect. CSS requires units for length values. For example, use [style.height.px]="200" or [style.height]="\'200px\'" instead.',
        broken: `@Component({
  selector: 'app-banner',
  template: '<div [style.height]="200">Ichiraku Ramen</div>',
})
export class Banner {}`,
        fixed: `@Component({
  selector: 'app-banner',
  template: '<div [style.height.px]="200">Ichiraku Ramen</div>',
})
export class Banner {}`,
      },
    ],
    lessons: ['/data-binding/class-style'],
    related: ['NG8117'],
  },
  {
    code: 'TS2305',
    title: 'ComponentFactoryResolver no longer exists',
    kind: 'build',
    summary:
      'Code imports something `@angular/core` no longer exports, most often `ComponentFactoryResolver`.',
    cause:
      'TS2305 is TypeScript\'s "module has no exported member". In Angular 22 it usually means an API was removed. `ComponentFactoryResolver` was the pre-Ivy way to create components from code.',
    fix: 'Pass the component class straight to `viewContainerRef.createComponent()`.',
    cases: [
      {
        message: "Module '\"@angular/core\"' has no exported member 'ComponentFactoryResolver'.",
        broken: `import { ComponentFactoryResolver } from '@angular/core';

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly resolver = inject(ComponentFactoryResolver);
}`,
        fixed: `@Component({ selector: 'app-toast', template: 'Saved' })
export class Toast {}

@Component({ selector: 'app-host', template: '<ng-container #slot />' })
export class Host {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });

  show(): void {
    this.slot().createComponent(Toast);
  }
}`,
      },
    ],
    lessons: ['/dynamic-components/create-component'],
  },
  {
    code: 'TS2322',
    title: 'Type is not assignable',
    kind: 'build',
    summary:
      "A value's type doesn't fit where it is used. In Angular code it often means a missing `@switch` case or environment providers in a component.",
    cause:
      'TS2322 is TypeScript\'s "type is not assignable". The two Angular cases below:\n\n- **`@default never;`** asks TypeScript to prove every value of a union was handled. A value left over is not assignable to `never`.\n- **`provideHttpClient()`, `provideRouter()` and other `provideX()` functions** return `EnvironmentProviders`, which only the app or a route can take. A component\'s `providers` array expects `Provider`.',
    fix: "Add the missing `@case`, keeping the switch on a variable (save the signal with `@let`) so TypeScript can narrow it. Move `provideX()` calls to `app.config.ts` or to a route's `providers`.",
    cases: [
      {
        label: '@switch is missing a case',
        message: "Type '\"cancelled\"' is not assignable to type 'never'.",
        broken: `type Status = 'placed' | 'delivered' | 'cancelled';

@Component({
  selector: 'app-order',
  template: \`
    @let current = status();
    @switch (current) {
      @case ('placed') { <p>Placed</p> }
      @case ('delivered') { <p>Delivered</p> }
      @default never;
    }
  \`,
})
export class Order {
  readonly status = signal<Status>('placed');
}`,
        fixed: `type Status = 'placed' | 'delivered' | 'cancelled';

@Component({
  selector: 'app-order',
  template: \`
    @let current = status();
    @switch (current) {
      @case ('placed') { <p>Placed</p> }
      @case ('delivered') { <p>Delivered</p> }
      @case ('cancelled') { <p>Cancelled</p> }
      @default never;
    }
  \`,
})
export class Order {
  readonly status = signal<Status>('placed');
}`,
      },
      {
        label: 'Environment providers in a component',
        message: "Type 'EnvironmentProviders' is not assignable to type 'Provider'.",
        broken: `import { provideHttpClient } from '@angular/common/http';

@Component({
  selector: 'app-orders',
  providers: [provideHttpClient()], // only the app or a route can take these
  template: '',
})
export class Orders {}`,
        fixed: `import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient()],
};`,
      },
      {
        label: 'Map.get() can return undefined',
        message:
          "Type 'number | undefined' is not assignable to type 'number'.\n  Type 'undefined' is not assignable to type 'number'.",
        broken: `const bowls = new Map<string, number>([['Naruto', 3]]);
export const count: number = bowls.get('Naruto');`,
        fixed: `const bowls = new Map<string, number>([['Naruto', 3]]);
export const count: number = bowls.get('Naruto') ?? 0;`,
      },
    ],
    lessons: [
      '/control-flow/switch',
      '/advanced-di/provide-functions',
      '/architecture/code-quality',
    ],
  },
  {
    code: 'TS2339',
    title: 'Property does not exist',
    kind: 'build',
    summary: 'Code uses a property or method that the type does not have.',
    cause:
      'TS2339 is TypeScript\'s "property does not exist". Five cases come up often in Angular:\n\n- **A typo in a `host` binding.** The strings in `host` are type-checked like a template, so a misspelled method name fails the build.\n- **`next()` on an Observable.** A service that keeps a private `Subject` and shares it with `asObservable()` hands out a plain `Observable`, which has no `next()`. That is the whole point: only the service can send values.\n- **`set()` on a read-only signal.** `asReadonly()` and `computed()` return a `Signal`, which has no `set()` or `update()`. Again on purpose: only the owner changes it.\n- **RxJS `map` on a stream of arrays.** `http.get<User[]>()` emits one value, the whole array, so `map((user) => user.name)` receives `User[]`, which has no `name`.\n- **`map` where `switchMap` belongs.** `map((id) => http.get<User>(…))` emits `Observable<User>` objects, not users, so the next operator sees an Observable.',
    fix: 'Fix the name. For `asObservable()`, add a method to the service (like `notify()`) that calls `next()` on its private Subject, and call that. A read-only signal works the same way: add a method (like `clear()`) that sets the private writable signal. For a stream of arrays, use `Array.map` inside RxJS `map`: `map((users) => users.map((user) => user.name))`. When each value starts a request, use `switchMap` instead of `map`.',
    cases: [
      {
        label: 'Typo in a host binding',
        message: "Property 'opne' does not exist on type 'Dropdown'.",
        broken: `@Directive({
  selector: '[appDropdown]',
  host: { '(click)': 'opne()' },
})
export class Dropdown {
  open(): void {}
}`,
        fixed: `@Directive({
  selector: '[appDropdown]',
  host: { '(click)': 'open()' },
})
export class Dropdown {
  open(): void {}
}`,
      },
      {
        label: 'next() on asObservable()',
        message: "Property 'next' does not exist on type 'Observable<string>'.",
        broken: `import { Subject } from 'rxjs';

@Service()
export class NotificationBus {
  private readonly events = new Subject<string>();
  readonly events$ = this.events.asObservable();
}

@Component({ selector: 'app-save', template: '<button (click)="save()">Save</button>' })
export class Save {
  private readonly bus = inject(NotificationBus);

  save(): void {
    this.bus.events$.next('Saved');
  }
}`,
        fixed: `import { Subject } from 'rxjs';

@Service()
export class NotificationBus {
  private readonly events = new Subject<string>();
  readonly events$ = this.events.asObservable();

  notify(message: string): void {
    this.events.next(message);
  }
}

@Component({ selector: 'app-save', template: '<button (click)="save()">Save</button>' })
export class Save {
  private readonly bus = inject(NotificationBus);

  save(): void {
    this.bus.notify('Saved');
  }
}`,
      },
      {
        label: 'set() on a read-only signal',
        message: "Property 'set' does not exist on type 'Signal<string[]>'.",
        broken: `@Service()
export class CartStore {
  private readonly _items = signal<string[]>([]);
  readonly items = this._items.asReadonly();
}

@Component({ selector: 'app-cart', template: '<button (click)="clear()">Clear</button>' })
export class Cart {
  private readonly store = inject(CartStore);

  clear(): void {
    this.store.items.set([]);
  }
}`,
        fixed: `@Service()
export class CartStore {
  private readonly _items = signal<string[]>([]);
  readonly items = this._items.asReadonly();

  clear(): void {
    this._items.set([]);
  }
}

@Component({ selector: 'app-cart', template: '<button (click)="clear()">Clear</button>' })
export class Cart {
  private readonly store = inject(CartStore);

  clear(): void {
    this.store.clear();
  }
}`,
      },
      {
        label: 'RxJS map on a stream of arrays',
        message: "Property 'name' does not exist on type 'User[]'.",
        broken: `import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

interface User {
  name: string;
}

@Service()
export class UserApi {
  private readonly http = inject(HttpClient);

  readonly names$ = this.http.get<User[]>('/api/users').pipe(map((user) => user.name));
}`,
        fixed: `import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

interface User {
  name: string;
}

@Service()
export class UserApi {
  private readonly http = inject(HttpClient);

  readonly names$ = this.http
    .get<User[]>('/api/users')
    .pipe(map((users) => users.map((user) => user.name)));
}`,
      },
      {
        label: 'map instead of switchMap',
        message: "Property 'name' does not exist on type 'Observable<User>'.",
        broken: `import { HttpClient } from '@angular/common/http';
import { Subject, map } from 'rxjs';

interface User {
  name: string;
}

@Service()
export class UserPage {
  private readonly http = inject(HttpClient);
  private readonly ids = new Subject<number>();

  readonly name$ = this.ids.pipe(
    map((id) => this.http.get<User>(\`/api/users/\${id}\`)),
    map((user) => user.name),
  );
}`,
        fixed: `import { HttpClient } from '@angular/common/http';
import { Subject, map, switchMap } from 'rxjs';

interface User {
  name: string;
}

@Service()
export class UserPage {
  private readonly http = inject(HttpClient);
  private readonly ids = new Subject<number>();

  readonly name$ = this.ids.pipe(
    switchMap((id) => this.http.get<User>(\`/api/users/\${id}\`)),
    map((user) => user.name),
  );
}`,
      },
    ],
    lessons: [
      '/directives/host-listeners',
      '/rxjs-subjects/subject',
      '/rxjs-basic-operators/map-filter',
      '/rxjs-flattening/why-flatten',
      '/advanced-signals/readonly',
    ],
  },
  {
    code: 'TS2420',
    title: 'Lifecycle hook name misspelled',
    kind: 'build',
    summary: 'A class says `implements OnInit` but has no correctly spelled `ngOnInit` method.',
    cause:
      'Angular calls hooks by name, with or without the interface. The interface is what catches a typo: without it, `ngOnint` simply never runs.',
    fix: 'Fix the method name. Keep the `implements` clause; the lint rule `use-lifecycle-interface` reminds you.',
    cases: [
      {
        message:
          "Class 'Feed' incorrectly implements interface 'OnInit'.\n  Property 'ngOnInit' is missing in type 'Feed' but required in type 'OnInit'.",
        broken: `@Component({ selector: 'app-feed', template: '' })
export class Feed implements OnInit {
  ngOnint(): void {
    console.log('loading');
  }
}`,
        fixed: `@Component({ selector: 'app-feed', template: '' })
export class Feed implements OnInit {
  ngOnInit(): void {
    console.log('loading');
  }
}`,
      },
    ],
    lessons: ['/lifecycle-hooks/visualizer'],
  },
  {
    code: 'TS2445',
    title: 'Protected member used from another template',
    kind: 'build',
    summary:
      'A template calls a `protected` member of another component or directive through a `#reference`.',
    cause:
      "Templates are type-checked as part of their own class. `protected` members are visible in that class's own template, but not from another component's template.",
    fix: 'Make the member public (no modifier) if other templates should use it.',
    cases: [
      {
        message:
          "Property 'show' is protected and only accessible within class 'Tooltip' and its subclasses.",
        broken: `@Directive({ selector: '[appTooltip]', exportAs: 'appTooltip' })
export class Tooltip {
  protected show(): void {}
}

@Component({
  selector: 'app-help',
  imports: [Tooltip],
  template: '<button appTooltip #tip="appTooltip" (click)="tip.show()">?</button>',
})
export class Help {}`,
        fixed: `@Directive({ selector: '[appTooltip]', exportAs: 'appTooltip' })
export class Tooltip {
  show(): void {}
}

@Component({
  selector: 'app-help',
  imports: [Tooltip],
  template: '<button appTooltip #tip="appTooltip" (click)="tip.show()">?</button>',
})
export class Help {}`,
      },
    ],
    lessons: ['/directives/export-as'],
    related: ['NG8003'],
  },
  {
    code: 'TS2449',
    title: 'Class used before its declaration',
    kind: 'build',
    summary: 'Code refers to a class above the line where the class is declared.',
    cause:
      "A class only exists once the line that declares it has run. A provider array, or anything else evaluated when the file loads, can't use a class declared further down: at runtime it would throw a `ReferenceError`, so TypeScript stops the build.",
    fix: 'Move the class above the code that uses it, or wrap the reference in `forwardRef(() => TheClass)`, which Angular resolves later.',
    cases: [
      {
        message: "Class 'UpperFormatter' used before its declaration.",
        broken: `export abstract class Formatter {
  abstract format(text: string): string;
}

export const FORMATTER_PROVIDERS = [{ provide: Formatter, useClass: UpperFormatter }];

export class UpperFormatter extends Formatter {
  format(text: string): string {
    return text.toUpperCase();
  }
}`,
        fixed: `export abstract class Formatter {
  abstract format(text: string): string;
}

export const FORMATTER_PROVIDERS = [
  { provide: Formatter, useClass: forwardRef(() => UpperFormatter) },
];

export class UpperFormatter extends Formatter {
  format(text: string): string {
    return text.toUpperCase();
  }
}`,
      },
    ],
    lessons: ['/advanced-di/provider-types'],
  },
  {
    code: 'TS2554',
    title: 'Wrong number of arguments',
    kind: 'build',
    summary: 'A function or constructor is called with fewer, or more, arguments than it takes.',
    cause:
      'TS2554 is TypeScript\'s "Expected 1 arguments, but got 0". In Angular code it shows up most with RxJS:\n\n- **`new BehaviorSubject()`** needs its starting value: a BehaviorSubject always has a current value, even before the first `next()`.\n- **`next()` on a `Subject<string>`** needs the value to send.',
    fix: 'Pass the missing argument: a starting value for a BehaviorSubject (`[]`, `null`, or a real default). For a Subject that only says "something happened", type it `Subject<void>`, and then `next()` with no argument is fine.',
    cases: [
      {
        label: 'BehaviorSubject without a starting value',
        message: 'Expected 1 arguments, but got 0.',
        broken: `import { BehaviorSubject } from 'rxjs';

@Service()
export class CartStore {
  private readonly items = new BehaviorSubject<string[]>();
  readonly items$ = this.items.asObservable();
}`,
        fixed: `import { BehaviorSubject } from 'rxjs';

@Service()
export class CartStore {
  private readonly items = new BehaviorSubject<string[]>([]);
  readonly items$ = this.items.asObservable();
}`,
      },
      {
        label: 'next() with no value',
        message: 'Expected 1 arguments, but got 0.',
        broken: `import { Subject } from 'rxjs';

@Service()
export class Refresher {
  private readonly refresh = new Subject<string>();
  readonly refresh$ = this.refresh.asObservable();

  refreshAll(): void {
    this.refresh.next();
  }
}`,
        fixed: `import { Subject } from 'rxjs';

@Service()
export class Refresher {
  private readonly refresh = new Subject<void>();
  readonly refresh$ = this.refresh.asObservable();

  refreshAll(): void {
    this.refresh.next();
  }
}`,
      },
    ],
    lessons: ['/rxjs-subjects/behavior-subject', '/rxjs-subjects/subject'],
  },
  {
    code: 'TS2693',
    title: 'An interface used as a DI token',
    kind: 'build',
    summary: '`inject()` or a provider uses an interface, which only exists for the compiler.',
    cause:
      'Interfaces and type aliases disappear when TypeScript compiles to JavaScript, so at runtime there is nothing for the injector to look up. TS2693 says the name "only refers to a type, but is being used as a value".',
    fix: 'Create an `InjectionToken<AppConfig>` and inject that, or turn the interface into an abstract class, which does exist at runtime.',
    cases: [
      {
        message: "'AppConfig' only refers to a type, but is being used as a value here.",
        broken: `interface AppConfig {
  apiUrl: string;
}

@Component({ selector: 'app-home', template: '' })
export class Home {
  private readonly config = inject(AppConfig);
}`,
        fixed: `interface AppConfig {
  apiUrl: string;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG');

@Component({ selector: 'app-home', template: '' })
export class Home {
  private readonly config = inject(APP_CONFIG, { optional: true });
}`,
      },
    ],
    lessons: ['/advanced-di/injection-token'],
  },
  {
    code: 'TS2729',
    title: 'Constructor parameter used in a field',
    kind: 'build',
    summary: 'A field initializer reads a dependency that the constructor has not assigned yet.',
    cause:
      "Field initializers run before the constructor assigns its parameter properties. So with constructor injection, a field like `users = this.store.users` reads `store` while it is still `undefined`.\n\nInside an arrow function, like `computed(() => this.store.users())`, TypeScript doesn't complain: the function runs later, after the constructor.",
    fix: 'Inject with `inject()` in a field above it. Fields run top to bottom, so the dependency is ready.',
    cases: [
      {
        message: "Property 'store' is used before its initialization.",
        broken: `@Component({ selector: 'app-users', template: '{{ users().length }}' })
export class Users {
  protected readonly users = this.store.users; // store isn't assigned yet

  constructor(private readonly store: UserStore) {}
}`,
        fixed: `@Component({ selector: 'app-users', template: '{{ users().length }}' })
export class Users {
  private readonly store = inject(UserStore);
  protected readonly users = this.store.users;
}`,
        setup: `@Service()
class UserStore {
  readonly users = signal<string[]>([]);
}`,
      },
    ],
    lessons: ['/services-di/inject-vs-constructor'],
    related: ['NG2028'],
  },
  {
    code: 'TS2769',
    title: 'static option on a signal query',
    kind: 'build',
    summary: "`{ static: true }` was passed to `viewChild()`, which doesn't have that option.",
    cause:
      'TS2769 is TypeScript\'s "no overload matches this call". `static` exists only on the old `@ViewChild()` decorator. Signal queries don\'t need it: they look for the element every time they are read.',
    fix: 'Remove the option.',
    cases: [
      {
        message:
          "No overload matches this call.\n  Overload 1 of 2, '(locator: string | ProviderToken<unknown>, opts: { read: ProviderToken<unknown>; debugName?: string | undefined; }): Signal<unknown>', gave the following error.\n    Object literal may only specify known properties, and 'static' does not exist in type '{ read: ProviderToken<unknown>; debugName?: string | undefined; }'.\n  Overload 2 of 2, '(locator: string | ProviderToken<unknown>, opts?: { debugName?: string | undefined; } | undefined): Signal<unknown>', gave the following error.\n    Object literal may only specify known properties, and 'static' does not exist in type '{ debugName?: string | undefined; }'.",
        broken: `@Component({ selector: 'app-search', template: '<input #box />' })
export class Search {
  private readonly box = viewChild('box', { static: true });
}`,
        fixed: `@Component({ selector: 'app-search', template: '<input #box />' })
export class Search {
  private readonly box = viewChild('box');
}`,
      },
    ],
    lessons: ['/content-projection/query-options'],
  },
  {
    code: 'TS2774',
    title: 'Signal not called in a condition',
    kind: 'build',
    summary: '`@if (user)` tests the signal function, which is always true, instead of its value.',
    cause:
      'TS2774 is TypeScript\'s "this condition will always return true". A function is always truthy, so the block would always show. Angular\'s template type-checking catches it and stops the build.',
    fix: 'Call the signal: `@if (user())`.',
    cases: [
      {
        message:
          'This condition will always return true since this function is always defined. Did you mean to call it instead?',
        broken: `@Component({
  selector: 'app-header',
  template: '@if (user) { <p>Hi {{ user() }}</p> }',
})
export class Header {
  readonly user = signal<string | null>(null);
}`,
        fixed: `@Component({
  selector: 'app-header',
  template: '@if (user()) { <p>Hi {{ user() }}</p> }',
})
export class Header {
  readonly user = signal<string | null>(null);
}`,
      },
    ],
    lessons: ['/control-flow/if-else'],
    related: ['NG8109'],
  },
  {
    code: 'TS4111',
    title: 'Property comes from an index signature',
    kind: 'build',
    summary:
      'Dot access to a key of an index-signature type (`Record<string, number>`) while `noPropertyAccessFromIndexSignature` is on, as in every `ng new` project.',
    cause:
      "With an index signature, any key type-checks, so `prices.miso` looks like a known property even when it isn't. The flag makes such reads use brackets, which show that the key may be missing.",
    fix: "Write `prices['miso']`, or give the object a real type with named properties.",
    cases: [
      {
        label: 'Dot access on a Record',
        message:
          "Property 'miso' comes from an index signature, so it must be accessed with ['miso'].",
        broken: `const prices: Record<string, number> = { miso: 980 };
export const miso = prices.miso;`,
        fixed: `const prices: Record<string, number> = { miso: 980 };
export const miso = prices['miso'];`,
      },
    ],
    lessons: ['/architecture/code-quality'],
  },
  {
    code: 'TS4114',
    title: "Member must have an 'override' modifier",
    kind: 'build',
    summary:
      'A subclass method replaces a base class method without the `override` keyword, while `noImplicitOverride` is on (an `ng new` default).',
    cause:
      'The flag makes overriding explicit, so renaming or removing the base method turns a silent new method into a build error.',
    fix: 'Add `override` before the method.',
    cases: [
      {
        label: 'A method without override',
        message:
          "This member must have an 'override' modifier because it overrides a member in the base class 'Ramen'.",
        broken: `class Ramen {
  price() {
    return 900;
  }
}

export class Miso extends Ramen {
  price() {
    return 980;
  }
}`,
        fixed: `class Ramen {
  price() {
    return 900;
  }
}

export class Miso extends Ramen {
  override price() {
    return 980;
  }
}`,
      },
    ],
    lessons: ['/architecture/code-quality'],
  },
  {
    code: 'TS7006',
    title: "Parameter implicitly has an 'any' type",
    kind: 'build',
    summary:
      'A function parameter has no type and TypeScript cannot infer one, while `noImplicitAny` is on (part of `strict`, the default since TypeScript 6).',
    cause:
      'Without a type the parameter would silently be `any`, and nothing it is used for would be checked.',
    fix: 'Give the parameter a type (an interface for objects).',
    cases: [
      {
        label: 'A parameter with no type',
        message: "Parameter 'order' implicitly has an 'any' type.",
        broken: `export function total(order) {
  return order.price * order.count;
}`,
        fixed: `interface Order {
  price: number;
  count: number;
}

export function total(order: Order) {
  return order.price * order.count;
}`,
      },
    ],
    lessons: ['/architecture/code-quality'],
  },
  {
    code: 'TS7030',
    title: 'Not all code paths return a value',
    kind: 'build',
    summary:
      'A function returns a value on some paths and falls off the end on others, while `noImplicitReturns` is on (an `ng new` default).',
    cause: 'Falling off the end returns `undefined`, which the callers usually do not expect.',
    fix: 'Return a value on every path, or say `undefined` is a possible result on purpose.',
    cases: [
      {
        label: 'An if without an else return',
        message: 'Not all code paths return a value.',
        broken: `export function size(bowls: number) {
  if (bowls > 2) {
    return 'large';
  }
}`,
        fixed: `export function size(bowls: number) {
  if (bowls > 2) {
    return 'large';
  }
  return 'regular';
}`,
      },
    ],
    lessons: ['/architecture/code-quality'],
  },
];

/** URL of an error page: /errors/ng0201 */
export function errorUrl(code: string): string {
  return `/errors/${code.toLowerCase()}`;
}

export function findError(code: string): AngularError | undefined {
  const wanted = code.toUpperCase();
  return ANGULAR_ERRORS.find((entry) => entry.code === wanted);
}
