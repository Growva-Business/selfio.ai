"use client";

interface Receipt {
  id: string;
  method: string;
  amount: number;
  currency: string;
  reference: string | null;
  status: string;
  creditsAwarded: number | null;
  createdAt: Date;
}

interface ReceiptHistoryProps {
  receipts: Receipt[];
}

export function ReceiptHistory({ receipts }: ReceiptHistoryProps) {
  function formatDate(date: Date) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400",
    approved: "bg-green-500/20 text-green-400",
    rejected: "bg-red-500/20 text-red-400",
  };

  const methodLabels: Record<string, string> = {
    bank_transfer: "Bank Transfer",
    payoneer: "Payoneer",
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="text-lg font-semibold">Payment History</h2>
      <p className="mt-1 text-sm text-gray-400">
        {receipts.length} receipt{receipts.length !== 1 ? "s" : ""} submitted
      </p>

      <div className="mt-4 space-y-3">
        {receipts.map((receipt) => (
          <div
            key={receipt.id}
            className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-800/50 p-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-200">
                  {methodLabels[receipt.method] || receipt.method}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    statusColors[receipt.status] || "bg-gray-500/20 text-gray-400"
                  }`}
                >
                  {receipt.status.charAt(0).toUpperCase() + receipt.status.slice(1)}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {receipt.amount} {receipt.currency}
                {receipt.reference && ` — ${receipt.reference}`}
              </p>
              <p className="text-xs text-gray-600">{formatDate(receipt.createdAt)}</p>
            </div>
            <div className="text-right">
              {receipt.creditsAwarded && (
                <p className="text-sm font-medium text-green-400">
                  +{receipt.creditsAwarded} credits
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}