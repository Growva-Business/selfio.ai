"use client";

type FaceDropzoneProps = {
  onFileSelect?: (file: File) => void;
};

export default function FaceDropzone({ onFileSelect }: FaceDropzoneProps) {
  return (
    <label className="flex h-40 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-4">
      <span className="text-sm font-medium">Upload face photo</span>
      <span className="mt-1 text-xs text-gray-500">Placeholder dropzone</span>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFileSelect?.(file);
        }}
      />
    </label>
  );
}
