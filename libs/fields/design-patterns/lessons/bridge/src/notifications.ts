/** The implementation side: how a message is delivered. */
export interface Channel {
  send(to: string, text: string): string;
}

export class EmailChannel implements Channel {
  send(to: string, text: string): string {
    return `email to ${to}: ${text}`;
  }
}

export class SmsChannel implements Channel {
  send(to: string, text: string): string {
    return `sms to ${to}: ${text.slice(0, 160)}`;
  }
}

/** The abstraction side: what a notification says. It holds a channel (the bridge) instead of extending one. */
export abstract class Notification {
  constructor(protected readonly channel: Channel) {}

  abstract notify(user: string): string;
}

export class PasswordReset extends Notification {
  notify(user: string): string {
    return this.channel.send(user, "Your reset code is 4821");
  }
}

export class OrderShipped extends Notification {
  constructor(
    channel: Channel,
    private readonly tracking: string,
  ) {
    super(channel);
  }

  notify(user: string): string {
    return this.channel.send(user, `Your order is on its way: ${this.tracking}`);
  }
}
