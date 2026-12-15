import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MenuApi } from './menu-api';

describe('MenuApi', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // no request left unanswered

  it('loads a page of the menu', async () => {
    const menu = firstValueFrom(TestBed.inject(MenuApi).menu(2));

    const request = http.expectOne((req) => req.url === '/api/menu');
    expect(request.request.params.get('page')).toBe('2');
    request.flush([{ name: 'Ramen', price: 980 }]);

    expect(await menu).toEqual([{ name: 'Ramen', price: 980 }]);
  });
});
