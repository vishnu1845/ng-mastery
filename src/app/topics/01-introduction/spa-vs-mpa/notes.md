## Definition

A **Single Page Application (SPA)** is a web application that **loads only once** and then **dynamically updates content without reloading the entire page**, based on user interactions. A **Multi Page Application (MPA)** **loads a new HTML page from the server** every time the user navigates.

## Key distinctions

|              | SPA                                                  | MPA                                  |
| ------------ | ---------------------------------------------------- | ------------------------------------ |
| Page loads   | Once, then only data                                 | Full page reload on every navigation |
| Server sends | JSON data (APIs)                                     | Full HTML pages                      |
| Navigation   | Fast, app-like                                       | Slower, the screen flashes           |
| First load   | Heavier (JS [[bundle\|bundle]])                      | Lighter                              |
| SEO          | Needs [[ssr\|SSR]] or [[prerendering\|prerendering]] | SEO-friendly by default              |
| Examples     | Gmail, Angular apps                                  | Wikipedia, classic websites          |

## How Angular makes an SPA

The **Router** swaps [[component|components]] inside `<router-outlet>` when the URL changes, and **HttpClient** fetches only JSON data. There is no full page reload, so state in memory (like a cart) survives navigation.

## Say it like this

**Q: What is the difference between an SPA and an MPA?**

"In an MPA, every click asks the server for a new HTML page, so the screen reloads. In an SPA, the app loads once, then the router swaps components and only JSON data comes from the server. That feels instant. The trade-off is SEO and first load, which SSR solves."
