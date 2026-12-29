/** What the page can ask the preview frame to do (window.practice inside the frame). */
export interface FrameApi {
  /**
   * Imports the compiled file. Throws when it has components but no `App`, or when its top-level
   * code throws. A file without components is a script: mount() runs it from the top.
   */
  load(js: string): Promise<void>;
  /** Starts the app from scratch: new services, new state. */
  mount(startUrl?: string): Promise<void>;
  unmount(): void;
  stable(): Promise<void>;
  /** The address the app's router shows, with its query. */
  url(): string;
}

export type LogLevel = 'log' | 'info' | 'warn' | 'error';

/** What the frame tells the page (set on the frame's window before it starts). */
export interface FrameEvents {
  onPracticeReady?: () => void;
  onPracticeLog?: (level: LogLevel, text: string) => void;
}
