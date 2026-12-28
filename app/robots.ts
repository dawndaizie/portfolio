import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: 'Googlebot-Image', disallow: '/' },
      { userAgent: '*', allow: '/' },
    ],
    sitemap: 'https://dawniquecasteele.com/sitemap.xml',
  };
}