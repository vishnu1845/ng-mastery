import { forwardRef, inject, Provider, Service, signal } from '@angular/core';

// NUMBERING: one counter per demo, so instances read #1, #2…
@Service({ autoProvided: false })
export class InstanceCounter {
  private count = 0;
  next(): number {
    return ++this.count;
  }
}

// THE CLASS EVERY LOGGER PROVIDER USES
@Service({ autoProvided: false })
export class Logger {
  readonly id = inject(InstanceCounter).next();
  readonly messages = signal<string[]>([]);

  log(message: string): void {
    this.messages.update((messages) => [...messages, message]);
  }
}

// TOKENS AS ABSTRACT CLASSES: a class exists at runtime, an interface doesn't
export abstract class AuditLogger {
  abstract readonly id: number;
  abstract log(message: string): void;
}

export abstract class FileLogger {
  abstract readonly id: number;
  abstract log(message: string): void;
}

export abstract class AppConfig {
  abstract readonly apiUrl: string;
  abstract readonly retries: number;
}

/** Built by a factory, with plain `new`, so it needs no decorator. */
export class ApiClient {
  constructor(readonly baseUrl: string) {}
}

// FORWARDREF: this array runs before UpperFormatter is declared below
export abstract class Formatter {
  abstract format(text: string): string;
}

export const FORMATTER_PROVIDERS: Provider[] = [
  { provide: Formatter, useClass: forwardRef(() => UpperFormatter) },
];

@Service({ autoProvided: false })
export class UpperFormatter extends Formatter {
  format(text: string): string {
    return text.toUpperCase();
  }
}
