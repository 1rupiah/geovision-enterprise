import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QueueService } from './queue.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'geovision-exports' }),
    BullModule.registerQueue({ name: 'geovision-imports' }),
    BullModule.registerQueue({ name: 'geovision-notifications' }),
    BullModule.registerQueue({ name: 'geovision-spatial' }),
  ],
  providers: [QueueService],
  exports: [QueueService],
})
export class QueueModule {}
