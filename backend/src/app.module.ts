import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { ProjectsModule } from './projects/projects.module';
import { LayersModule } from './layers/layers.module';
import { AssetsModule } from './assets/assets.module';
import { WellsModule } from './wells/wells.module';
import { PipelinesModule } from './pipelines/pipelines.module';
import { MiningModule } from './mining/mining.module';
import { GeothermalModule } from './geothermal/geothermal.module';
import { EnvironmentalModule } from './environmental/environmental.module';
import { SurveysModule } from './surveys/surveys.module';
import { InspectionsModule } from './inspections/inspections.module';
import { SpatialModule } from './spatial/spatial.module';
import { GeofencingModule } from './geofencing/geofencing.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { NotificationsModule } from './notifications/notifications.module';
import { FilesModule } from './files/files.module';
import { AuditModule } from './audit/audit.module';
import { AdminModule } from './admin/admin.module';
import { QueueModule } from './queue/queue.module';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import redisConfig from './config/redis.config';
import jwtConfig from './config/jwt.config';
import minioConfig from './config/minio.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, redisConfig, jwtConfig, minioConfig],
      envFilePath: ['.env.local', '.env'],
      cache: true,
    }),

    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            ttl: configService.get<number>('RATE_LIMIT_TTL', 60),
            limit: configService.get<number>('RATE_LIMIT_MAX', 100),
          },
        ],
      }),
    }),

    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
        },
        defaultJobOptions: {
          removeOnComplete: 100,
          removeOnFail: 200,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
        },
      }),
    }),

    ScheduleModule.forRoot(),

    PrismaModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    ProjectsModule,
    LayersModule,
    AssetsModule,
    WellsModule,
    PipelinesModule,
    MiningModule,
    GeothermalModule,
    EnvironmentalModule,
    SurveysModule,
    InspectionsModule,
    SpatialModule,
    GeofencingModule,
    AnalyticsModule,
    NotificationsModule,
    FilesModule,
    AuditModule,
    AdminModule,
    QueueModule,
  ],
})
export class AppModule {}
