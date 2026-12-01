## Definition

A **named outlet** is a second `<router-outlet name="panel" />` with its own [[route|routes]], so two parts of the screen can show **independent pages at the same time**: a main page and a side panel, chat or popup. Its routes have **`outlet: 'panel'`**, and its state lives in the URL **in brackets**: `/inbox(panel:help)`.

## Example

```ts
export const routes: Routes = [
  { path: '', component: InboxPage },
  { path: 'sent', component: SentPage },
  { path: 'help', component: HelpPanel, outlet: 'panel' },
  { path: 'chat', component: ChatPanel, outlet: 'panel' },
];
```

```html
<router-outlet />
<router-outlet name="panel" />

<a [routerLink]="[{ outlets: { panel: ['help'] } }]">Open help</a>
<a [routerLink]="[{ outlets: { panel: null } }]">Close panel</a>
```

```ts
// from code
this.router.navigate([{ outlets: { panel: ['chat'] } }], { relativeTo: this.route });
```

## Key points

- **Measured in the demo:**

  | Click       | Address bar                          | Main  | Panel     |
  | ----------- | ------------------------------------ | ----- | --------- |
  | Open help   | `…/named-outlets/(panel:help)`       | Inbox | Help      |
  | Sent        | `…/named-outlets/(sent//panel:help)` | Sent  | Help      |
  | Open chat   | `…/named-outlets/(sent//panel:chat)` | Sent  | Chat      |
  | Inbox (`.`) | `…/named-outlets`                    | Inbox | **empty** |
  | Close panel | `…/named-outlets`                    | Inbox | empty     |

- **URL format:** `(primary//name:path)`. The main outlet comes first, outlets are separated by `//`, and each named one is `name:path`. A reload or a shared link brings the panel back.
- **Changing only the main page keeps the panel** ("Sent" kept Help open), but a link that rebuilds the whole URL, like `routerLink="."`, drops it: Inbox closed the panel.
- **`{ outlets: { panel: null } }`** closes it.
- **When to use:** rarely. Side panels and dialogs that must survive a reload or be linkable. For most popups, a [[component|component]] with an `@if` (or a dialog [[service|service]]) is simpler.

## Say it like this

"A named outlet is a second router-outlet with a name, so two parts of the screen show independent pages, like a main page and a side panel. Its routes have an outlet property, and I open it with a routerLink like outlets: panel: help. Its state is in the URL in brackets: in my demo, help next to Sent gave (sent//panel:help). Changing only the main page kept the panel, outlets panel null closed it, and a link back to the base URL dropped it too."
