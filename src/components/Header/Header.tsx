'use client';

import { useTranslations } from 'next-intl';
import { useAuth } from '~/context/AuthContext';
import { useTheme } from '~/context/ThemeContext';
import { Link } from '~/i18n/navigation';
import { LanguageToggle } from './LanguageToggle';
import styles from './Header.module.scss';
import toggleStyles from './ThemeToggle.module.scss';

export function Header() {
  const t = useTranslations('navigation');
  const tRest = useTranslations('rest');
  const { isAuthenticated, user, logout } = useAuth();
  const { toggleTheme } = useTheme();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.link}>
        REST Client
      </Link>
      <nav className={styles.nav}>
        <Link href="/" className={styles.link}>
          {t('home')}
        </Link>
        {isAuthenticated && (
          <>
            <Link href="/rest" className={styles.link}>
              {tRest('title')}
            </Link>
            <Link href="/history" className={styles.link}>
              {t('history')}
            </Link>
            <Link href="/variables" className={styles.link}>
              {t('variables')}
            </Link>
          </>
        )}
      </nav>

      <div className={styles.actions}>
        <button
          onClick={toggleTheme}
          className={toggleStyles.themeToggle}
          aria-label="Toggle theme"
        >
          <div className={toggleStyles.themeToggleCircle}></div>
        </button>
        <LanguageToggle />
        {isAuthenticated ? (
          <div className={styles.userActions}>
            <span className={styles.userEmail}>{user?.email}</span>
            <button onClick={handleLogout} className={styles.logoutButton}>
              {t('signOut')}
            </button>
          </div>
        ) : (
          <>
            <Link href="/sign-in" className={styles.link}>
              {t('signIn')}
            </Link>
            <Link href="/sign-up" className={styles.link}>
              {t('signUp')}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
