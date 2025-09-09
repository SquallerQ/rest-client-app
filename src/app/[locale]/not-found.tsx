import { useTranslations } from 'next-intl';

export default function NotFound() {
  const t = useTranslations('common');

  return (
    <main>
      <h1>404</h1>
      <p>{t('notFound')}</p>
    </main>
  );
}
