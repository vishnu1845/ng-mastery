import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  Pipe,
  PipeTransform,
  signal,
} from '@angular/core';

/** How many times each way of formatting a price ran. Reset before each test. */
export const callStats = { method: 0, pipe: 0, impure: 0, computed: 0 };

export function resetCallStats(): void {
  callStats.method = callStats.pipe = callStats.impure = callStats.computed = 0;
}

const withTax = (cents: number) => `$${((cents * 1.18) / 100).toFixed(2)}`;

export interface Product {
  name: string;
  price: number;
}

export const PRODUCTS: Product[] = [
  { name: 'Keyboard', price: 4900 },
  { name: 'Mouse', price: 2500 },
  { name: 'Monitor', price: 18900 },
  { name: 'Headset', price: 7900 },
  { name: 'Webcam', price: 5900 },
];

// PIPES: pure runs again only when its input changes; impure runs on every pass
@Pipe({ name: 'withTax' })
export class WithTaxPipe implements PipeTransform {
  transform(cents: number): string {
    callStats.pipe++;
    return withTax(cents);
  }
}

@Pipe({ name: 'withTaxImpure', pure: false })
export class WithTaxImpurePipe implements PipeTransform {
  transform(cents: number): string {
    callStats.impure++;
    return withTax(cents);
  }
}

@Pipe({ name: 'total' })
export class TotalPipe implements PipeTransform {
  transform(products: Product[]): string {
    return `$${(products.reduce((sum, p) => sum + p.price, 0) / 100).toFixed(2)}`;
  }
}

// THE LIST: the same price, formatted three ways, plus a "likes" counter that has nothing to do with prices
@Component({
  selector: 'app-price-list',
  imports: [WithTaxPipe],
  template: `
    <table class="table">
      <thead>
        <tr>
          <th>Product</th>
          <th>method</th>
          <th>pure pipe</th>
          <th>computed</th>
        </tr>
      </thead>
      <tbody>
        @for (product of products(); track product.name; let i = $index) {
          <tr>
            <td>{{ product.name }}</td>
            <td>{{ priceWithTax(product.price) }}</td>
            <td>{{ product.price | withTax }}</td>
            <td>{{ prices()[i] }}</td>
          </tr>
        }
      </tbody>
    </table>
    <div class="row">
      <button type="button" (click)="like()">♥ Like ({{ likes() }})</button>
    </div>
    <p class="line mono" data-testid="calls">{{ result() }}</p>
  `,
  styleUrl: '../_shared/perf-lesson.scss',
})
export class PriceList {
  private readonly appRef = inject(ApplicationRef);
  readonly products = signal(PRODUCTS);
  readonly likes = signal(0);
  protected readonly result = signal('Click Like: it changes nothing about prices.');

  /** Computed once per change of products, then read from the cache. */
  protected readonly prices = computed(() =>
    this.products().map((product) => {
      callStats.computed++;
      return withTax(product.price);
    }),
  );

  protected priceWithTax(cents: number): string {
    callStats.method++;
    return withTax(cents);
  }

  protected like(): void {
    const before = { ...callStats };
    this.likes.update((likes) => likes + 1);
    this.appRef.tick();
    this.result.set(
      `This pass: method ${callStats.method - before.method} calls · pure pipe ${callStats.pipe - before.pipe} · computed ${callStats.computed - before.computed}`,
    );
  }
}

// FOR THE MEASUREMENTS: an impure pipe, a total pipe, and a child list (OnPush or Eager)
@Component({
  selector: 'app-impure-list',
  imports: [WithTaxImpurePipe],
  template: `
    <p>Likes: {{ likes() }}</p>
    @for (product of products(); track product.name) {
      <p>{{ product.name }} {{ product.price | withTaxImpure }}</p>
    }
  `,
})
export class ImpureList {
  readonly products = signal(PRODUCTS);
  readonly likes = signal(0);
}

@Component({
  selector: 'app-cart-total',
  imports: [TotalPipe],
  template: `<p>Total: {{ cart() | total }} · likes {{ likes() }}</p>`,
})
export class CartTotal {
  readonly cart = signal<Product[]>([PRODUCTS[0], PRODUCTS[1]]);
  readonly likes = signal(0);
}

const TAGS_TEMPLATE = `
  @for (product of products(); track product.name) {
    <span>{{ priceWithTax(product.price) }}</span>
  }
`;

@Directive()
abstract class TagsBase {
  readonly products = input.required<Product[]>();

  protected priceWithTax(cents: number): string {
    callStats.method++;
    return withTax(cents);
  }
}

/** OnPush (the default in v22): skipped when its inputs and signals did not change. */
@Component({ selector: 'app-price-tags', template: TAGS_TEMPLATE })
export class PriceTags extends TagsBase {}

/** Eager: checked on every pass, so its method calls run every time. */
@Component({
  selector: 'app-price-tags-eager',
  template: TAGS_TEMPLATE,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Eager on purpose, to compare with OnPush
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PriceTagsEager extends TagsBase {}

/** A parent whose unrelated `likes` change, with both children under it. */
@Component({
  selector: 'app-price-shelf',
  imports: [PriceTags, PriceTagsEager],
  template: `
    <p>Likes: {{ likes() }}</p>
    @if (eager()) {
      <app-price-tags-eager [products]="products" />
    } @else {
      <app-price-tags [products]="products" />
    }
  `,
})
export class PriceShelf {
  readonly products = PRODUCTS;
  readonly likes = signal(0);
  readonly eager = signal(false);
}
