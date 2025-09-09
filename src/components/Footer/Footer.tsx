import Link from 'next/link';
import { ErrorTestButton } from '../ErrorTestButtonTest';
import styles from './Footer.module.scss';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <Link href="https://github.com" target="_blank" rel="noopener noreferrer">
          GitHub
        </Link>
        <span>{currentYear}</span>
        <div>Logo</div>
        <ErrorTestButton />
      </div>
    </footer>
  );
}
