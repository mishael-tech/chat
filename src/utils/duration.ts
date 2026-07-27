const UNIT_SECONDS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
  w: 604800,
  y: 31536000,
};

export function parseDurationToSeconds(input: string): number {
  const match = /^(\d+)\s*(s|m|h|d|w|y)$/i.exec(input.trim());
  if (!match) {
    throw new Error(
      `Invalid duration format: "${input}". Expected format like "15m" or "7d".`,
    );
  }
  const [, value, unit] = match;
  const unitKey = (unit as string).toLowerCase();
  return Number(value) * (UNIT_SECONDS[unitKey] ?? 1);
}
