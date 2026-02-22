import { RouterEventPayload } from '../contracts/eventSchema.js';

type Subscriber = (event: RouterEventPayload) => void;

export class RouterEventBus {
  private subscribers = new Set<Subscriber>();
  private history: RouterEventPayload[] = [];

  subscribe(subscriber: Subscriber): () => void {
    this.subscribers.add(subscriber);
    return () => this.subscribers.delete(subscriber);
  }

  emit(event: RouterEventPayload): void {
    this.history.push(event);
    for (const subscriber of this.subscribers) {
      subscriber(event);
    }
  }

  getHistory(): RouterEventPayload[] {
    return [...this.history];
  }
}
