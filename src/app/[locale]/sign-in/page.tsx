import { useTranslations } from 'next-intl';
import { AuthForm } from '~/components/AuthForm/AuthForm';

export default function SignInPage() {
  const t = useTranslations('auth');

  return (
    <main>
      <AuthForm type="signin" title={t('signIn')} />
    </main>
  );
}
