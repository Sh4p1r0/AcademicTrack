export function academicNumber(value: number | string | null | undefined): number {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

export function formatNumber(value: number | string | null | undefined): string {
  return academicNumber(value).toFixed(2);
}
