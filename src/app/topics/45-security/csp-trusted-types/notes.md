## Definition

A **Content Security Policy (CSP)** is a header (or `<meta>` tag) that tells the browser which scripts may run. A strict policy such as `script-src 'self'` blocks inline scripts that an attacker injected, unless their exact hash or a **nonce** is listed. **Trusted Types** go further: with `require-trusted-types-for 'script'` the browser refuses plain strings in dangerous [[dom|DOM]] sinks like `innerHTML`, and only accepts values created by a named policy. Angular supports both: its sanitizer works through a Trusted Types policy named `angular`, the **`autoCsp`** build option writes a hash-based CSP for `index.html`, and **`CSP_NONCE`** adds a nonce to the `<style>` tags Angular creates.

## Example

```ts
// angular.json, in the build options: "security": { "autoCsp": true }

// main.ts: a server that sends a nonce per request passes it on to Angular's <style> tags
bootstrapApplication(App, {
  providers: [{ provide: CSP_NONCE, useValue: globalThis.myNonce }],
});
```

## Key points

- **Measured in the demo** (hidden pages from this site, each with its own policy):

  | Measured                                                                         | Result                                                             |
  | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
  | No CSP · inject an inline `<script>`                                             | ran: true                                                          |
  | `script-src 'self'` · inject an inline `<script>`                                | ran: false · violation: `script-src-elem blocked inline`           |
  | `script-src 'self' 'sha256-…'` of that exact script (what `autoCsp` writes)      | the hashed script ran: true · a changed one: false                 |
  | `require-trusted-types-for 'script'` · `body.innerHTML = '<b>Naruto</b>'`        | `TypeError: … This document requires 'TrustedHTML' assignment.`    |
  | Same, through `createPolicy('demo', { createHTML })`                             | works: the policy decides (here it escaped the `<`)                |
  | `trusted-types angular` · `createPolicy('demo')`, then `createPolicy('angular')` | `Policy "demo" disallowed.` · `angular`: created                   |
  | `CSP_NONCE` `'r4nd0m'` · bootstrap a component with styles                       | 1 `<style>` tag, `nonce="r4nd0m"`                                  |
  | This site: `fetch('/')` headers and `angular.json`                               | no `content-security-policy` header, no `autoCsp`: room to improve |

- **CSP is defense in depth:** even if an [[xss|XSS]] bug slips through, the injected script does not run.
- **`autoCsp`** hashes the inline scripts of `index.html` and adds a `<meta>` CSP with `'strict-dynamic'`, so lazy [[chunk|chunks]] still load. It is still off by default. Policies that need `report-uri` or other headers come from the server.
- **Inline styles** need `style-src 'nonce-…'` (or `'unsafe-inline'`); Angular adds the nonce from `CSP_NONCE` or from an `ngCspNonce` attribute on the root element.
- **Trusted Types for Angular:** allow the policies `angular`, `angular#unsafe-bypass` (used by `bypassSecurityTrust…`) and `angular#auto-csp` (the script loader `autoCsp` writes). Third-party code that writes `innerHTML` directly will break, which is the point.
- Test a policy first with the `Content-Security-Policy-Report-Only` header.

## Say it like this

"A Content Security Policy tells the browser which scripts may run, so an injected inline script is blocked even if an XSS bug exists. Angular's autoCsp option writes a hash-based policy for index.html, and CSP_NONCE puts a nonce on Angular's style tags. Trusted Types go further and reject plain strings in innerHTML. In the demo, script-src self blocked an injected script, a script matching its sha256 hash ran, innerHTML threw a TypeError under Trusted Types, and only the policy named angular was allowed."
