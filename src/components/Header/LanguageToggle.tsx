'use client';

import { useState } from 'react';
import { usePathname as useNextPathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import LangIcon from '~/assets/lang.svg';
import { LOCALES } from '~/constants/constants';
import styles from './LanguageToggle.module.scss';

export function LanguageToggle() {
  const [isOpen, setIsOpen] = useState(false);
  const nextPathname = useNextPathname();
  const currentLocale = useLocale();
  const pathname = nextPathname.replace(/^\/[a-z]{2}/, '') || '/';

  const handleLanguageClick = (locale: string) => {
    setIsOpen(false);
    const newUrl = `/${locale}${pathname}`;
    window.location.href = newUrl;
  };

  return (
    <div className={styles.dropdownContainer}>
      <button onClick={() => setIsOpen(!isOpen)} className={styles.toggleButton}>
        <LangIcon />
      </button>
      {isOpen && (
        <div className={styles.dropdown}>
          {LOCALES.map((locale) => (
            <button
              key={locale}
              onClick={() => handleLanguageClick(locale)}
              className={styles.dropdownLink}
              style={{
                fontWeight: locale === currentLocale ? 'bold' : 'normal',
                backgroundColor: locale === currentLocale ? '#f0f0f0' : 'transparent',
              }}
            >
              {locale.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
