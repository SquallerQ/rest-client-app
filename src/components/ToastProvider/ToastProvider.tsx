'use client';

import React from 'react';
import { toast as reactToast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import styles from './ToastProvider.module.scss';

interface ToastProviderProps {
  children: React.ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  return (
    <>
      {children}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        className={styles.toastContainer}
        toastClassName={styles.toast}
        progressClassName={styles.toastProgress}
      />
    </>
  );
};

export const toast = {
  success: (message: string) =>
    reactToast.success(message, {
      className: styles.toastSuccess,
    }),
  error: (message: string) =>
    reactToast.error(message, {
      className: styles.toastError,
    }),
  info: (message: string) =>
    reactToast.info(message, {
      className: styles.toastInfo,
    }),
  warning: (message: string) =>
    reactToast.warn(message, {
      className: styles.toastWarning,
    }),
};
