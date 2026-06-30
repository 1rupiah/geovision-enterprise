import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  name: process.env.APP_NAME || 'GeoVision Enterprise',
  version: process.env.APP_VERSION || '1.0.0',
  port: parseInt(process.env.APP_PORT || '3001', 10),
  prefix: process.env.API_PREFIX || 'api/v1',
  environment: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
  rateLimitTtl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  logLevel: process.env.LOG_LEVEL || 'info',
  uploadMaxSize: parseInt(process.env.UPLOAD_MAX_SIZE || '52428800', 10), // 50MB default
  smtpHost: process.env.SMTP_HOST,
  smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
  smtpUser: process.env.SMTP_USER,
  smtpPassword: process.env.SMTP_PASSWORD,
  smtpFrom: process.env.SMTP_FROM || 'GeoVision Enterprise <no-reply@geovision.io>',
}));
