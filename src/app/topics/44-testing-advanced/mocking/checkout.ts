import { inject, Injectable } from '@angular/core';

/** Charges a card on a payment server. Never call the real one in a unit test. */
@Injectable({ providedIn: 'root' })
export class PaymentApi {
  async charge(amount: number): Promise<string> {
    const response = await fetch('/api/payments', { method: 'POST', body: String(amount) });
    return response.ok ? 'paid' : 'declined';
  }
}

/** Records events. */
@Injectable({ providedIn: 'root' })
export class Analytics {
  readonly events: string[] = [];

  track(event: string): void {
    this.events.push(event);
  }
}

/** The unit under test: it talks to both services. */
@Injectable({ providedIn: 'root' })
export class Checkout {
  private readonly payments = inject(PaymentApi);
  private readonly analytics = inject(Analytics);

  async pay(amount: number): Promise<string> {
    try {
      const result = await this.payments.charge(amount);
      this.analytics.track(`checkout:${result}`);
      return result;
    } catch (error) {
      this.analytics.track('checkout:error');
      return `failed: ${error instanceof Error ? error.message : error}`;
    }
  }
}
