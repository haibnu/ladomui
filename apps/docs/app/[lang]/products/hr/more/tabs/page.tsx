import type { Metadata } from 'next';
import { EditTabs } from '@/components/products/hr/EditTabs';
import type { Locale } from '@/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return {
    title: ((await params).lang as Locale) === 'tr' ? 'Sekmeleri Ayarla' : 'Edit Tabs',
  };
}

export default function Page() {
  return <EditTabs />;
}
