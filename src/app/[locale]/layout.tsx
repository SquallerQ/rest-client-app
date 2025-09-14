'use client';

import { Footer } from '~/components/Footer/Footer';
import { Header } from '~/components/Header/Header';
import { ToastProvider } from '~/components/ToastProvider/ToastProvider';
import { AuthProvider } from '~/context/AuthContext';
import { VariablesProvider } from '~/context/VariablesContext';

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <VariablesProvider>
        <ToastProvider>
          <Header />
          {children}
          <Footer />
        </ToastProvider>
      </VariablesProvider>
    </AuthProvider>
  );
}
