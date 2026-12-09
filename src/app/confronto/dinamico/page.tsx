// Root-level path: middleware redirects to /{locale}/confronto/dinamico/. This wrapper only keeps the
// build from prerendering the locale page without a locale (the v8 components need one).
import LocalePage, { generateMetadata as localeMetadata } from '@/app/[locale]/confronto/dinamico/page';

const params = Promise.resolve({ locale: 'it' });

export default function Page() {
  return <LocalePage params={params} />;
}

export function generateMetadata() {
  return localeMetadata({ params } as Parameters<typeof localeMetadata>[0]);
}
