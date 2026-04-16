import { Module, Global } from '@nestjs/common';
import { EventService } from './event.service';

/**
 * CommonModule provides shared, cross-module services.
 */
@Global()
@Module({
  providers: [EventService],
  exports: [EventService],
})
export class CommonModule {}
