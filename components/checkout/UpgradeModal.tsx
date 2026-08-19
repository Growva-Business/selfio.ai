"use client";

type UpgradeModalProps = {
  open?: boolean;
  onClose?: () => void;
};

export default function UpgradeModal({ open = false, onClose }: UpgradeModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="rounded-lg bg-white p-6 shadow-lg">
        <h2 className="text-lg font-semibold">Upgrade Modal</h2>
        <p className="mt-2 text-sm text-gray-600">Placeholder component.</p>
        <button type="button" className="mt-4 text-sm underline" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
