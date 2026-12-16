import dotenv from 'dotenv';
dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3001', 10),
  DATABASE_URL: process.env.DATABASE_URL || 'file:./dev.db',
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-me',
  SETUP_TOKEN: process.env.SETUP_TOKEN || '',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true',
};
if (env.NODE_ENV === 'production' && env.JWT_SECRET === 'dev-secret-change-me') {
  // eslint-disable-next-line no-console
  console.warn('WARNING: JWT_SECRET is using default value in production');
}
