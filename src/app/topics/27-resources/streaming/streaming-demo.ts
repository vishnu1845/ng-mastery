import { Component, resource, ResourceStreamItem, signal } from '@angular/core';
import { wait } from '../_shared/fake-api';
import { ResourcePanel } from '../_shared/resource-panel';

const ANSWER = 'Signals hold state, RxJS handles events over time, and resources load data.'.split(
  ' ',
);

/** A streaming resource: the loader returns a signal and keeps writing into it. */
@Component({
  imports: [ResourcePanel],
  selector: 'app-streaming-demo',
  styleUrl: './streaming-demo.scss',
  templateUrl: './streaming-demo.html',
})
export default class StreamingDemo {
  protected readonly question = signal<{ fail: boolean } | undefined>(undefined);
  protected readonly chunks = signal(0);

  protected readonly answer = resource({
    params: () => this.question(),
    stream: async ({ params, abortSignal }) => {
      // THE STREAM: a signal of { value } or { error }, returned right away
      const out = signal<ResourceStreamItem<string>>({ value: '' });
      this.chunks.set(0);
      void this.write(out, params.fail, abortSignal);
      return out;
    },
  });

  /** Appends one word every 150 ms, like a chat answer arriving. */
  private async write(
    out: ReturnType<typeof signal<ResourceStreamItem<string>>>,
    fail: boolean,
    abortSignal: AbortSignal,
  ): Promise<void> {
    let text = '';
    try {
      for (const [index, word] of ANSWER.entries()) {
        await wait(150, abortSignal);
        if (fail && index === 4) {
          out.set({ error: new Error('The connection dropped') });
          return;
        }
        text = text ? `${text} ${word}` : word;
        out.set({ value: text });
        this.chunks.update((n) => n + 1);
      }
    } catch {
      // aborted: a new question replaced this one
    }
  }
}
