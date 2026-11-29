import { HttpClient, HttpEventType } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { firstValueFrom, toArray } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

const PAGE_SIZE = 3;

/** observe and responseType: the body, the whole response, every event, or not JSON at all. */
@Component({
  imports: [CaseList],
  selector: 'app-full-response-demo',
  styleUrl: './full-response-demo.scss',
  templateUrl: './full-response-demo.html',
})
export default class FullResponseDemo {
  private readonly http = inject(HttpClient);

  protected readonly cases: Case[] = [
    {
      code: "http.get<User[]>('api/users?page=1&limit=3')",
      run: async () => {
        const users = await firstValueFrom(this.http.get<User[]>('api/users?page=1&limit=3'));
        return `an array of ${users.length} users. The status and headers are gone`;
      },
    },
    {
      code: "http.get<User[]>('api/users?page=1&limit=3', { observe: 'response' })",
      run: async () => {
        const response = await firstValueFrom(
          this.http.get<User[]>('api/users?page=1&limit=3', { observe: 'response' }),
        );
        const total = response.headers.get('X-Total-Count');
        return `HttpResponse: status ${response.status}, X-Total-Count ${total}, body ${response.body?.length} users`;
      },
    },
    {
      code: "http.get('demo-data/users.json', { observe: 'events' })",
      run: async () => {
        const events = await firstValueFrom(
          this.http.get('demo-data/users.json', { observe: 'events' }).pipe(toArray()),
        );
        return `events: ${events.map((event) => HttpEventType[event.type]).join(', ')}`;
      },
    },
    {
      code: "http.get('demo-data/not-json.txt', { responseType: 'text' })",
      run: async () => {
        const text = await firstValueFrom(
          this.http.get('demo-data/not-json.txt', { responseType: 'text' }),
        );
        return `a string: "${text.trim()}"`;
      },
    },
    {
      code: "http.get('demo-data/users.json', { responseType: 'blob' })",
      run: async () => {
        const blob = await firstValueFrom(
          this.http.get('demo-data/users.json', { responseType: 'blob' }),
        );
        return `a Blob: ${blob.size} bytes, type ${blob.type}`;
      },
    },
  ];

  // PAGINATION FROM A HEADER
  protected readonly page = signal(1);
  protected readonly users = signal<User[]>([]);
  protected readonly total = signal<number | null>(null);
  protected readonly pages = computed(() => Math.ceil((this.total() ?? 0) / PAGE_SIZE));
  protected readonly from = computed(() => (this.page() - 1) * PAGE_SIZE + 1);
  protected readonly to = computed(() => this.from() + this.users().length - 1);

  protected go(page: number): void {
    this.page.set(page);
    this.http
      .get<User[]>('api/users', {
        params: { page, limit: PAGE_SIZE },
        observe: 'response',
      })
      .subscribe((response) => {
        this.users.set(response.body ?? []);
        this.total.set(Number(response.headers.get('X-Total-Count')));
      });
  }
}
