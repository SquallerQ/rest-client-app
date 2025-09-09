import { Footer } from '~/components/Footer/Footer';
import { Header } from '~/components/Header/Header';
import { AuthProvider } from '~/context/AuthContext';

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Header />
      {children}
      <Footer />
    </AuthProvider>
  );
}
