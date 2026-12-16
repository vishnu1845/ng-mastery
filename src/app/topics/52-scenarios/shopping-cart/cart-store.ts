import { computed, effect, inject, Service, signal } from '@angular/core';
import { BrowserStorage } from '@core/platform/browser-storage';
import { Product } from '@core/mock-api/mock-data';

export interface CartLine {
  id: number;
  name: string;
  /** Whole rupees. Real shops store money as integers (paise) to avoid 0.1 + 0.2 errors. */
  price: number;
  stock: number;
  quantity: number;
}

const KEY = 'ng-mastery:cart';
/** 10% off from this subtotal. */
const DISCOUNT_FROM = 20000;

/** The cart: lines in one signal, every total computed from it, saved after each change. */
@Service()
export class CartStore {
  private readonly storage = inject(BrowserStorage);

  readonly lines = signal<CartLine[]>(this.restore());
  readonly message = signal('');
  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + line.price * line.quantity, 0),
  );
  readonly discount = computed(() =>
    this.subtotal() >= DISCOUNT_FROM ? Math.round(this.subtotal() / 10) : 0,
  );
  readonly total = computed(() => this.subtotal() - this.discount());

  constructor() {
    // One write after the changes settle, not one per click
    effect(() => this.storage.set(KEY, JSON.stringify(this.lines())));
  }

  add(product: Product): void {
    const line = this.lines().find((item) => item.id === product.id);
    const quantity = (line?.quantity ?? 0) + 1;
    if (product.stock === 0) return this.message.set(`${product.name} is out of stock`);
    if (quantity > product.stock) return this.message.set(`Only ${product.stock} in stock`);
    this.message.set('');
    this.lines.update((lines) =>
      line
        ? lines.map((item) => (item.id === product.id ? { ...item, quantity } : item))
        : [
            ...lines,
            {
              id: product.id,
              name: product.name,
              price: product.price,
              stock: product.stock,
              quantity,
            },
          ],
    );
  }

  /** 0 or less removes the line; more than the stock is capped. */
  setQuantity(id: number, quantity: number): void {
    this.lines.update((lines) =>
      quantity <= 0
        ? lines.filter((line) => line.id !== id)
        : lines.map((line) =>
            line.id === id ? { ...line, quantity: Math.min(quantity, line.stock) } : line,
          ),
    );
  }

  remove(id: number): void {
    this.setQuantity(id, 0);
  }

  /** The saved cart, or an empty one when there is none or it is broken. */
  private restore(): CartLine[] {
    try {
      const saved: unknown = JSON.parse(this.storage.get(KEY) ?? '[]');
      return Array.isArray(saved) ? (saved as CartLine[]) : [];
    } catch {
      return [];
    }
  }
}
