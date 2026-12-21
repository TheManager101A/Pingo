"use client";

import Image from "next/image";
import { useState } from "react";

/** File input with an instant local preview (shows the current image until a new file is chosen). */
export function ImageInput({ name, current, required = false }: { name: string; current?: string | null; required?: boolean }) {
  const [src, setSrc] = useState<string | null>(null);
  const shown = src ?? current ?? null;
  return (
    <div className="flex flex-col gap-2">
      {shown && <Image src={shown} alt="" width={320} height={160} unoptimized className="h-28 w-auto max-w-full rounded-xl border border-line object-cover" />}
      <input
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        required={required && !current}
        onChange={(e) => {
          const f = e.target.files?.[0];
          setSrc((old) => { if (old) URL.revokeObjectURL(old); return f ? URL.createObjectURL(f) : null; });
        }}
        className="w-full rounded-xl border-2 border-line bg-white px-3 py-2.5"
      />
    </div>
  );
}
