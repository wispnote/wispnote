import { config } from './config.js';

enum Severity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
}

function describe(meta: unknown): unknown {
  if (meta instanceof Error) {
    return { name: meta.name, message: meta.message, stack: meta.stack };
  }
  return meta;
}

function write(severity: Severity, message: string, meta?: unknown): void {
  const time = new Date().toISOString();

  if (config.isProduction) {
    process.stdout.write(`${JSON.stringify({ severity, time, message, meta: describe(meta) })}\n`);
    return;
  }

  const print = severity === Severity.ERROR ? console.error : console.log;
  print(`[${time}]`, severity, message, meta ?? '');
}

export class Logging {
  static info(message: string, meta?: unknown): void {
    write(Severity.INFO, message, meta);
  }

  static warning(message: string, meta?: unknown): void {
    write(Severity.WARNING, message, meta);
  }

  static error(message: string, meta?: unknown): void {
    write(Severity.ERROR, message, meta);
  }
}
