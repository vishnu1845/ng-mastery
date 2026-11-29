import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { firstValueFrom, Observable } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

interface LogLine {
  request: string;
  status: number;
  body: string;
}

const NEW_USER = { name: 'Gaara Sabaku', email: 'gaara@example.dev', role: 'viewer', city: 'Pune' };

/** The five HTTP methods against the mock users API, with what each one sent back. */
@Component({
  imports: [CaseList],
  selector: 'app-crud-demo',
  styleUrl: './crud-demo.scss',
  templateUrl: './crud-demo.html',
})
export default class CrudDemo {
  private readonly http = inject(HttpClient);
  protected readonly users = signal<Partial<User>[]>([]);
  protected readonly log = signal<LogLine[]>([]);
  protected readonly busy = signal(false);

  // READ
  protected load(): void {
    this.send(
      'GET api/users',
      this.http.get<User[]>('api/users', { observe: 'response' }),
      (users) => this.users.set(users),
    );
  }

  // CREATE
  protected add(): void {
    this.send(
      'POST api/users',
      this.http.post<User>('api/users', NEW_USER, { observe: 'response' }),
      (user) => this.users.update((users) => [...users, user]),
    );
  }

  // UPDATE: PATCH sends only the fields that change
  protected patch(): void {
    this.send(
      "PATCH api/users/1 { city: 'Nagpur' }",
      this.http.patch<User>('api/users/1', { city: 'Nagpur' }, { observe: 'response' }),
      (user) => this.replaceRow(user),
    );
  }

  // REPLACE: PUT sends the whole object; whatever is left out is gone
  protected put(): void {
    this.send(
      "PUT api/users/1 { name: 'Itachi Uchiha', city: 'Pune' }",
      this.http.put<User>(
        'api/users/1',
        { name: 'Itachi Uchiha', city: 'Pune' },
        { observe: 'response' },
      ),
      (user) => this.replaceRow(user),
    );
  }

  // DELETE
  protected remove(): void {
    const last = this.users().at(-1);
    if (!last) return;
    this.send(
      `DELETE api/users/${last.id}`,
      this.http.delete<null>(`api/users/${last.id}`, { observe: 'response' }),
      () => this.users.update((users) => users.filter((user) => user.id !== last.id)),
    );
  }

  private replaceRow(user: Partial<User>): void {
    this.users.update((users) => users.map((row) => (row.id === user.id ? user : row)));
  }

  /** Subscribes, logs the status and body, then updates the table. */
  private send<T>(
    request: string,
    response$: Observable<HttpResponse<T>>,
    apply: (body: T) => void,
  ): void {
    this.busy.set(true);
    response$.subscribe({
      next: (response) => {
        this.busy.set(false);
        const body = Array.isArray(response.body)
          ? `[${response.body.length} users]`
          : JSON.stringify(response.body);
        this.addLog({ request, status: response.status, body });
        apply(response.body as T);
      },
      error: (error: HttpErrorResponse) => {
        this.busy.set(false);
        this.addLog({ request, status: error.status, body: JSON.stringify(error.error) });
      },
    });
  }

  private addLog(line: LogLine): void {
    this.log.update((lines) => [line, ...lines]);
  }

  // TYPED RESPONSES AND COLD REQUESTS
  protected readonly cases: Case[] = [
    {
      code: "const users = await firstValueFrom(http.get<User[]>('api/products'));\nusers[0].email",
      run: async () => {
        const users = await firstValueFrom(this.http.get<User[]>('api/products'));
        return `${users[0].email}, and no error: the response was products, the type said users`;
      },
    },
    {
      code: "http.post('api/users', newUser);   // no subscribe()",
      run: async () => {
        const before = await this.count();
        void this.http.post('api/users', NEW_USER);
        await new Promise((resolve) => setTimeout(resolve, 600));
        return `users before: ${before}, after: ${await this.count()}. Nothing was sent`;
      },
    },
  ];

  private async count(): Promise<number> {
    const users = await firstValueFrom(this.http.get<User[]>('api/users?delay=0'));
    return users.length;
  }
}
