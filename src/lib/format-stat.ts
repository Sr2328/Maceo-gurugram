export function formatStat(value: number, decimals: number) {
  const IndianNumberFormat = (Intl as unknown as {
    NumberFormat: new (
      locales: string,
      options: {
        minimumFractionDigits: number;
        maximumFractionDigits: number;
      },
    ) => { format(value: number): string };
  }).NumberFormat;

  return new IndianNumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}