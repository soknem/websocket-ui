"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";

export default function InviteModal({ onClose }: { onClose: () => void }) {
  const [link, setLink] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/invite`)
      .then((r) => r.json())
      .then((data) => setLink(data.url))
      .catch(() => setLink(""));
  }, []);

  const handleCopy = async () => {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-2 text-2xl font-bold text-neutral-900">
          Scan to join
        </h3>
        <p className="mb-6 text-base text-neutral-500">
          Anyone who scans this joins the same room instantly.
        </p>

        <div className="mx-auto mb-6 flex h-96 w-96 items-center justify-center rounded-xl border border-setec-light bg-setec-light/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${API_URL}/api/invite/qr?size=640`}
            alt="QR code to join the chat"
            className="h-88 w-88 rounded-lg bg-white p-3"
          />
        </div>

        <div className="mb-6 truncate rounded-lg bg-neutral-100 px-4 py-3 text-sm text-neutral-600">
          {link || "Loading link..."}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleCopy}
            className="flex-1 rounded-lg bg-setec px-4 py-3 text-base font-semibold text-white transition hover:bg-setec-dark"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-neutral-200 px-4 py-3 text-base font-semibold text-neutral-600 transition hover:bg-neutral-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}