export function formatQuantity(amount: number | null, scale = 1): string {
  if (amount === null) return '';
  const scaled = amount * scale;

  const whole = Math.floor(scaled + 0.0001);
  const remainder = scaled - whole;

  const fractions: Array<[number, string]> = [
    [0.125, '⅛'],
    [0.25, '¼'],
    [0.333, '⅓'],
    [0.375, '⅜'],
    [0.5, '½'],
    [0.625, '⅝'],
    [0.667, '⅔'],
    [0.75, '¾'],
    [0.875, '⅞'],
  ];

  let matchedFraction = '';
  for (const [val, symbol] of fractions) {
    if (Math.abs(remainder - val) < 0.055) {
      matchedFraction = symbol;
      break;
    }
  }

  if (matchedFraction) {
    return whole > 0 ? `${whole} ${matchedFraction}` : matchedFraction;
  }

  if (Math.abs(remainder) < 0.05) {
    return String(whole);
  }
  if (Math.abs(1 - remainder) < 0.05) {
    return String(whole + 1);
  }

  return Number(scaled.toFixed(1)).toString();
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
}
