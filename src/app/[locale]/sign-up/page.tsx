import { useTranslations } from 'next-intl';
import { AuthForm } from '~/components/AuthForm/AuthForm';

export default function SignUpPage() {
  const t = useTranslations('auth');

  return (
    <main>
      <AuthForm type="signup" title={t('signUp')} />
    </main>
  );
}
