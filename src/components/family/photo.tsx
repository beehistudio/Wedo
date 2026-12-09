import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { fileToPhoto } from "@/lib/family/image";

export function PhotoField({
  image,
  onChange,
  label,
}: {
  image: string | null;
  onChange: (next: string | null) => void;
  label: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      onChange(await fileToPhoto(file));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không đọc được ảnh");
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          void pick(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {image ? (
        <div className="relative">
          <img src={image} alt="" className="h-40 w-full rounded-2xl object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 h-10 rounded-xl bg-surface px-3 text-sm font-medium shadow-card ring-1 ring-line"
          >
            Bỏ ảnh
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-11 items-center gap-2 rounded-2xl bg-paper px-3 text-sm ring-1 ring-line"
        >
          <ImagePlus className="size-4 text-sage" />
          {label}
        </button>
      )}
      {error ? <p className="mt-1 text-sm text-clay">{error}</p> : null}
    </div>
  );
}
