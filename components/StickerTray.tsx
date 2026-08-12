"use client";

import { useEffect, useRef } from "react";

const STICKERS = ["🎉", "👍", "❤️", "😂", "🔥", "🙌", "🥳", "😍", "👏", "🚀", "😢", "😎"];

export default function StickerTray({
  onSelect,
  onClose,
}: {
  onSelect: (sticker: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute bottom-14 left-0 z-20 grid w-64 grid-cols-4 gap-2 rounded-xl border border-setec-light bg-white p-3 shadow-lg"
    >
      {STICKERS.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onSelect(s)}
          className="rounded-lg p-2 text-3xl leading-none transition hover:bg-setec-light"
        >
          {s}
        </button>
      ))}
    </div>
  );
}
