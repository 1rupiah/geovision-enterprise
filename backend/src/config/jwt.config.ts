import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'change-this-in-production',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'change-this-refresh-in-production',
  expiry: process.env.JWT_EXPIRY || '15m',
  refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
}));
