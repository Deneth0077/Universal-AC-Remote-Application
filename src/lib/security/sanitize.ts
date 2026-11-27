/**
 * Recursively strips MongoDB query operator keys (starting with `$` or containing `.`)
 * from untrusted request payloads to prevent NoSQL injection.
 */
export function sanitizeInput<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeInput(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k.startsWith("$") || k.includes(".")) {
        continue;
      }
      clean[k] = sanitizeInput(v);
    }
    return clean as T;
  }
  return value;
}

