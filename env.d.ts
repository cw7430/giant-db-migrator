export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      readonly APP_ENV: 'local' | 'development' | 'production';
      readonly DB_HOST: string;
      readonly DB_PORT: string;
      readonly DB_USER: string;
      readonly DB_PASSWORD: string;
      readonly DB_NAME: string;
    }
  }
}
