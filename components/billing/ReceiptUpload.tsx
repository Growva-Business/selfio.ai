"use client";

import { useState } from "react";

interface ReceiptUploadProps {
  profileId: string;
}

export function ReceiptUpload({ profileId }: ReceiptUploadProps) {
  const [method, setMethod] = useState<"bank_transfer" | "payoneer">("bank_transfer");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("PKR");
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !amount) return;

    setSubmitting(true);
    setMessage(null);

    try {
      // Convert file to base64 for storage
      const fileBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(fileBuffer).toString("base64");
      const dataUrl = `data:${file.type};base64,${base64}`;

      const response = await fetch("/api/billing/receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId,
          method,
          amount: parseFloat(amount),
          currency,
          reference: reference || undefined,
          receiptUrl: dataUrl,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: "success", text: "Receipt submitted successfully! Awaiting admin approval." });
        setAmount("");
        setReference("");
        setFile(null);
      } else {
        setMessage({ type: "error", text: data.error || "Submission failed" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <h2 className="text-lg font-semibold">Manual Payment Receipt</h2>
      <p className="mt-1 text-sm text-gray-400">
        Submit a bank transfer or Payoneer receipt for manual credit approval
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {/* Payment Method */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-400">Payment Method</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMethod("bank_transfer")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                method === "bank_transfer"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              Bank Transfer
            </button>
            <button
              type="button"
              onClick={() => setMethod("payoneer")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                method === "payoneer"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              Payoneer
            </button>
          </div>
        </div>

        {/* Amount & Currency */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="amount" className="mb-1 block text-sm font-medium text-gray-400">
              Amount
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1000"
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="currency" className="mb-1 block text-sm font-medium text-gray-400">
              Currency
            </label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="PKR">PKR</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>

        {/* Reference */}
        <div>
          <label htmlFor="reference" className="mb-1 block text-sm font-medium text-gray-400">
            Reference (optional)
          </label>
          <input
            id="reference"
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Transaction ID or note"
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* File Upload */}
        <div>
          <label htmlFor="receipt" className="mb-1 block text-sm font-medium text-gray-400">
            Receipt Image
          </label>
          <input
            id="receipt"
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-400 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700"
            required
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || !file || !amount}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Receipt"}
        </button>

        {/* Message */}
        {message && (
          <div
            className={`rounded-lg p-3 text-sm ${
              message.type === "success"
                ? "border border-green-800 bg-green-900/20 text-green-400"
                : "border border-red-800 bg-red-900/20 text-red-400"
            }`}
          >
            {message.text}
          </div>
        )}
      </form>
    </div>
  );
}