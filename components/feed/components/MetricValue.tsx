import NumberFlow, { continuous } from "@number-flow/react";
import { format } from "../utils";

export function MetricValue({ value }: { value?: string }) {
  if (value === undefined) return null;

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return <span>{value}</span>;
  }

  return (
    <NumberFlow
      willChange
      plugins={[continuous]}
      value={numericValue}
      locales="en-US"
      format={format}
    />
  );
}
