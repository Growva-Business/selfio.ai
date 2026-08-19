"use client";

type HeaderCurrencyToggleProps = {
  currency?: "USD" | "PKR";
  onChange?: (currency: "USD" | "PKR") => void;
};

export default function HeaderCurrencyToggle({
  currency = "USD",
  onChange,
}: HeaderCurrencyToggleProps) {
  return (
    <div className="inline-flex rounded-md border text-sm">
      {(["USD", "PKR"] as const).map((option) => (
        <button
          key={option}
          type="button"
          className={`px-3 py-1 ${currency === option ? "bg-gray-900 text-white" : "bg-white"}`}
          onClick={() => onChange?.(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
