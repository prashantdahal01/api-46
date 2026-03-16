export const formatMoney = (value: number, currency: string = "NPR"): string => {
  if (Number.isNaN(value)) {
    return "-";
  }

  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value / 100);
};

export const formatDate = (value?: string | number | Date): string => {
  if (!value) return "-";
  const date = new Date(value);
  return date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
