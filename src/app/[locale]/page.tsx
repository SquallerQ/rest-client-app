import { useTranslations } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('navigation');

  return (
    <main>
      <h1>{t('home')}</h1>
      <p>REST Client</p>
    </main>
  );
}
