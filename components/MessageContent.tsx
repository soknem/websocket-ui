"use client";

import type { ChatMessage } from "@/lib/types";
import { resolveUrl, formatFileSize } from "@/lib/api";

function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2v6h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function MessageContent({
  message,
  isOwn,
}: {
  message: ChatMessage;
  isOwn: boolean;
}) {
  switch (message.type) {
    case "IMAGE":
      return (
        <a href={resolveUrl(message.fileUrl!)} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveUrl(message.fileUrl!)}
            alt={message.fileName || "shared image"}
            className="max-h-64 max-w-[220px] rounded-xl object-cover"
          />
        </a>
      );

    case "VIDEO":
      return (
        <video
          src={resolveUrl(message.fileUrl!)}
          controls
          className="max-h-64 max-w-[240px] rounded-xl"
        />
      );

    case "FILE":
      return (
        <a
          href={resolveUrl(message.fileUrl!)}
          target="_blank"
          rel="noreferrer"
          className={`flex items-center gap-3 rounded-xl border px-3 py-2 transition hover:opacity-90 ${
            isOwn ? "border-white/30 text-white" : "border-setec-light text-neutral-800"
          }`}
        >
          <FileIcon />
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{message.fileName}</div>
            <div className={`text-xs ${isOwn ? "text-white/70" : "text-neutral-500"}`}>
              {formatFileSize(message.fileSize)}
            </div>
          </div>
        </a>
      );

    case "STICKER":
      return <div className="text-6xl leading-none">{message.content}</div>;

    case "CHAT":
    default:
      return <span>{message.content}</span>;
  }
}
