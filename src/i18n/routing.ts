import { defineRouting } from 'next-intl/routing';
import { Locales, LOCALES } from '~/constants/constants';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: Locales.En,
  localeDetection: false,
});
