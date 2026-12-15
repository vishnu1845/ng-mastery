// A PAGE WITH ITS OWN CSP: a hidden same-origin frame whose document sets a Content Security Policy

/** The part of the Trusted Types API these demos use (TypeScript's DOM types do not have it). */
export interface TrustedTypesApi {
  createPolicy(
    name: string,
    rules: { createHTML?: (html: string) => string },
  ): { createHTML(html: string): unknown };
}

export interface CspFrame {
  readonly win: Window & typeof globalThis & { ran?: boolean; trustedTypes?: TrustedTypesApi };
  readonly doc: Document;
  /** "directive blocked what" for every violation the frame reported. */
  readonly violations: string[];
  /** Adds an inline <script> to the frame, like an attacker or an index.html would. */
  inject(code: string): HTMLScriptElement;
  close(): void;
}

/** Opens the frame and waits until its page has loaded with the policy. */
export async function cspFrame(policy: string): Promise<CspFrame> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;left:-10000px;width:10px;height:10px';
  const meta = policy
    ? `<meta http-equiv="Content-Security-Policy" content="${policy.replace(/"/g, '&quot;')}">`
    : '';
  frame.srcdoc = `<!doctype html><html><head>${meta}</head><body><p>frame</p></body></html>`;
  const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
  document.body.append(frame);
  await loaded;
  const doc = frame.contentDocument!;
  const violations: string[] = [];
  doc.addEventListener('securitypolicyviolation', (event) =>
    violations.push(`${event.effectiveDirective} blocked ${event.blockedURI}`),
  );
  return {
    win: frame.contentWindow as CspFrame['win'],
    doc,
    violations,
    inject(code) {
      const script = doc.createElement('script');
      script.textContent = code;
      doc.body.append(script);
      return script;
    },
    close: () => frame.remove(),
  };
}

/** The 'sha256-…' source a CSP uses to allow exactly this inline script (what autoCsp writes). */
export async function hashOf(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
}
