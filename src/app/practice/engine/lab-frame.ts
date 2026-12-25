import type { FrameApi, FrameEvents, LogLevel } from '../_lab/frame-api';
import { type ApiHandler, fakeFetch, type SentRequest } from './fake-api';
import { FRAME_CSS } from './frame-css';
import type { LabManifest } from './practice-engine';

const BASE = '/practice-lab/';

export interface FrameOptions {
  manifest: LabManifest;
  /** Shown to screen readers as the frame's name. */
  title: string;
  /** Answers the app's /api requests. A new one per start, so its data starts fresh too. */
  api?: () => ApiHandler;
  onLog?: (level: LogLevel, text: string) => void;
}

/** An <iframe> with its own Angular, where a reader's app runs apart from the site. */
export class LabFrame {
  readonly requests: SentRequest[] = [];
  readonly errors: string[] = [];
  readonly logs: string[] = [];

  private constructor(
    readonly element: HTMLIFrameElement,
    private readonly options: FrameOptions,
  ) {}

  /** Adds the frame to the page and waits until its Angular is loaded. */
  static async create(host: HTMLElement, options: FrameOptions): Promise<LabFrame> {
    const element = document.createElement('iframe');
    element.title = options.title;
    const frame = new LabFrame(element, options);
    const ready = new Promise<void>((resolve, reject) => {
      element.addEventListener('load', () => {
        const events = frame.window as unknown as FrameEvents;
        if ('practice' in events) resolve();
        else events.onPracticeReady = resolve;
        setTimeout(() => reject(new Error('The preview could not start')), 20_000);
      });
    });
    element.srcdoc = framePage(options.manifest);
    host.append(element);
    await ready;
    frame.connect();
    return frame;
  }

  get window(): Window & typeof globalThis {
    return this.element.contentWindow as Window & typeof globalThis;
  }

  get document(): Document {
    return this.window.document;
  }

  private get practice(): FrameApi {
    return (this.window as unknown as { practice: FrameApi }).practice;
  }

  load = (js: string) => this.practice.load(js);
  stable = () => this.practice.stable();
  url = () => this.practice.url();

  async mount(startUrl?: string): Promise<void> {
    this.requests.length = 0;
    this.errors.length = 0;
    this.logs.length = 0;
    const handler = this.options.api?.();
    this.window.fetch = fakeFetch(this.window, handler, (request) => this.requests.push(request));
    await this.practice.mount(startUrl);
  }

  remove(): void {
    this.element.remove();
  }

  private connect(): void {
    const events = this.window as unknown as FrameEvents;
    events.onPracticeLog = (level, text) => {
      if (level === 'error') this.errors.push(text);
      else this.logs.push(text);
      this.options.onLog?.(level, text);
    };
    // The site's theme, so the preview doesn't flash white on a dark page
    const { theme, accent } = document.documentElement.dataset;
    if (theme) this.document.documentElement.dataset['theme'] = theme;
    if (accent) this.document.documentElement.dataset['accent'] = accent;
  }
}

/** The frame's page: an import map, so '@angular/core' in the compiled code finds the lab's Angular. */
function framePage({ frame, imports }: LabManifest): string {
  const map = Object.fromEntries(
    Object.entries(imports).map(([name, file]) => [name, `${location.origin}${BASE}${file}`]),
  );
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <base href="/" />
    <style>${FRAME_CSS}</style>
    <script type="importmap">${JSON.stringify({ imports: map })}</script>
    <script type="module" src="${location.origin}${BASE}${frame}"></script>
  </head>
  <body></body>
</html>`;
}
