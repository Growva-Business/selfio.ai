type WatermarkedImageProps = {
  src: string;
  alt: string;
  className?: string;
};

export default function WatermarkedImage({ src, alt, className }: WatermarkedImageProps) {
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      <img
        src="/watermarks/preview-overlay.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
      />
    </div>
  );
}
