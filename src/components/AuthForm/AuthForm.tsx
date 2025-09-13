'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '~/context/AuthContext';
import { useRouter } from '~/i18n/navigation';
import styles from './AuthForm.module.scss';

interface AuthFormProps {
  type: 'signin' | 'signup';
  title: string;
}

export function AuthForm({ type, title }: AuthFormProps) {
  const t = useTranslations('auth');
  const router = useRouter();
  const { login, register, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });
  const [error, setError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    try {
      if (type === 'signin') {
        await login(formData.email, formData.password);
      } else {
        await register(formData.email, formData.password);
      }
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>{title}</h1>
        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {type === 'signup' && (
            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.label}>
                {t('name')}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={styles.input}
              />
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              {t('email')}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              {t('password')}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              className={styles.input}
            />
          </div>

          <button type="submit" disabled={loading} className={styles.submitButton}>
            {loading ? 'Loading...' : type === 'signin' ? t('signIn') : t('signUp')}
          </button>
        </form>
      </div>
    </main>
  );
}
