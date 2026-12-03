import './globals.css';
import {AuthProvider} from '@/components/Auth';
import Header from '@/components/Header';
import {SITE} from '@/lib/config';
export const metadata = {
  metadataBase: new URL(SITE),
  verification: {google: 'FqfurnnOasEXA6HRy8DJUKbySTW8-u6rX8EPnfJ_xeo'},
  verification: {google: 'FqfurnnOasEXA6HRy8DJUKbySTW8-u6rX8EPnfJ_xeo'},
  title: {default: 'متجر أوميغا | Omega Store - تحميل تطبيقات وألعاب', template: '%s'},
  description: 'متجر أوميغا (Omega Store): متجر تطبيقات عربي، حمّل التطبيقات والألعاب بسهولة وارفع تطبيقاتك وشاركها مع الجميع.',
  keywords: ['متجر اوميغا','Omega Store','متجر تطبيقات','تحميل تطبيقات','تحميل ألعاب','APK'],
  openGraph: {siteName: 'متجر أوميغا', type: 'website', locale: 'ar_AR'}
};
export default function Root({children}) {
  return (<html lang="ar" dir="rtl"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;800&display=swap" rel="stylesheet"/></head>
    <body><AuthProvider><Header/><main>{children}</main><footer>© متجر أوميغا — Omega Store</footer></AuthProvider></body></html>);
}
