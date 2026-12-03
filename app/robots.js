import {SITE} from '@/lib/config';
export default () => ({rules: {userAgent: '*', allow: '/', disallow: ['/owner', '/api/']}, sitemap: SITE + '/sitemap.xml'});
