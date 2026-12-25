import type { SentRequest } from './fake-api';
import type { LabFrame } from './lab-frame';

/** A check that did not hold. Its message tells the reader what was expected and what happened. */
export class CheckFailure extends Error {}

/** One thing the app must do. The names are the task list the reader sees. */
export interface Check {
  name: string;
  /** Start at this address instead of "/" (routing challenges). */
  startUrl?: string;
  run(page: LabPage): Promise<void> | void;
}

/**
 * The reader's running app, used the way a person uses it: find a button by its text, a field by
 * its label, click, type, and look at what the page says.
 */
export class LabPage {
  constructor(
    private readonly frame: LabFrame,
    /** The reader's code without comments, for "use computed()" checks. */
    readonly source: string,
  ) {}

  get document(): Document {
    return this.frame.document;
  }

  /** The requests the app sent since it started. */
  get requests(): readonly SentRequest[] {
    return this.frame.requests;
  }

  /** What console.error() got, which includes Angular's own errors. */
  get errors(): readonly string[] {
    return this.frame.errors;
  }

  /** Every line the app logged since it started. */
  get logs(): readonly string[] {
    return this.frame.logs;
  }

  /** The path of the app's address: "/shows". */
  get url(): string {
    return this.frame.url().split('?')[0];
  }

  /** Its query: "?q=zoro", or "". */
  get search(): string {
    const [, query] = this.frame.url().split('?');
    return query ? `?${query}` : '';
  }

  // READING THE PAGE

  /** Everything a person can read, on one line. */
  get text(): string {
    return tidy(this.document.body.innerText);
  }

  /** For messages: like `text`, with a space between neighbours ("Add Reset", not "AddReset"). */
  private readable(): string {
    const nodes = this.document.createTreeWalker(this.document.body, 4 /* text nodes */);
    const texts: string[] = [];
    while (nodes.nextNode()) {
      const { parentElement, textContent } = nodes.currentNode;
      if (parentElement?.checkVisibility()) texts.push(textContent ?? '');
    }
    return tidy(texts.join(' '));
  }

  all(selector: string): HTMLElement[] {
    return [...this.document.querySelectorAll<HTMLElement>(selector)];
  }

  /** The texts of all matching elements. */
  texts(selector: string): string[] {
    return this.all(selector).map((element) => tidy(element.innerText));
  }

  find(selector: string, what = selector): HTMLElement {
    const element = this.document.querySelector<HTMLElement>(selector);
    if (!element) throw new CheckFailure(`There is no ${what} on the page.`);
    return element;
  }

  /** A button (or link, tab, option…) by its text or aria-label. */
  button(name: string | RegExp): HTMLElement {
    const all = this.all('button, a, [role=button], [role=tab], [role=option], [role=switch]');
    const names = all.map(nameOf);
    const matches = (text: string) =>
      typeof name === 'string' ? text.toLowerCase() === name.toLowerCase() : name.test(text);
    const index = names.findIndex(matches);
    if (index === -1) {
      const seen = names.filter(Boolean).map((text) => `"${text}"`);
      throw new CheckFailure(
        `There is no "${String(name)}" button. ${seen.length ? `Found: ${seen.join(', ')}.` : 'The page has no buttons.'}`,
      );
    }
    return all[index];
  }

  /** An input, select or textarea by its label, aria-label or placeholder. */
  field(name: string): HTMLInputElement {
    const fields = this.all('input, select, textarea') as HTMLInputElement[];
    const field = fields.find((element) =>
      [
        ...[...(element.labels ?? [])].map((label) => label.textContent ?? ''),
        element.getAttribute('aria-label') ?? '',
        element.placeholder ?? '',
      ].some((text) => tidy(text).toLowerCase().startsWith(name.toLowerCase())),
    );
    if (!field) {
      throw new CheckFailure(`There is no "${name}" field. Give the input a label with that text.`);
    }
    return field;
  }

  sees(text: string): void {
    if (!this.text.toLowerCase().includes(text.toLowerCase())) {
      throw new CheckFailure(
        `The page should show "${text}", but it shows: ${short(this.readable())}`,
      );
    }
  }

  doesNotSee(text: string): void {
    if (this.text.toLowerCase().includes(text.toLowerCase())) {
      throw new CheckFailure(`The page should not show "${text}" now.`);
    }
  }

  // USING THE PAGE

  async click(target: string | RegExp | HTMLElement): Promise<void> {
    const element =
      typeof target === 'string' || target instanceof RegExp ? this.button(target) : target;
    if ((element as HTMLButtonElement).disabled) {
      throw new CheckFailure(`"${nameOf(element)}" is disabled, so it can't be clicked.`);
    }
    element.click();
    await this.settle();
  }

  /** Clears a field and types into it, like a person: it gets focus, input and change. */
  async type(target: string | HTMLElement, value: string): Promise<void> {
    const field = (typeof target === 'string' ? this.field(target) : target) as HTMLInputElement;
    field.focus();
    field.value = value;
    this.send(field, 'input');
    this.send(field, 'change');
    await this.settle();
  }

  async tick(target: string | HTMLElement): Promise<void> {
    const box = typeof target === 'string' ? this.field(target) : target;
    box.click();
    await this.settle();
  }

  /** Leaves a field, which marks it as touched. */
  async blur(target: string | HTMLElement): Promise<void> {
    const field = typeof target === 'string' ? this.field(target) : target;
    field.focus();
    field.blur();
    this.send(field, 'blur', false);
    this.send(field, 'focusout');
    await this.settle();
  }

  async press(key: string, target: Element = this.document.activeElement!): Promise<void> {
    const { KeyboardEvent } = this.frame.window;
    for (const type of ['keydown', 'keyup']) {
      target.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
    }
    await this.settle();
  }

  /** Enter in a field, which also sends its form, as in a real browser. */
  async enter(name: string): Promise<void> {
    const field = this.field(name);
    await this.press('Enter', field);
    field.form?.requestSubmit();
    await this.settle();
  }

  async paste(name: string, text: string): Promise<void> {
    const { ClipboardEvent, DataTransfer } = this.frame.window;
    const clipboardData = new DataTransfer();
    clipboardData.setData('text', text);
    const init = { clipboardData, bubbles: true, cancelable: true };
    this.field(name).dispatchEvent(new ClipboardEvent('paste', init));
    await this.settle();
  }

  async hover(target: HTMLElement, over = true): Promise<void> {
    const { MouseEvent } = this.frame.window;
    for (const type of over ? ['mouseover', 'mouseenter'] : ['mouseout', 'mouseleave']) {
      const bubbles = type === 'mouseover' || type === 'mouseout';
      target.dispatchEvent(new MouseEvent(type, { bubbles }));
    }
    await this.settle();
  }

  private send(element: HTMLElement, type: string, bubbles = true): void {
    element.dispatchEvent(new this.frame.window.Event(type, { bubbles }));
  }

  // WAITING

  /**
   * Waits until Angular has rendered. The short limit matters: a running request also keeps
   * Angular busy, and a check must be able to see "Loading…".
   */
  async settle(): Promise<void> {
    await wait(0);
    await Promise.race([this.frame.stable(), wait(60)]);
    await wait(0);
  }

  async wait(ms: number): Promise<void> {
    await wait(ms);
    await this.settle();
  }

  /** Waits for the page to show a text, for example after a request. */
  async waitFor(text: string, ms = 2000): Promise<void> {
    await this.until(() => this.text.toLowerCase().includes(text.toLowerCase()), ms);
    this.sees(text);
  }

  /** Waits until something is true; gives up quietly, so the check after it can explain. */
  async until(condition: () => boolean, ms = 2000): Promise<void> {
    const end = performance.now() + ms;
    while (!condition() && performance.now() < end) await wait(20);
  }
}

// EXPECTATIONS

export function expectThat(condition: boolean, message: string): asserts condition {
  if (!condition) throw new CheckFailure(message);
}

export function expectSame<T>(actual: T, expected: T, what: string): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new CheckFailure(`${what} should be ${print(expected)}. Now: ${print(actual)}.`);
  }
}

const print = (value: unknown) =>
  typeof value === 'string' ? `"${value}"` : JSON.stringify(value);
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();
const short = (text: string) => (text.length > 160 ? `"${text.slice(0, 160)}…"` : `"${text}"`);

function nameOf(element: HTMLElement): string {
  return tidy(element.getAttribute('aria-label') || element.innerText || '');
}

/** Comments out, so "// use computed()" in a starter doesn't count as using it. */
export function withoutComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '')
    .replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}
