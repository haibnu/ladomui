import type { Metadata } from 'next';
import { More } from '@/components/products/hr/More';
import type { Locale } from '@/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return {
    title: ((await params).lang as Locale) === 'tr' ? 'Diğer' : 'More',
  };
}

export default function Page() {
  return <More />;
}
