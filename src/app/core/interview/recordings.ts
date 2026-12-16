import { Service } from '@angular/core';

/** One spoken answer from interview practice. */
export interface Recording {
  audio: Blob;
  seconds: number;
  savedAt: number;
}

const DB = 'ngm-interview';
const STORE = 'recordings';

/**
 * Spoken practice answers, keyed by "topic/lesson". They stay in this browser (IndexedDB):
 * nothing is uploaded. Browser only: call it from event handlers or after the first render.
 */
@Service()
export class Recordings {
  private db: Promise<IDBDatabase> | undefined;

  get(key: string): Promise<Recording | undefined> {
    return this.run('readonly', (store) => store.get(key) as IDBRequest<Recording | undefined>);
  }

  async save(key: string, recording: Recording): Promise<void> {
    await this.run('readwrite', (store) => store.put(recording, key));
  }

  async remove(key: string): Promise<void> {
    await this.run('readwrite', (store) => store.delete(key));
  }

  // INDEXEDDB: one store, opened once
  private open(): Promise<IDBDatabase> {
    return (this.db ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }));
  }

  private async run<T>(
    mode: IDBTransactionMode,
    work: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const request = work(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}
