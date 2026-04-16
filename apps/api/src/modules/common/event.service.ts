import { Injectable, Logger } from '@nestjs/common';

export interface JamiEvent {
  module: string;
  eventType: string;
  recordId: string;
  personId?: string; // The actor who triggered the event
  tenantId: string;
  companyId: string;
  metadata?: Record<string, any>;
}

export type JamiEventSubscriber = (event: JamiEvent) => Promise<void> | void;

@Injectable()
export class EventService {
  private readonly logger = new Logger(EventService.name);
  private subscribers: JamiEventSubscriber[] = [];

  /**
   * Internal event emission.
   * Dispatches events to all registered synchronous subscribers.
   */
  async emit(event: JamiEvent) {
    this.logger.log(`[EVENT] ${event.module}:${event.eventType} - Rec: ${event.recordId} by: ${event.personId || 'SYSTEM'}`);
    
    // Execute all subscribers synchronously for MVP
    for (const subscriber of this.subscribers) {
      try {
        await subscriber(event);
      } catch (error) {
        this.logger.error(`Error in event subscriber: ${error.message}`, error.stack);
      }
    }
  }

  /**
   * Register a new synchronous event subscriber.
   */
  subscribe(callback: JamiEventSubscriber) {
    this.subscribers.push(callback);
    this.logger.debug(`Registered new event subscriber. Total: ${this.subscribers.length}`);
  }
}
