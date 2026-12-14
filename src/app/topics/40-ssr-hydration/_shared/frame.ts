/** A page of this site loaded in an iframe: a real browser load, with the real server HTML. */
export interface Frame {
  frame: HTMLIFrameElement;
  /** The page's document, once the server HTML for `path` is there. */
  doc(): Document | null;
  /** Polls the page until `check` returns something truthy, and returns it. */
  waitFor<T>(check: (doc: Document) => T | null | undefined | false, timeout?: number): Promise<T>;
  close(): void;
}

/**
 * Loads a URL in an iframe. With no `into`, the frame is invisible (for measurements).
 * The demos never open frames by themselves, so a framed page can't open frames again.
 */
export function openFrame(path: string, into?: HTMLElement): Frame {
  const frame = document.createElement('iframe');
  frame.src = path;
  frame.title = `The page ${path}`;
  if (into) {
    frame.className = 'frame';
    into.replaceChildren(frame);
  } else {
    // Invisible but on screen: off-screen frames never count as "in the viewport"
    frame.style.cssText =
      'position:fixed;left:0;top:0;width:400px;height:600px;border:0;opacity:0;pointer-events:none';
    document.body.append(frame);
  }

  // The frame starts with about:blank: wait for the real page
  const doc = (): Document | null => {
    const current = frame.contentDocument;
    return current && current.location.pathname === path ? current : null;
  };

  const waitFor = <T>(
    check: (doc: Document) => T | null | undefined | false,
    timeout = 8000,
  ): Promise<T> =>
    new Promise((resolve, reject) => {
      const started = performance.now();
      const poll = () => {
        const current = doc();
        const found = current ? check(current) : null;
        if (found) return resolve(found);
        if (performance.now() - started > timeout) {
          return reject(new Error(`timed out waiting in ${path}`));
        }
        setTimeout(poll, 10);
      };
      poll();
    });

  return { frame, doc, waitFor, close: () => frame.remove() };
}
