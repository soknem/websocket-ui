"use client";

import { useEffect, useRef } from "react";

const EMOJIS = [
  "😀", "😂", "😍", "😎", "🥳", "😢", "😡", "😮",
  "🤔", "😴", "🙌", "👏", "👍", "👎", "🙏", "💪",
  "❤️", "🔥", "🎉", "✅", "❌", "⭐", "💡", "☕",
  "🚀", "📌", "📎", "🐛", "💻", "📱", "⚡", "🎯",
];

export default function EmojiPicker({
  onSelect,
  onClose,
}: {
  onSelect: (emoji: string) => void;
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
      className="absolute bottom-14 left-0 z-20 grid w-64 grid-cols-8 gap-1 rounded-xl border border-setec-light bg-white p-3 shadow-lg"
    >
      {EMOJIS.map((e) => (
        <button
          key={e}
          type="button"
          onClick={() => onSelect(e)}
          className="rounded-md p-1 text-lg leading-none transition hover:bg-setec-light"
        >
          {e}
        </button>
      ))}
    </div>
  );
}
