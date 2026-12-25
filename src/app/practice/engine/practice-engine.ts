import { Service, signal } from '@angular/core';
import type { CompileResult, Suggestion, WorkerMessage, WorkerRequest } from '../_lab/lab-messages';

const BASE = '/practice-lab/';
/** A normal compile takes well under a second; after this something is wrong. */
const TIMEOUT = 30_000;

export interface LabManifest {
  compiler: string;
  frame: string;
  imports: Record<string, string>;
  types: string;
}

/**
 * The Angular compiler for practice pages. It runs in a Web Worker built on its own
 * (scripts/build-practice-lab.mjs), downloads once (about 1.5 MB) and stays alive while the
 * reader moves between challenges.
 */
@Service()
export class PracticeEngine {
  /** Where the download stands, for the Run button and the first-visit message. */
  readonly state = signal<'idle' | 'loading' | 'ready' | 'failed'>('idle');

  private started: Promise<Worker> | undefined;
  private manifest: Promise<LabManifest> | undefined;
  private requests = 0;

  /** The current file names of the lab. */
  files(): Promise<LabManifest> {
    this.manifest ??= fetch(`${BASE}manifest.json`, { cache: 'no-store' }).then((response) => {
      if (!response.ok) throw new Error(`The compiler could not be loaded (${response.status})`);
      return response.json() as Promise<LabManifest>;
    });
    return this.manifest;
  }

  /** Starts the download early, so the first Run is quick. */
  start(): Promise<Worker> {
    this.started ??= this.load().catch((error: unknown) => {
      // Offline or a deploy in between: the next Run tries again
      this.started = this.manifest = undefined;
      this.state.set('failed');
      throw error;
    });
    return this.started;
  }

  compile(source: string): Promise<CompileResult> {
    return this.ask({ kind: 'compile', id: ++this.requests, source });
  }

  /** What can be typed at a position. Nothing while the compiler is still loading. */
  async suggest(source: string, position: number): Promise<Suggestion[]> {
    if (this.state() !== 'ready') return [];
    return this.ask({ kind: 'suggest', id: ++this.requests, source, position });
  }

  private async ask<T>(request: WorkerRequest): Promise<T> {
    const worker = await this.start();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        finish();
        this.restart();
        reject(new Error('The compiler did not answer. Please run it again.'));
      }, TIMEOUT);
      const onMessage = ({ data }: MessageEvent<WorkerMessage>) => {
        if (!('id' in data) || data.id !== request.id) return;
        finish();
        resolve(data.result as T);
      };
      const finish = () => {
        clearTimeout(timer);
        worker.removeEventListener('message', onMessage);
      };
      worker.addEventListener('message', onMessage);
      worker.postMessage(request);
    });
  }

  private async load(): Promise<Worker> {
    this.state.set('loading');
    const { compiler, types } = await this.files();
    const url = `${BASE}${compiler}?types=${encodeURIComponent(BASE + types)}`;
    const worker = new Worker(url, { type: 'module' });
    await new Promise<void>((resolve, reject) => {
      worker.addEventListener('error', () => reject(new Error('The compiler could not start')), {
        once: true,
      });
      worker.addEventListener('message', ({ data }: MessageEvent<WorkerMessage>) => {
        if (data.kind === 'ready') resolve();
        if (data.kind === 'failed') reject(new Error(data.message));
      });
    });
    this.state.set('ready');
    return worker;
  }

  private restart(): void {
    void this.started?.then((worker) => worker.terminate());
    this.started = undefined;
    this.state.set('idle');
  }
}
