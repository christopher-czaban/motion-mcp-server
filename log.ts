type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

const currentLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';

export function log(level: LogLevel, msg: string, data?: unknown): void {
  if (LEVELS[level] === undefined || LEVELS[level] < LEVELS[currentLevel]) return;
  const prefix = `[${level.toUpperCase()}]`;
  if (data !== undefined) {
    console.error(prefix, msg, data);
  } else {
    console.error(prefix, msg);
  }
}
