"use client";

type MonthInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export function MonthInput({ id, value, onChange, className }: MonthInputProps) {
  return (
    <input
      id={id}
      type="month"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={
        className ??
        "h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      }
    />
  );
}
