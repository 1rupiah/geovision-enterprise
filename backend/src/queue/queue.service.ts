import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue('geovision-exports') private exportsQueue: Queue,
    @InjectQueue('geovision-imports') private importsQueue: Queue,
    @InjectQueue('geovision-notifications') private notificationsQueue: Queue,
  ) {}

  async addExportJob(data: { projectId: string; format: string; filters: Record<string, unknown>; requestedBy: string }) {
    const job = await this.exportsQueue.add('export-data', data, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
    this.logger.log(`Export job ${job.id} queued for project ${data.projectId}`);
    return { jobId: job.id, status: 'queued' };
  }

  async addImportJob(data: { fileUrl: string; layerId: string; format: string; organizationId: string }) {
    const job = await this.importsQueue.add('import-geospatial', data, { attempts: 3 });
    this.logger.log(`Import job ${job.id} queued`);
    return { jobId: job.id, status: 'queued' };
  }

  async addNotificationJob(data: { userId: string; organizationId: string; title: string; message: string; type: string }) {
    return this.notificationsQueue.add('send-notification', data, { attempts: 2 });
  }

  async getQueueStatus() {
    const [exportsCounts, importsCounts, notifCounts] = await Promise.all([
      this.exportsQueue.getJobCounts(),
      this.importsQueue.getJobCounts(),
      this.notificationsQueue.getJobCounts(),
    ]);
    return { exports: exportsCounts, imports: importsCounts, notifications: notifCounts };
  }
}
