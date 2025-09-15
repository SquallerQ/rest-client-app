'use client';

import { Link } from '~/i18n/navigation';
import styles from './Footer.module.scss';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.footerContainer}>
        <div className={styles.footerContent}>
          <Link
            href="https://rs.school/courses/reactjs"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
            aria-label="RS School"
          >
            <img className={styles.schoolIcon} src="/assets/rssLogo.svg" alt="RS School" />
          </Link>

          <div className={styles.footerLinks}>
            <Link
              href="https://github.com/SunSundr"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
              aria-label="Aleksandr on GitHub"
            >
              <div className={styles.avatarWrapper}>
                <img className={styles.avatar} src="/assets/aleksandr.jpg" alt="Aleksandr" />
              </div>
              <span>Aleksandr</span>
            </Link>

            <Link
              href="https://github.com/Webis-2022"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
              aria-label="Eugeniy on GitHub"
            >
              <div className={styles.avatarWrapper}>
                <img className={styles.avatar} src="/assets/eugeniy2.jpg" alt="Eugeniy" />
              </div>
              <span>Eugeniy</span>
            </Link>

            <Link
              href="https://github.com/SquallerQ"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
              aria-label="Another Eugeniy on GitHub"
            >
              <div className={styles.avatarWrapper}>
                <img className={styles.avatar} src="/assets/eugeniy1.jpg" alt="Eugeniy" />
              </div>
              <span>Eugeniy</span>
            </Link>
          </div>

          <div className={styles.footerText}>
            <p>Created in {currentYear}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
