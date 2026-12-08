/**
 * Counts how many change detection passes ran a template: put `{{ renders.hit() }}` in it.
 * Development builds run every template a second time in the same pass (the NG0100 check),
 * so one pass counts once: the counter waits for a microtask before it counts again.
 */
export class RenderCount {
  private count = 0;
  private counting = false;

  /** Called from the template. Returns the count, so the screen shows it too. */
  hit(): number {
    if (!this.counting) {
      this.counting = true;
      this.count++;
      queueMicrotask(() => (this.counting = false));
    }
    return this.count;
  }

  get value(): number {
    return this.count;
  }

  reset(): void {
    this.count = 0;
  }
}
