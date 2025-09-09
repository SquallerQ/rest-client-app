export enum Locales {
  En = 'en',
  Ru = 'ru',
  Ua = 'ua',
}

export const LOCALES = Object.values(Locales) as string[];

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH',
  OPTIONS = 'OPTIONS',
  HEAD = 'HEAD',
  ANY = '*',
}
