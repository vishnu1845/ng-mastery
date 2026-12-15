import { Topic } from '@core/models/topic.model';

export const securityTopic: Topic = {
  id: 45,
  slug: 'security',
  title: 'Security',
  part: 'security',
  outline: [
    'xss-sanitization',
    'dom-sanitizer',
    'xsrf',
    'jwt-storage',
    'csp-trusted-types',
    'guards-not-security',
    'no-secrets',
  ],
  lessons: [
    { slug: 'xss-sanitization', title: "XSS and Angular's built-in sanitization" },
    { slug: 'dom-sanitizer', title: 'DomSanitizer and bypassSecurityTrust…' },
    { slug: 'xsrf', title: 'XSRF protection in HttpClient' },
    { slug: 'jwt-storage', title: 'Where to keep a token: localStorage or an httpOnly cookie' },
    { slug: 'csp-trusted-types', title: 'Content Security Policy and Trusted Types' },
    { slug: 'guards-not-security', title: 'Why route guards are not security' },
    { slug: 'no-secrets', title: 'No secrets in frontend code' },
  ],
  content: () => import('./lessons'),
};
