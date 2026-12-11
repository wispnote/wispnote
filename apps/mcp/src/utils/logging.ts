function timestamp(): string {
  return `[${new Date().toISOString()}]`;
}

export default class Logging {
  static info(message: string, meta?: unknown): void {
    console.log(timestamp(), message, meta ?? '');
  }

  static warning(message: string, meta?: unknown): void {
    console.warn(timestamp(), message, meta ?? '');
  }

  static error(message: string, error?: unknown): void {
    console.error(timestamp(), message, error ?? '');
  }
}
