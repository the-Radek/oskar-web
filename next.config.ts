import type { NextConfig } from 'next';
import adminRedirect from '@/app/admin/redirect';
import themedGameRedirect from '@/app/taborova-hra/redirect';

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value:
      "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self' https://accounts.google.com",
  },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  async redirects() {
    // return [await import('@/app/taborova-hra/redirect').then((mod) => mod.default)];
    return [
      adminRedirect,
      themedGameRedirect,
      {
        source: '/prihlaska',
        destination:
          'https://docs.google.com/forms/d/e/1FAIpQLSfEIT4bl2GNx_M8fPmkToFuHEzBQ3a5OyF55v42VP4Y5cJvIA/viewform',
        permanent: false,
      },
      {
        source: '/soukromi',
        destination: '/',
        permanent: false,
      },
      {
        source: '/podminky',
        destination: '/',
        permanent: false,
      },
    ];
  },
  output: 'standalone',
};

export default nextConfig;
