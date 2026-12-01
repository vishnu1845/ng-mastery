## Definition

A [[route|route]]'s **`title`** sets the **browser tab's title** (`document.title`) when that route opens. It can be a **string** or a **`ResolveFn<string>`** that builds the title from the route, for example from its params. The router uses the title of the **deepest route that has one**, and a custom **`TitleStrategy`** can change how titles are written (for example, adding the app name).

## Example

```ts
export const messageTitle: ResolveFn<string> = (route) => `Message #${route.paramMap.get('id')}`;

export const routes: Routes = [
  { path: '', title: 'Inbox', component: InboxPage },
  { path: 'sent', title: 'Sent mail', component: SentPage },
  { path: 'message/:id', title: messageTitle, component: MessagePage },
];
```

```ts
// Optional: "Inbox | MyApp" on every page
@Injectable({ providedIn: 'root' })
export class AppTitle extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const page = this.buildTitle(snapshot); // the deepest route's title
    this.title.setTitle(page ? `${page} | MyApp` : 'MyApp');
  }
}

// app.config.ts
providers: [{ provide: TitleStrategy, useClass: AppTitle }];
```

## Key points

- **Measured in the demo** (this site's `TitleStrategy` adds " | NgMastery"):

  | Page      | Route `title`  | `document.title`                                                |
  | --------- | -------------- | --------------------------------------------------------------- |
  | Inbox     | `'Inbox'`      | Inbox \| NgMastery                                              |
  | Sent      | `'Sent mail'`  | Sent mail \| NgMastery                                          |
  | Drafts    | none           | Route title \| Routing Basics \| NgMastery (the parent's title) |
  | Message 7 | `messageTitle` | Message #7 \| NgMastery                                         |

- **No title? The parent's is used.** A test app with `shop` titled "Shop" and a child `cart` without one gave "Shop" on `/shop/cart`.
- **A title resolver runs like other resolvers**, before the page opens: a title that waited 300 ms made the navigation take about 300 ms.
- **The title is set just after `NavigationEnd`**, so read `document.title` a tick later if you need it.
- **Why it matters:** the tab title is the first thing screen readers announce after navigation, and it shows in history and bookmarks. Every route should have one.

## Say it like this

"A route's title property sets the browser tab title when the route opens. It can be a string or a resolver function, so I can build it from params, like Message #7. The router uses the deepest route that has a title; in my demo, a page without a title kept its parent's. To add the app name everywhere I extend TitleStrategy. A title resolver runs before the page opens, so a slow one delays the navigation, which I measured at 300 ms. Every route should have one for accessibility."
