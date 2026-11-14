type Handler<T = unknown> = (message: T) => void;

/** The broker: publishers and subscribers only know it, never each other. */
export class EventBus {
  private handlers = new Map<string, Set<Handler>>();

  subscribe<T>(topic: string, handler: Handler<T>) {
    const set = this.handlers.get(topic) ?? new Set<Handler>();
    set.add(handler as Handler);
    this.handlers.set(topic, set);
    return () => {
      set.delete(handler as Handler);
      if (set.size === 0 && this.handlers.get(topic) === set) this.handlers.delete(topic);
    };
  }

  publish<T>(topic: string, message: T) {
    this.handlers.get(topic)?.forEach((handler) => handler(message));
  }
}
