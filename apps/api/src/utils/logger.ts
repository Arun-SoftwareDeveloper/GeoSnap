const REDACTED_KEYS = new Set([
  'password',
  'token',
  'authorization',
  'email',
  'latitude',
  'longitude',
  'coordinates',
  'address',
]);

function redactObject(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      out[key] = '[REDACTED]';
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      out[key] = redactObject(value as Record<string, unknown>);
    } else {
      out[key] = value;
    }
  }
  return out;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    const payload = {
      level: 'info',
      ts: new Date().toISOString(),
      message,
      ...(meta ? { meta: redactObject(meta) } : {}),
    };
    console.log(JSON.stringify(payload));
  },
  warn(message: string, meta?: Record<string, unknown>) {
    const payload = {
      level: 'warn',
      ts: new Date().toISOString(),
      message,
      ...(meta ? { meta: redactObject(meta) } : {}),
    };
    console.warn(JSON.stringify(payload));
  },
  error(message: string, meta?: Record<string, unknown>) {
    const payload = {
      level: 'error',
      ts: new Date().toISOString(),
      message,
      ...(meta ? { meta: redactObject(meta) } : {}),
    };
    console.error(JSON.stringify(payload));
  },
};
