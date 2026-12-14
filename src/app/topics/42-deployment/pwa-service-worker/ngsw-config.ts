import type { Config } from '@angular/service-worker/config';

// SECTION NGSW CONFIG
// A typical ngsw-config.json (the shape `ng add @angular/pwa` writes), plus a data group for an
// API. The build turns it into ngsw.json: every file listed with its hash.

export const NGSW_CONFIG: Config = {
  index: '/index.html',
  assetGroups: [
    {
      // the app shell: downloaded when the service worker installs
      name: 'app',
      installMode: 'prefetch',
      resources: {
        files: [
          '/favicon.ico',
          '/index.csr.html',
          '/index.html',
          '/manifest.webmanifest',
          '/*.css',
          '/*.js',
        ],
      },
    },
    {
      // images and fonts: cached the first time a page uses them
      name: 'assets',
      installMode: 'lazy',
      updateMode: 'prefetch',
      resources: {
        files: ['/**/*.(svg|cur|jpg|jpeg|png|apng|webp|avif|gif|otf|ttf|woff|woff2)'],
      },
    },
  ],
  dataGroups: [
    {
      // API responses: network first, the cache when the network is slow or offline
      name: 'api',
      urls: ['/api/**'],
      cacheConfig: { strategy: 'freshness', maxSize: 100, maxAge: '1d6h', timeout: '5s' },
    },
  ],
};
