"use client";

type BeforeAfterSliderProps = {
  beforeSrc?: string;
  afterSrc?: string;
};

export default function BeforeAfterSlider({
  beforeSrc = "/logo.svg",
  afterSrc = "/logo.svg",
}: BeforeAfterSliderProps) {
  return (
    <div className="grid grid-cols-2 gap-2 rounded-lg border p-2">
      <img src={beforeSrc} alt="Before" className="h-40 w-full rounded object-cover" />
      <img src={afterSrc} alt="After" className="h-40 w-full rounded object-cover" />
    </div>
  );
}
