/** Internal development-only warning helper. Not part of the public API. */

const warned = new Set<string>();

function isDevelopment(): boolean {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  if (proc?.env?.NODE_ENV !== undefined) {
    return proc.env.NODE_ENV !== 'production';
  }
  return Boolean(import.meta.env?.DEV);
}

/** Emit a console warning at most once per unique key in non-production builds. */
export function warnOnce(key: string, message: string): void {
  if (!isDevelopment()) return;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(message);
}

/** Clear the warning de-duplication cache. For unit tests only. */
export function resetWarningsForTest(): void {
  warned.clear();
}
