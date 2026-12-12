// READING CORE WEB VITALS with PerformanceObserver: the same numbers the web-vitals library reports

/** One `layout-shift` entry, the part CLS uses. */
interface LayoutShiftEntry extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
  sources: { node: Node | null }[];
}

export interface Shift {
  value: number;
  /** A shift within 500 ms of a click or key press: expected, so CLS ignores it. */
  hadRecentInput: boolean;
}

/** Collects the layout shifts of elements inside `box` until `stop()`. */
export function watchShifts(box: HTMLElement): { stop(): Shift[] } {
  const found: Shift[] = [];
  const take = (entries: PerformanceEntry[]) => {
    for (const entry of entries as LayoutShiftEntry[]) {
      if (entry.sources.some((source) => source.node && box.contains(source.node))) {
        found.push({ value: entry.value, hadRecentInput: entry.hadRecentInput });
      }
    }
  };
  const observer = new PerformanceObserver((list) => take(list.getEntries()));
  observer.observe({ type: 'layout-shift' });
  return {
    stop() {
      take(observer.takeRecords());
      observer.disconnect();
      return found;
    },
  };
}

/** CLS counts only the shifts nobody asked for. */
export function clsOf(shifts: Shift[]): number {
  return shifts
    .filter((shift) => !shift.hadRecentInput)
    .reduce((sum, shift) => sum + shift.value, 0);
}

/**
 * How long a click took from the press to the next paint: its Event Timing `duration`, what INP is
 * made of. Entries under 16 ms are not reported, so a fast click gives `null`.
 */
export function clickDuration(click: Event, waitMs = 1500): Promise<number | null> {
  return new Promise((resolve) => {
    const match = (entries: PerformanceEntry[]) =>
      entries.find(
        (entry) => entry.name === 'click' && Math.abs(entry.startTime - click.timeStamp) < 1,
      );
    const finish = (found: PerformanceEntry | undefined) => {
      clearTimeout(timer);
      observer.disconnect();
      resolve(found ? found.duration : null);
    };
    const observer = new PerformanceObserver((list) => {
      const found = match(list.getEntries());
      if (found) finish(found);
    });
    const timer = setTimeout(() => finish(match(observer.takeRecords())), waitMs);
    observer.observe({
      type: 'event',
      buffered: true,
      durationThreshold: 16,
    } as PerformanceObserverInit);
  });
}

/** The page's Largest Contentful Paint so far: which element, and when. */
export function largestPaint(): Promise<{ size: number; ms: number } | null> {
  return new Promise((resolve) => {
    const observer = new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1) as LargestContentfulPaint | undefined;
      observer.disconnect();
      resolve(last ? { size: last.size, ms: last.startTime } : null);
    });
    observer.observe({ type: 'largest-contentful-paint', buffered: true });
    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, 1000);
  });
}
