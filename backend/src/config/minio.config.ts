import { registerAs } from '@nestjs/config';

export default registerAs('minio', () => ({
  endpoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000', 10),
  useSsl: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'geovision_minio',
  secretKey: process.env.MINIO_SECRET_KEY || 'geovision_minio_secret',
  buckets: {
    files: process.env.MINIO_BUCKET_FILES || 'geovision-files',
    layers: process.env.MINIO_BUCKET_LAYERS || 'geovision-layers',
    photos: process.env.MINIO_BUCKET_PHOTOS || 'geovision-photos',
    exports: process.env.MINIO_BUCKET_EXPORTS || 'geovision-exports',
  },
}));
