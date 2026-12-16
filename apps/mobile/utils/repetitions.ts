export const MAX_REPETITIONS = 999;

export function sanitizeRepetitionDraft(value: string): string {
  // Preserve the meaning of a pasted negative number without retaining its sign.
  if (/[-−]\s*\d/.test(value)) return '0';
  return value.replace(/[^0-9]/g, '');
}

export function normalizeRepetitions(value: string): number {
  if (!/^\d+$/.test(value)) return 1;
  return Math.min(MAX_REPETITIONS, Math.max(1, Number(value)));
}
